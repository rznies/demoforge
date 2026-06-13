# DemoForge 🎬

**DemoForge** is an AI-powered programmatic video generator that turns any public GitHub repository into a stunning, high-fidelity product demo video in seconds. Built on **Next.js**, **Remotion**, **Tailwind CSS v4**, **Shadcn UI**, and powered by **Google Gemini**, DemoForge analyzes repository metadata and README contents to craft a 5-scene narrative, rendering a production-ready video dynamically.

---

## 🚀 Key Features

- **AI-Powered Scripting**: Uses Google Gemini to analyze repository READMEs, topics, description, and star counts, and maps them to a cohesive script.
- **5-Scene Video Structure**: Automatically generates a structured storyboard containing:
  - **Intro**: Hooking the viewer with the product's tagline and name.
  - **Feature List**: Highlighting core value propositions.
  - **Code Demo**: Showcasing a quick-start snippet or usage example.
  - **Stats**: Presenting stars, topics, and community engagement.
  - **Outro**: Delivering a call to action.
- **Remotion Programmatic Video**: Renders animations, transitions, and text assets at 30 FPS directly from React components.
- **Shadcn UI & Tailwind CSS v4**: Built with modern design tokens, a beautiful responsive interface, and standard CSS variable support.
- **AWS Lambda Ready**: Scalable cloud rendering support with Remotion Lambda to generate videos concurrently at scale.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (Pages Router) & [React](https://react.dev/)
- **Video Processing**: [Remotion](https://www.remotion.dev/) (Player, CLI, and Lambda)
- **AI Integration**: [Google Gen AI SDK](https://github.com/google/generative-ai-js) (Gemini Models)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) & [Shadcn UI](https://ui.shadcn.com/)
- **Language**: TypeScript

---

## 🏃 Getting Started

### 📋 Prerequisites

Before running the application, make sure you have:
1. Node.js (v18+)
2. A **Google Gemini API Key** (from [Google AI Studio](https://aistudio.google.com/))
3. Optional: A **GitHub Personal Access Token** (to avoid rate limits when fetching public repo data)
4. Optional: AWS credentials configured for Remotion Lambda deployment

### ⚙️ Setup and Installation

1. Clone this repository locally.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variables:
   Create a `.env` file in the root directory by copying `.env.example`:
   ```bash
   cp .env.example .env
   ```
   Fill in the required keys:
   ```env
   GEMINI_API_KEY="your-gemini-api-key"
   GITHUB_TOKEN="your-github-personal-access-token"
   ```

### 💻 Running the App Locally

Start the Next.js development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the generator and previewer UI, and head to `/test-generate` to test raw script generations.

### 🎥 Running Remotion Studio

To design and preview your video templates with live editing, start the Remotion Studio:
```bash
npx remotion studio
```

---

## 📦 Video Rendering & Deployment

### Render Locally
To render a high-quality video file (e.g., MP4) on your machine:
```bash
npx remotion render
```

### Scale Renderings on AWS Lambda
To deploy your video bundles and Lambda functions to AWS for high-speed, parallel video generation:
1. Fill in the AWS credentials in `.env` (`REMOTION_AWS_ACCESS_KEY_ID`, `REMOTION_AWS_SECRET_ACCESS_KEY`).
2. Run the deployment script:
   ```bash
   node deploy.mjs
   ```

---

## 📁 Project Structure

```text
├── src/
│   ├── components/      # UI components (Shadcn + custom buttons/cards)
│   ├── pages/
│   │   ├── api/         # Next.js API Routes (e.g., generate-script via Gemini)
│   │   ├── index.tsx    # Home page with Remotion Player & Render controls
│   │   └── test-generate.tsx # Script generation test UI
│   ├── remotion/        # Remotion video source compositions & timeline
│   └── lib/             # Utility functions
├── styles/              # Global styles (Tailwind v4 integration)
├── types/               # Composition types & constants
├── deploy.mjs           # AWS Lambda deployment script
└── remotion.config.ts   # Remotion CLI configuration
```

---

## 📄 License

This project is licensed under the MIT License. Note that Remotion requires a company license for some entities. Read [Remotion License Terms](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md) for more info.
