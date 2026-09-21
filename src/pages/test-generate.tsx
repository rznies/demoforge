import type { NextPage } from "next";
import Head from "next/head";
import React, { useMemo, useState } from "react";
import { Player } from "@remotion/player";
import { Main } from "../remotion/MyComp/Main";
import {
  DURATION_IN_FRAMES,
  VIDEO_FPS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from "../../types/constants";
import { Button } from "../components/Button/Button";
import { Spacing } from "../components/Spacing";

const container: React.CSSProperties = {
  maxWidth: 920,
  margin: "0 auto",
  padding: "56px 20px",
};

const form: React.CSSProperties = {
  display: "flex",
  gap: 12,
  alignItems: "center",
};

const input: React.CSSProperties = {
  flex: 1,
  borderRadius: "var(--geist-border-radius)",
  border: "1px solid var(--unfocused-border-color)",
  background: "var(--background)",
  color: "var(--foreground)",
  padding: "14px 16px",
  fontSize: 15,
};

const pre: React.CSSProperties = {
  minHeight: 420,
  margin: "28px 0 0",
  padding: 18,
  borderRadius: "var(--geist-border-radius)",
  border: "1px solid var(--unfocused-border-color)",
  background: "rgba(127,127,127,0.08)",
  color: "var(--foreground)",
  overflow: "auto",
  whiteSpace: "pre-wrap",
  fontSize: 13,
  lineHeight: 1.55,
};

const title: React.CSSProperties = {
  margin: 0,
  fontSize: 32,
  lineHeight: 1.15,
};

const subtitle: React.CSSProperties = {
  margin: "10px 0 28px",
  color: "var(--subtitle)",
  fontSize: 16,
  lineHeight: 1.45,
};

const TestGeneratePage: NextPage = () => {
  const [repoUrl, setRepoUrl] = useState(
    "https://github.com/remotion-dev/remotion",
  );
  const [result, setResult] = useState("No request yet.");
  const [loading, setLoading] = useState(false);

  const script = useMemo(() => {
    try {
      const json = JSON.parse(result);
      if (json && typeof json.product_name === "string" && Array.isArray(json.scenes)) return json;
    } catch {}
    return null;
  }, [result]);

  const inputProps = useMemo(() => {
    if (!script) return null;
    return { title: script.product_name, tagline: script.tagline, scenes: script.scenes };
  }, [script]);

  const generate = async () => {
    setLoading(true);
    setResult("Generating...");

    try {
      const response = await fetch("/api/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repoUrl }),
      });
      const json = await response.json();
      setResult(JSON.stringify(json, null, 2));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error";
      setResult(JSON.stringify({ error: message }, null, 2));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Generate Script Test</title>
        <meta name="description" content="Test DemoForge script generation" />
      </Head>
      <main style={container}>
        <h1 style={title}>Generate Script Test</h1>
        <p style={subtitle}>
          Enter a public GitHub repository URL and generate the five-scene
          DemoForge script JSON.
        </p>
        <div style={form}>
          <input
            type="url"
            value={repoUrl}
            onChange={(event) => setRepoUrl(event.currentTarget.value)}
            placeholder="https://github.com/owner/repo"
            style={input}
            disabled={loading}
          />
          <Button onClick={generate} disabled={loading} loading={loading}>
            Generate
          </Button>
        </div>
        <Spacing />
        {inputProps ? (
          <>
            <div style={{ borderRadius: 12, overflow: "hidden", margin: "8px 0 16px" }}>
              <Player
                component={Main}
                inputProps={inputProps}
                durationInFrames={DURATION_IN_FRAMES}
                fps={VIDEO_FPS}
                compositionHeight={VIDEO_HEIGHT}
                compositionWidth={VIDEO_WIDTH}
                style={{ width: "100%" }}
                controls
                autoPlay
                loop
              />
            </div>
            <p style={{ ...subtitle, margin: "0 0 20px" }}>
              Live preview — this video is rendered in your browser from the script below.
              MP4 export runs through Remotion Lambda (AWS credentials required, see deploy.mjs).
            </p>
          </>
        ) : null}
        <pre style={pre}>{result}</pre>
      </main>
    </>
  );
};

export default TestGeneratePage;
