import { fontFamily, loadFont } from "@remotion/google-fonts/Inter";
import type { CSSProperties } from "react";
import {
  AbsoluteFill,
  Sequence,
  Series,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { z } from "zod";
import { CompositionProps, ScriptScene } from "../../../types/constants";
import { BlurReveal } from "../../components/remocn/blur-reveal";
import { GlassCodeBlock } from "../../components/remocn/glass-code-block";
import { MeshGradientBg } from "../../components/remocn/mesh-gradient-bg";
import { StaggeredFadeUp } from "../../components/remocn/staggered-fade-up";
import { TerminalSimulator } from "../../components/remocn/terminal-simulator";
import { Typewriter } from "../../components/remocn/typewriter";

loadFont("normal", {
  subsets: ["latin"],
  weights: ["400", "500", "600", "700", "800"],
});

const demoProduct = {
  productName: "DemoForge",
  eyebrow: "Repo URL in. Demo video out.",
  tagline:
    "Turn a GitHub README into a polished 45-second product walkthrough rendered with Remotion.",
  features: [
    {
      title: "Ingest",
      body: "Pull README, metadata, examples, and project signals from GitHub.",
    },
    {
      title: "Script",
      body: "Generate deterministic scene JSON from structured product facts.",
    },
    {
      title: "Map",
      body: "Route scene types to remocn compositions without LLM guesswork.",
    },
    {
      title: "Render",
      body: "Assemble a Remotion timeline and export an MP4 locally.",
    },
  ],
  terminalLines: [
    { text: "npx demoforge render https://github.com/acme/launchkit", type: "command" as const, delay: 0 },
    { text: "Fetching README and repo metadata...", type: "log" as const, delay: 8 },
    { text: "Found 8 features, 3 examples, 2 screenshots", type: "success" as const, delay: 10 },
    { text: "Mapping scenes: intro -> features -> code -> metrics -> cta", type: "log" as const, delay: 10 },
    { text: "Writing RemotionRoot.tsx", type: "log" as const, delay: 8 },
    { text: "Rendered demo-forge.mp4 in 38s", type: "success" as const, delay: 14 },
  ],
  code: `const scenes = mapSceneTypes(script.scenes);

export const RemotionRoot = () => (
  <Composition
    id="DemoForge"
    component={DemoVideo}
    durationInFrames={1260}
    fps={30}
    width={1280}
    height={720}
    defaultProps={demoProps}
  />
);`,
  metrics: [
    { label: "Scenes", value: 5, max: 6 },
    { label: "Runtime", value: 42, max: 60 },
    { label: "Templates", value: 6, max: 8 },
  ],
  palette: ["#14b8a6", "#f97316", "#6366f1", "#facc15"],
};

const sceneShell: CSSProperties = {
  background: "#09090b",
  color: "#fafafa",
  fontFamily,
  overflow: "hidden",
};

const centerColumn: CSSProperties = {
  position: "relative",
  zIndex: 2,
  height: "100%",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  padding: "64px 86px",
  textAlign: "center",
};

export const Main = ({ title, tagline, scenes }: z.infer<typeof CompositionProps>) => {
  const { fps } = useVideoConfig();
  const script = toProductInput(title, tagline, scenes);
  const product = {
    ...demoProduct,
    productName: script.productName,
    tagline: script.tagline,
    features: script.features,
    terminalLines: script.terminalLines,
    code: script.code,
    metrics: script.metrics,
  };

  return (
    <AbsoluteFill style={sceneShell}>
      <Series>
        <Series.Sequence durationInFrames={seconds(7, fps)}>
          <IntroScene product={product} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={seconds(10, fps)}>
          <FeatureScene product={product} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={seconds(10, fps)}>
          <CodeScene product={product} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={seconds(9, fps)}>
          <MetricsScene product={product} />
        </Series.Sequence>
        <Series.Sequence durationInFrames={seconds(6, fps)}>
          <OutroScene />
        </Series.Sequence>
      </Series>
    </AbsoluteFill>
  );
};

function IntroScene({ product }: { product: typeof demoProduct }) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const lift = spring({ frame, fps, config: { damping: 140, stiffness: 90 } });
  const y = interpolate(lift, [0, 1], [26, 0]);

  return (
    <AbsoluteFill>
      <MeshGradientBg colors={product.palette} background="#09090b" blur={70} speed={0.24} />
      <div style={centerColumn}>
        <div style={pillStyle}>{product.eyebrow}</div>
        <div
          style={{
            position: "relative",
            width: "100%",
            height: 128,
            marginTop: 28,
            transform: `translateY(${y}px)`,
          }}
        >
          <BlurReveal
            text={product.productName}
            background="transparent"
            color="#ffffff"
            fontSize={88}
            fontWeight={800}
            blur={18}
            speed={11}
          />
        </div>
        <p style={heroCopy}>{product.tagline}</p>
      </div>
    </AbsoluteFill>
  );
}

