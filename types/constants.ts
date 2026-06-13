import { z } from "zod";
export const COMP_NAME = "DemoForgeDemo";

export const CompositionProps = z.object({
  title: z.string(),
});

export const defaultMyCompProps: z.infer<typeof CompositionProps> = {
  title: "DemoForge",
};

export const DURATION_IN_FRAMES = 1260;
export const VIDEO_WIDTH = 1280;
export const VIDEO_HEIGHT = 720;
export const VIDEO_FPS = 30;
