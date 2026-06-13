import { GoogleGenAI } from "@google/genai";
import type { NextApiRequest, NextApiResponse } from "next";
import { z } from "zod";

const MODEL = "gemini-3-flash-preview";
const SCENE_ORDER = [
  "intro",
  "feature_list",
  "code_demo",
  "stats",
  "outro",
] as const;

const GenerateScriptRequest = z.object({
  repoUrl: z.string().url(),
});

const SceneSchema = z.object({
  scene_type: z.enum(SCENE_ORDER),
  duration_seconds: z.number().positive(),
  narration_text: z.string(),
  content: z.object({
    title: z.string(),
    bullets: z.array(z.string()),
    code_snippet: z.string().optional(),
  }),
});

const GeneratedScriptSchema = z
  .object({
    product_name: z.string(),
    tagline: z.string(),
    scenes: z.array(SceneSchema).length(5),
  })
  .superRefine((value, ctx) => {
    value.scenes.forEach((scene, index) => {
      if (scene.scene_type !== SCENE_ORDER[index]) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["scenes", index, "scene_type"],
          message: `Scene ${index + 1} must be ${SCENE_ORDER[index]}`,
        });
      }
    });
  });

type GeneratedScript = z.infer<typeof GeneratedScriptSchema>;

type GitHubRepo = {
  name: string;
  full_name: string;
  description: string | null;
  stargazers_count: number;
  topics?: string[];
  html_url: string;
};

type GitHubReadme = {
  content: string;
  encoding: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<GeneratedScript | { error: string }>,
) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    res.status(405).json({ error: "Only POST requests are allowed" });
    return;
  }

  try {
    const { repoUrl } = GenerateScriptRequest.parse(req.body);
    const repoRef = parseGitHubRepoUrl(repoUrl);
    const [repo, readme] = await Promise.all([
      fetchGitHubJson<GitHubRepo>(`https://api.github.com/repos/${repoRef}`),
      fetchGitHubJson<GitHubReadme>(
        `https://api.github.com/repos/${repoRef}/readme`,
      ),
    ]);

    if (readme.encoding !== "base64") {
      throw new Error(`Unsupported README encoding: ${readme.encoding}`);
    }

    const readmeText = Buffer.from(
      readme.content.replace(/\n/g, ""),
      "base64",
    ).toString("utf8");

    const generated = await generateScriptWithRetry({
      repo,
      readme: truncate(readmeText, 24000),
    });

    res.status(200).json(generated);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: message });
  }
}

async function generateScriptWithRetry({
  repo,
  readme,
}: {
  repo: GitHubRepo;
  readme: string;
}): Promise<GeneratedScript> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY or GOOGLE_API_KEY");
  }

  const ai = new GoogleGenAI({ apiKey });
  const userPrompt = buildUserPrompt(repo, readme);
  const firstResponse = await callGemini(ai, SYSTEM_PROMPT, userPrompt);

  try {
    return parseGeneratedScript(firstResponse);
  } catch {
    const retryResponse = await callGemini(
      ai,
      STRICT_RETRY_SYSTEM_PROMPT,
      `${userPrompt}\n\nYour previous response was not valid JSON. Return only a single JSON object that matches the schema exactly.`,
    );

    return parseGeneratedScript(retryResponse);
  }
}

async function callGemini(
  ai: GoogleGenAI,
  systemInstruction: string,
  contents: string,
) {
  const response = await ai.models.generateContent({
    model: MODEL,
    contents,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      temperature: 0.2,
      maxOutputTokens: 2200,
    },
  });

  if (!response.text) {
    throw new Error("Gemini returned an empty response");
  }

  return response.text;
}

function parseGeneratedScript(raw: string): GeneratedScript {
  const stripped = stripJsonFence(raw);
  const parsed = JSON.parse(stripped);
  return GeneratedScriptSchema.parse(parsed);
}

function stripJsonFence(raw: string) {
  return raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

async function fetchGitHubJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      "User-Agent": "DemoForge",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(process.env.GITHUB_TOKEN
        ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }
        : {}),
    },
  });

  if (!response.ok) {
    const message = await response.text().catch(() => "");
    throw new Error(
      `GitHub request failed (${response.status}): ${message || response.statusText}`,
    );
  }

  return (await response.json()) as T;
}

function parseGitHubRepoUrl(repoUrl: string) {
  const url = new URL(repoUrl);
  const host = url.hostname.toLowerCase();

  if (host !== "github.com" && host !== "www.github.com") {
    throw new Error("URL must be a github.com repository URL");
  }

  const [owner, rawRepo] = url.pathname.split("/").filter(Boolean);
  const repo = rawRepo?.replace(/\.git$/, "");

  if (!owner || !repo) {
    throw new Error("GitHub URL must include owner and repo");
  }

  return `${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
}

function buildUserPrompt(repo: GitHubRepo, readme: string) {
  return `Repository metadata:
Name: ${repo.name}
Full name: ${repo.full_name}
Description: ${repo.description || "No description provided"}
Topics: ${(repo.topics || []).join(", ") || "None"}
Stars: ${repo.stargazers_count}
URL: ${repo.html_url}

README:
${readme}`;
}

function truncate(value: string, maxLength: number) {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength)}\n\n[README truncated for prompt length]`;
}

const SYSTEM_PROMPT = `You generate product demo video scripts from GitHub repository metadata and README content.
Return strict JSON only. Do not include markdown fences, commentary, or a preamble.
The JSON must match this TypeScript shape exactly:
{
  "product_name": "string",
  "tagline": "string",
  "scenes": [
    {
      "scene_type": "intro | feature_list | code_demo | stats | outro",
      "duration_seconds": number,
      "narration_text": "string",
      "content": {
        "title": "string",
        "bullets": ["string"],
        "code_snippet": "string"
      }
    }
  ]
}
Rules:
- Return exactly 5 scenes.
- Scene order must be: intro, feature_list, code_demo, stats, outro.
- Use one scene of each scene_type.
- duration_seconds should make a concise 30-90 second demo total.
- content.bullets should contain 2-5 short strings.
- content.code_snippet is optional, but include it for code_demo when the README provides a useful command or code example.`;

const STRICT_RETRY_SYSTEM_PROMPT = `${SYSTEM_PROMPT}
Critical retry instruction:
Your entire response must be parseable by JSON.parse. Start with "{" and end with "}". No markdown, no prose, no trailing commas.`;
