# Reel Studio

> An AI-forward, dark-themed short-form video editor — captions, b-roll, agentic edits, multi-track timeline. Browser-only, FFmpeg.wasm-rendered.

The north-star loop: a creator drops a 10-minute podcast clip in, types *"give me three 30-second hooks for TikTok with auto-captions"*, and gets three downloadable MP4s in under two minutes — no plugins, no signup walls.

Status: **prototype**, with a real FFmpeg.wasm render pipeline and mocked AI services. See [`plan.md`](./plan.md) for the gap analysis and the roadmap to v1.

## Quick start

The app lives in [`app/`](./app).

```bash
cd app
npm install
npm run dev   # http://localhost:5173
```

Build and preview:

```bash
npm run build       # tsc -b && vite build
npm run preview
```

## Repo layout

```
.
├── app/                  # the React app (Vite + TS + Zustand + React Router)
│   ├── src/
│   │   ├── lib/          # ui kit, stores, services (ai, agent, render)
│   │   ├── screens/      # routes + the editor surface
│   │   └── index.css     # the full .rl-* design token system
│   └── README.md         # architecture, services swap-in table, shortcuts
│
├── plan.md               # product plan: gaps, roadmap, tech picks, risks
├── final-v2.html         # design-system reference (source of truth for tokens)
│
├── v1_app.jsx            # early single-file prototype
├── v2-shell.jsx          # later iteration — shell + routing
├── v2-screens.jsx        # later iteration — all non-editor screens
└── v2-editor.jsx         # later iteration — editor surface
```

The `.jsx` files at the root are **historical prototypes** kept for reference. The shipping code is everything under `app/`.

## What works today

- Full shell, routing, command palette, onboarding, projects library
- Upload (drag-drop / link / prompt) → one project with a sequential timeline
- Multi-track timeline with drag, trim, split, delete, frame-nudge, snap
- Descript-style transcript editor (click-to-seek, right-click cut, filler removal)
- Caption Studio with live preview and per-word highlight presets
- AI Agent chat UI with tool-call previews (mocked planner)
- **Real FFmpeg.wasm export**: trim + scale/crop + concat + music mix
- Brand kit, templates, settings, billing — all UI-complete (mock persistence)

## What's mocked

`app/src/lib/services/` is the integration boundary. Every AI call is a clean async function returning realistic shapes — swap them for real APIs without touching screens:

| File | Mock today | Production target |
| --- | --- | --- |
| `ai.transcribe` | randomized demo script | Whisper.cpp WASM / OpenAI Whisper |
| `ai.detectScenes` | even segmentation | FFmpeg `scdet` / PySceneDetect |
| `ai.searchBroll` | filters local stills | Pexels / Replicate |
| `agent.planTurn` | keyword heuristics | LLM with function-calling |
| `render.submitRender` | **real FFmpeg.wasm** (partial) | server FFmpeg worker for heavy jobs |

See [`plan.md`](./plan.md) §3 for the full P0/P1/P2 breakdown.

## Tech

React 19 · TypeScript · Vite · Zustand · React Router 7 · FFmpeg.wasm

## License

Unpublished prototype — all rights reserved by the author.