function FeatureScene({ product }: { product: typeof demoProduct }) {
  return (
    <AbsoluteFill style={{ background: "#f7f7f2", color: "#18181b", fontFamily }}>
      <div style={{ padding: "56px 72px" }}>
        <div style={{ position: "relative", height: 96 }}>
          <StaggeredFadeUp
            text="A five-stage render pipeline, reduced to one deterministic timeline."
            background="transparent"
            color="#18181b"
            fontSize={38}
            fontWeight={800}
            staggerDelay={3}
            distance={16}
          />
        </div>
        <div style={featureGrid}>
          {product.features.map((feature, index) => (
            <FeatureCard key={feature.title} feature={feature} index={index} />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
}

function FeatureCard({
  feature,
  index,
}: {
  feature: (typeof demoProduct.features)[number];
  index: number;
}) {
  const frame = useCurrentFrame();
  const local = frame - 24 - index * 11;
  const opacity = interpolate(local, [0, 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const y = interpolate(local, [0, 18], [24, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ ...featureCard, opacity, transform: `translateY(${y}px)` }}>
      <div style={featureNumber}>{String(index + 1).padStart(2, "0")}</div>
      <h3 style={featureTitle}>{feature.title}</h3>
      <p style={featureBody}>{feature.body}</p>
    </div>
  );
}

function CodeScene({ product }: { product: typeof demoProduct }) {
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ background: "#050505", fontFamily }}>
      <Sequence durationInFrames={seconds(5, fps)}>
        <TerminalSimulator
          lines={product.terminalLines}
          title="~/demoforge/local-render"
          prompt=">"
          fontSize={17}
          chunkSize={3}
          charsPerFrame={1.1}
        />
      </Sequence>
      <Sequence from={seconds(5, fps)}>
        <GlassCodeBlock
          code={product.code}
          title="src/remotion/RemotionRoot.tsx"
          width={860}
          height={500}
          fontSize={18}
          background="#050505"
          glassColor="rgba(18,18,22,0.72)"
          staggerFrames={3}
        />
      </Sequence>
      <SceneCaption text="Scene-to-component mapping stays deterministic. The LLM writes JSON; code chooses the video blocks." />
    </AbsoluteFill>
  );
}

function MetricsScene({ product }: { product: typeof demoProduct }) {
  return (
    <AbsoluteFill style={{ background: "#101010", color: "#fafafa", fontFamily }}>
      <div style={{ padding: "58px 82px", height: "100%" }}>
        <div style={{ position: "relative", height: 90 }}>
          <Typewriter
            text={`${product.productName} — by the numbers.`}
            background="transparent"
            color="#fafafa"
            cursorColor="#14b8a6"
            fontSize={44}
            fontWeight={800}
            charsPerSecond={18}
          />
        </div>
        <div style={metricsLayout}>
          <div style={mockBrowser}>
            <div style={browserTop}>
              <span />
              <span />
              <span />
            </div>
            <div style={browserBody}>
              <div style={browserHero} />
              <div style={browserLine} />
              <div style={{ ...browserLine, width: "68%" }} />
              <div style={browserTiles}>
                <div />
                <div />
                <div />
              </div>
            </div>
          </div>
          <div style={chartPanel}>
            {product.metrics.map((metric, index) => (
              <MetricBar key={metric.label} metric={metric} index={index} />
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}

function MetricBar({
  metric,
  index,
}: {
  metric: (typeof demoProduct.metrics)[number];
  index: number;
}) {
  const frame = useCurrentFrame();
  const progress = spring({
    frame: frame - 42 - index * 14,
    fps: 30,
    config: { damping: 120, stiffness: 80 },
  });
  const width = `${interpolate(progress, [0, 1], [0, (metric.value / metric.max) * 100])}%`;

  return (
    <div style={metricRow}>
      <div style={metricHeader}>
        <span>{metric.label}</span>
        <strong>{metric.value}</strong>
      </div>
      <div style={track}>
        <div style={{ ...bar, width }} />
      </div>
    </div>
  );
}

function OutroScene() {
  return (
    <AbsoluteFill>
      <MeshGradientBg colors={["#14b8a6", "#f97316", "#ffffff", "#6366f1"]} background="#09090b" blur={86} speed={0.18} />
      <div style={centerColumn}>
        <div style={ctaCard}>
          <div style={{ position: "relative", height: 86 }}>
            <BlurReveal
              text="Render the first sample MP4."
              background="transparent"
              color="#ffffff"
              fontSize={48}
              fontWeight={800}
              blur={12}
              speed={12}
            />
          </div>
          <p style={ctaCopy}>
            Next steps are GitHub ingest, JSON scene generation, and the local queue.
          </p>
          <div style={{ position: "relative", height: 52, marginTop: 22 }}>
            <Typewriter
              text="demoforge.render(repoUrl)"
              background="transparent"
              color="#99f6e4"
              cursorColor="#facc15"
              fontSize={28}
              fontWeight={700}
              charsPerSecond={24}
            />
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
}

function SceneCaption({ text }: { text: string }) {
  const frame = useCurrentFrame();
  const opacity = interpolate(frame, [14, 34], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <div style={{ ...caption, opacity }}>
      {text}
    </div>
  );
}

function seconds(value: number, fps: number) {
  return Math.round(value * fps);
}

// Map a generated DemoForge script (or nothing) onto the scene content model.
// Falls back to the built-in demo product so the homepage player keeps working.
function toProductInput(
  title?: string,
  tagline?: string,
  scenes?: z.infer<typeof ScriptScene>[]
) {
  const name = title || demoProduct.productName;
  if (!scenes || scenes.length === 0) {
    return {
      productName: name,
      tagline: tagline || demoProduct.tagline,
      features: demoProduct.features,
      terminalLines: demoProduct.terminalLines,
      code: demoProduct.code,
      metrics: demoProduct.metrics,
    };
  }
  const byType = (t: string) => scenes.find((s) => s.scene_type === t);
  const featureScene = byType("feature_list");
  const codeScene = byType("code_demo");
  const features = (featureScene?.content.bullets || []).slice(0, 4).map((bullet: string) => {
    const parts = bullet.split(/[:–—-]/);
    const head = (parts.length > 1 ? parts[0] : bullet.split(" ").slice(0, 4).join(" ")).trim();
    return {
      title: head.slice(0, 28) || "Highlight",
      body: (parts.length > 1 ? parts.slice(1).join(":") : bullet).trim().slice(0, 120),
    };
  });
  while (features.length < 4) features.push(demoProduct.features[features.length]);
  const codeSnippet =
    codeScene?.content.code_snippet && codeScene.content.code_snippet.trim().length > 0
      ? codeScene.content.code_snippet
      : demoProduct.code;
  return {
    productName: name,
    tagline: tagline || byType("intro")?.content.title || demoProduct.tagline,
    features,
    terminalLines: [
      { text: `npx demoforge render <repo>`, type: "command" as const, delay: 0 },
      { text: `Analyzing ${name}...`, type: "log" as const, delay: 8 },
      { text: `Script ready: ${scenes.length} scenes`, type: "success" as const, delay: 10 },
      { text: `Rendering demo video...`, type: "log" as const, delay: 10 },
      { text: `Done in 42s`, type: "success" as const, delay: 12 },
    ],
    code: codeSnippet,
    metrics: scenes.slice(0, 5).map((s) => ({
      label: s.scene_type.replace(/_/g, " "),
      value: Math.round(s.duration_seconds),
      max: 20,
    })),
  };
}

const pillStyle: CSSProperties = {
  border: "1px solid rgba(255,255,255,0.28)",
  borderRadius: 999,
  padding: "10px 18px",
  color: "#e7e5e4",
  background: "rgba(9,9,11,0.42)",
  backdropFilter: "blur(12px)",
  fontSize: 18,
  fontWeight: 700,
};

const heroCopy: CSSProperties = {
  maxWidth: 820,
  margin: "22px 0 0",
  color: "#e7e5e4",
  fontSize: 28,
  lineHeight: 1.32,
  fontWeight: 500,
};

const featureGrid: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
  gap: 18,
  marginTop: 56,
};

const featureCard: CSSProperties = {
  minHeight: 360,
  borderRadius: 8,
  padding: 26,
  background: "#ffffff",
  border: "1px solid rgba(24,24,27,0.1)",
  boxShadow: "0 24px 50px rgba(24,24,27,0.08)",
  display: "flex",
  flexDirection: "column",
};

const featureNumber: CSSProperties = {
  width: 44,
  height: 44,
  borderRadius: 8,
  display: "grid",
  placeItems: "center",
  background: "#14b8a6",
  color: "#052e2b",
  fontWeight: 800,
};

const featureTitle: CSSProperties = {
  margin: "72px 0 12px",
  fontSize: 32,
  lineHeight: 1,
};

const featureBody: CSSProperties = {
  margin: 0,
  color: "#52525b",
  fontSize: 19,
  lineHeight: 1.34,
};

const caption: CSSProperties = {
  position: "absolute",
  left: 96,
  right: 96,
  bottom: 38,
  zIndex: 3,
  color: "#d4d4d8",
  textAlign: "center",
  fontSize: 22,
  lineHeight: 1.3,
  fontWeight: 600,
};

const metricsLayout: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "1.05fr 0.95fr",
  gap: 36,
  alignItems: "center",
  height: "calc(100% - 118px)",
};

const mockBrowser: CSSProperties = {
  height: 420,
  borderRadius: 8,
  overflow: "hidden",
  background: "#fafafa",
  boxShadow: "0 28px 90px rgba(0,0,0,0.38)",
};

const browserTop: CSSProperties = {
  height: 42,
  display: "flex",
  gap: 8,
  alignItems: "center",
  paddingLeft: 18,
  background: "#e4e4e7",
};

const browserBody: CSSProperties = {
  padding: 28,
  height: 378,
};

const browserHero: CSSProperties = {
  height: 150,
  borderRadius: 8,
  background: "linear-gradient(135deg, #14b8a6, #6366f1)",
};

const browserLine: CSSProperties = {
  width: "82%",
  height: 18,
  marginTop: 24,
  borderRadius: 4,
  background: "#d4d4d8",
};

const browserTiles: CSSProperties = {
  display: "grid",
  gridTemplateColumns: "repeat(3, 1fr)",
  gap: 14,
  marginTop: 28,
  height: 88,
};

const chartPanel: CSSProperties = {
  borderRadius: 8,
  border: "1px solid rgba(255,255,255,0.12)",
  background: "rgba(255,255,255,0.06)",
  padding: 32,
};

const metricRow: CSSProperties = {
  marginBottom: 34,
};

const metricHeader: CSSProperties = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: 12,
  color: "#fafafa",
  fontSize: 22,
};

const track: CSSProperties = {
  height: 18,
  borderRadius: 999,
  background: "rgba(255,255,255,0.14)",
  overflow: "hidden",
};

const bar: CSSProperties = {
  height: "100%",
  borderRadius: 999,
  background: "linear-gradient(90deg, #14b8a6, #facc15)",
};

const ctaCard: CSSProperties = {
  width: 760,
  borderRadius: 8,
  padding: "42px 46px",
  border: "1px solid rgba(255,255,255,0.18)",
  background: "rgba(9,9,11,0.56)",
  backdropFilter: "blur(18px)",
  boxShadow: "0 28px 100px rgba(0,0,0,0.36)",
};

const ctaCopy: CSSProperties = {
  margin: "18px auto 0",
  maxWidth: 620,
  color: "#d6d3d1",
  fontSize: 24,
  lineHeight: 1.34,
};
