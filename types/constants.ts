import { z } from "zod";
export const COMP_NAME = "DemoForgeDemo";

export const ScriptScene = z.object({
  scene_type: z.string(),
  duration_seconds: z.number(),
  narration_text: z.string(),
  content: z.object({
    title: z.string(),
    bullets: z.array(z.string()),
    code_snippet: z.string().optional(),
  }),
});

export const CompositionProps = z.object({
  title: z.string(),
  tagline: z.string().optional(),
  scenes: z.array(ScriptScene).optional(),
});

export const defaultMyCompProps: z.infer<typeof CompositionProps> = {
  title: "DemoForge",
};

export const DURATION_IN_FRAMES = 1260;
export const VIDEO_WIDTH = 1280;
export const VIDEO_HEIGHT = 720;
export const VIDEO_FPS = 30;
