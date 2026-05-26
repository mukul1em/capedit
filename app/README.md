# Reel · Studio

An AI-forward, dark-themed short-form video editor — captions, b-roll, agentic edits, multi-track timeline. Built as a frontend prototype on top of the design system in [`../final-v2.html`](../final-v2.html).

> Status: **prototype**. All AI calls (ASR, agent, b-roll search, rendering) are mocked in `src/lib/services/*` so the app is fully functional locally without any backend. Swap those modules for real APIs (Whisper / OpenAI / Pexels / FFmpeg worker) to ship.

## Quick start

```bash
npm install
npm run dev   # http://localhost:5173
```

## Build

```bash
npm run build       # tsc -b && vite build
npm run preview     # serve the production bundle
```

## Architecture at a glance

```
src/
  index.css                 # the full .rl-* design token system, ported from final-v2.html
  main.tsx                  # Router + StrictMode
  App.tsx                   # route table

  lib/
    ui/                     # component library (Button, Chip, Card, AiCard, Still, Track, ...)
    util.ts                 # formatters, uid, debounce
    toast.tsx               # Zustand-backed toast viewport
    types.ts                # ProjectDoc, AnyClip, CaptionStylePreset, ChatAction, ...

    store/
      auth.ts               # mock user + credits
      projects.ts           # projects list (persisted to localStorage)
      editor.ts             # open project + commands + undo/redo
      agent.ts              # agent chat history + tool dispatch

    services/
      ai.ts                 # transcribe / detectScenes / searchBroll / importFromUrl  (mocked)
      agent.ts              # natural-language → ChatAction[] planner (mocked LLM)
      render.ts             # submitRender + progress subscribe (mocked FFmpeg worker)

  screens/
    Landing.tsx             # marketing
    Auth.tsx                # sign in / sign up / OAuth
    Onboarding.tsx          # 3-step onboarding
    _Shell.tsx              # persistent shell (sidebar + topbar + ⌘K palette)
    CommandPalette.tsx      # global launcher
    Home.tsx                # dashboard (composer + recent + suggestions)
    Projects.tsx            # library (grid/list, filters, kebab)
    Templates.tsx           # gallery of caption/style starts
    Upload.tsx              # drag-drop / link / prompt — runs mock ASR
    Editor.tsx              # assembles the editor
    Export.tsx              # deep-links to Editor with the export modal open
    Share.tsx               # public viewer
    BrandKit.tsx            # logo, colors, fonts, watermark
    Settings.tsx            # profile, workspace, integrations, shortcuts, danger
    Billing.tsx             # plans, usage, invoices

    editor/
      EditorTopBar.tsx      # name, aspect, undo/redo, agent, export
      EditorLeftRail.tsx    # media / scenes / b-roll / audio / captions tabs
      EditorCenter.tsx      # preview + selection toolbar + transport
      EditorRightPanel.tsx  # inspector (filter / transform / overlay / audio / captions)
      EditorTimeline.tsx    # tracks with drag-move + trim handles, transcript editor
      EditorAIBar.tsx       # bottom AI command bar
      CaptionRenderer.tsx   # word-level caption overlay
      CaptionStudio.tsx     # full style editor modal
      AIAgentDrawer.tsx     # streaming chat with tool-call previews
      ExportModal.tsx       # preset cards + mock render progress
```

### Core data model

The `ProjectDoc` (see `src/lib/types.ts`) is the single source of truth:
- `assets[]` — uploaded media
- `clips{id → AnyClip}` — `video | overlay | caption | audio | sfx`
- `tracks[]` — ordered lists of `clipIds`
- `captionStyles[]` + `activeCaptionStyleId`
- `words[]` — word-level transcript; drives the caption engine
- `brand?` — primary/secondary colors, font, default caption preset

Mutations flow through `useEditor` and are snapshotted onto a history stack for undo/redo. Persistence is `localStorage` for the demo — replace with backend calls in `src/lib/store/projects.ts`.

### Swapping in real services

`src/lib/services/` is the integration boundary. Each file is a clean async API the screens depend on:

| File | Mock today | Production target |
| --- | --- | --- |
| `ai.transcribe` | randomized demo script with timings | Whisper API / Deepgram (word-level) |
| `ai.detectScenes` | even segmentation | PySceneDetect / Cloudflare Stream |
| `ai.searchBroll` | filters `STOCK_BROLL` | Pexels / Replicate / Runway |
| `ai.importFromUrl` | sleeps + returns metadata | yt-dlp worker / Drive/Dropbox SDKs |
| `agent.planTurn` | keyword heuristics | LLM with function-calling (GPT-4-class) |
| `agent.streamTurn` | character-by-character | server-sent events from the LLM |
| `render.submitRender` | in-memory timer | BullMQ/Celery + FFmpeg worker |

### Keyboard shortcuts

| | |
| --- | --- |
| `⌘ K` | command palette |
| `⌘ J` | AI agent |
| `space` | play / pause |
| `S` | split clip at playhead |
| `⌫` | delete selected clip |
| `⌘ Z` / `⌘ ⇧ Z` | undo / redo |
| `⌘ S` | save |
| `G H` / `G P` / `G T` / `G S` / `G B` | go to home / projects / templates / settings / brand |
| `N` | new project |

## Phases shipped

1. **Foundations** — tokens → component library
2. **Shell + Auth + Dashboard + Projects** with mock data
3. **Upload + ASR + read-only editor** (HTML5 video preview)
4. **Caption engine + style studio** (the core promise)
5. **Timeline + transcript-based editing** (drag, trim, split, delete)
6. **Tweaks panel + filters + B-roll insertion**
7. **AI agent** (chat + tool calls + per-action credit metering)
8. **Export pipeline + share page** (mock FFmpeg worker)
9. **Brand kit, templates, settings, billing**
10. **Polish** — landing, onboarding, command palette, keyboard nav

## Notes & known limits

- The HTML5 `<video>` preview is direct playback; no FFmpeg-WASM yet. Filter "looks" are CSS `filter`s — gorgeous but only approximate. Final render is a server FFmpeg job in the production path.
- "Cut to beat" demonstrates the action surface but uses a fixed grid; production would FFT the audio in a worker and align cuts to detected beats.
- All persistence is `localStorage`. Open the app in one browser per "account".
- Stock B-roll is depicted via `.rl-still--*` gradient placeholders. Wire up a real image/video CDN in `services/ai.searchBroll`.
- No real auth — `Auth` writes a mock `User` object. Drop in NextAuth / Clerk / Supabase as needed.
