# Reel Studio — Product Plan

> Status: **prototype** → **shippable v1**
> Owner: PM (draft)
> Last updated: 2026-05-25

This document is the working roadmap to turn the current Reel Studio prototype into a real, ship-able AI video editor for short-form creators. It is opinionated about scope: we ship a **focused local-first MVP** that does one thing extremely well (drop in a long video → get a captioned, trimmed short), then layer cloud, collaboration, and AI breadth on top.

---

## 1. North-star use case

> A creator drops a 10-minute podcast clip into Reel Studio, types *"give me three 30-second hooks for TikTok with auto-captions"*, gets three downloadable MP4s in under two minutes — all from the browser, no plugins, no signup walls.

If any feature on the list below does not move that loop forward, it is below the line for MVP.

---

## 2. What is already in place


| Area                                       | State             | Notes                                                                                                           |
| ------------------------------------------ | ----------------- | --------------------------------------------------------------------------------------------------------------- |
| Design system                              | Done              | `.rl-`* tokens, full component library                                                                          |
| Routing / shell                            | Done              | Sidebar, top bar, ⌘K palette, all routes wired                                                                  |
| Auth / onboarding                          | Mock              | localStorage, fake OAuth buttons                                                                                |
| Projects library                           | Done              | Grid/list, search, sort, folders, mock CRUD                                                                     |
| Upload (multi-file)                        | Done              | Drag/drop, link, prompt → one project, sequential timeline                                                      |
| Editor preview                             | Partial           | HTML5 video, multi-clip scrub, caption overlay (CSS)                                                            |
| Timeline                                   | Done              | Px-per-second model, drag/trim, snap, no-overlap, frame nudge                                                   |
| Transcript editor                          | Done              | Descript-style click-to-seek, right-click cut, fillers                                                          |
| AI Agent                                   | Mock              | Regex-based "LLM", chat UI streams a fake response                                                              |
| Caption Studio                             | Done              | Live preview, full style customisation, presets                                                                 |
| Brand Kit / Templates / Settings / Billing | Mock              | Full UI, no real persistence beyond localStorage                                                                |
| Export                                     | **Real, partial** | FFmpeg.wasm: trim + scale/crop + concat + music mix. **No captions, overlays, voice, filters, transforms yet.** |
| Share page                                 | Mock              | Renders project locally, no real public link                                                                    |


---

## 3. Gap analysis — what is missing to make it work

### 3.1 — Critical (P0): blocks the north-star loop

Without these, the product is a demo, not a tool.


| #     | Gap                                                    | Why it blocks the loop                                                                 | Recommended approach                                                                                                                                                                    | Effort              |
| ----- | ------------------------------------------------------ | -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- |
| P0-1  | **Real ASR (transcription)**                           | The whole product is "caption-first" but words are random demo strings                 | `whisper.cpp` compiled to WASM client-side (private, free), **or** OpenAI Whisper API (faster, paid). Default to client-side, allow API as opt-in                                       | L (3–5d)            |
| P0-2  | **Render: burnt-in captions**                          | User exports → no captions in the file. Defeats the entire pitch.                      | Generate `.ass` subtitle file from the active caption style + per-word timing; FFmpeg `subtitles=` filter for burn-in. Karaoke-style highlights via `\k` tags                           | M (2–3d)            |
| P0-3  | **Render: per-clip filters & transforms**              | Right-panel adjustments don't reach the output file                                    | Map filter presets to FFmpeg `eq`/`curves`/`hue` filters; transforms to `scale`/`rotate`/`pad` per segment                                                                              | M (2d)              |
| P0-4  | **Render: overlay (b-roll) clips**                     | v2 track is ignored at export                                                          | `filter_complex` with `overlay=...:enable='between(t,a,b)'` per overlay clip                                                                                                            | M (2d)              |
| P0-5  | **Render: voice + sfx tracks + per-clip volume/fades** | Audio mix is currently music-only at static volume                                     | Extend the existing `amix` stage to take every audio clip with its `volume`/`fadeIn`/`fadeOut` applied via `volume`+`afade` filters                                                     | M (1–2d)            |
| P0-6  | **Real video thumbnails on assets & timeline**         | Today every clip on the timeline is a coloured "still" gradient — visually meaningless | Decode first frame (or N frames) via `<canvas>` + `requestVideoFrameCallback`, cache as data URLs in asset meta                                                                         | M (1–2d)            |
| P0-7  | **Audio waveforms**                                    | The music track shows a fake SVG — users can't see where the beat is                   | Decode with `OfflineAudioContext`, downsample to 1–4 px/peak, render to `<canvas>` per asset                                                                                            | M (1d)              |
| P0-8  | **Persistent cloud storage for assets & projects**     | All assets are blob URLs; refresh loses everything; share links are broken             | **Supabase** (Postgres + Storage + Auth) is the lowest-friction option. Move `useProjects` and `useAuth` behind a `ProjectsRepo`/`AuthRepo` interface today so the swap is non-breaking | L (4–6d)            |
| P0-9  | **Real auth**                                          | Mock user has every credit forever; cannot share                                       | Supabase Auth (magic link + Google) → swap `useAuth` impl. Gate `/home`, `/edit/`*, `/projects` behind a real session                                                                   | M (1–2d after P0-8) |
| P0-10 | **Stable share links (`/share/:id`)**                  | Currently load the local user's localStorage                                           | Backed by Supabase row + signed Storage URL for the rendered MP4                                                                                                                        | M (1d after P0-8)   |
| P0-11 | **Cancellable / restartable renders**                  | FFmpeg jobs are fire-and-forget; if it hangs the user is stuck                         | Add `AbortController` to `runRender`; expose `cancel(jobId)` from `services/render.ts`; show a Cancel button in the modal                                                               | S (½d)              |
| P0-12 | **Proper error boundaries**                            | A throw anywhere in the editor whites out the whole app                                | One top-level boundary + one per major panel (timeline, preview, agent drawer) with a retry CTA                                                                                         | S (½d)              |


**Total P0 effort: ~21–28 dev-days for one engineer.** This is the v1 scope.

---

### 3.2 — Important (P1): turn v1 from "usable" into "competitive"


| #     | Gap                                       | Approach                                                                                                                             | Effort        |
| ----- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------- |
| P1-1  | **Real LLM behind the AI Agent**          | Vercel AI SDK + OpenAI/Anthropic provider; map ChatAction schema to JSON tool-calls; preserve current regex path as offline fallback | M (2–3d)      |
| P1-2  | **Real silence detection**                | FFmpeg `silencedetect` filter → markers on the transcript & timeline                                                                 | S (½d)        |
| P1-3  | **Real scene detection**                  | FFmpeg `scdet` filter to fill the Scenes panel; clicking a scene seeks                                                               | S (½d)        |
| P1-4  | **B-roll search API**                     | Pexels free tier (200 req/hr) for `services/ai.searchBroll`                                                                          | S (½d)        |
| P1-5  | **Drag clips across tracks**              | Detect target row on `mousemove`; reassign `trackId`. Constrain by clip kind                                                         | M (1d)        |
| P1-6  | **Drag-from-media-panel to timeline**     | HTML5 DnD + drop preview ghost                                                                                                       | S (½d)        |
| P1-7  | **Right-click context menu**              | One shared `Menu` component; same actions as the selection toolbar                                                                   | S (½d)        |
| P1-8  | **Multi-select + copy/paste clips**       | Shift-click / drag-rect to select set; `⌘C`/`⌘V` paste at playhead                                                                   | M (1–2d)      |
| P1-9  | **Ripple delete / insert**                | "Close gap" toggle; on remove, shift later clips on the same track left                                                              | S (½d)        |
| P1-10 | **Lock / mute tracks**                    | Already in data model — surface in track labels column                                                                               | S (½d)        |
| P1-11 | **Caption: manual edit per chunk**        | In transcript editor, double-click to edit text → updates caption clip                                                               | S (½d)        |
| P1-12 | **Caption: translation**                  | Wire DeepL or LLM call as a one-shot transform on `words[]`                                                                          | S (½d)        |
| P1-13 | **Custom resolution / aspect for export** | Add free-form W×H + fps inputs to ExportModal                                                                                        | S (½d)        |
| P1-14 | **Direct-to-social posting**              | Start with TikTok upload API (OAuth + upload-init endpoint); Instagram and YouTube next                                              | L (3–5d each) |
| P1-15 | **Render queue + history**                | Multiple jobs visible; per-project export history with re-download                                                                   | M (1d)        |
| P1-16 | **Watermark toggle wired into render**    | `overlay=` of a corner logo or `drawtext=` of "made with reel"                                                                       | S (½d)        |
| P1-17 | **Magnetic-timeline mode toggle**         | Per-project setting; auto-shuffle clips on drop iMovie/CapCut-style                                                                  | M (1d)        |
| P1-18 | **Crash recovery (autosave restore)**     | Already autosaving — on load, detect dirty unsaved snapshot in localStorage and prompt                                               | S (½d)        |
| P1-19 | **Real Stripe billing**                   | Stripe Checkout for plan upgrades; credits as Stripe metered usage                                                                   | M (2d)        |


---

### 3.3 — Differentiators (P2): the "wow" surface

These are not blockers but they're what makes a creator pick us over CapCut/Descript.

- **AI voiceover** (ElevenLabs / OpenAI TTS) — clip-by-clip script → voice
- **AI video generation** (Runway/Sora/Veo via API) — fill gaps from a prompt
- **AI music** (Suno/Udio) — score a clip from a vibe word
- **Face blur / object tracking** — `mediapipe` running in a worker
- **Stabilisation** — FFmpeg `vidstabdetect`/`vidstabtransform`
- **Auto-zoom on speaker** — face detection driving a `scale`+`crop` keyframe stream
- **Auto-emoji** — per-sentence sentiment → emoji injection in captions
- **A/B render variants** — same project, 3 hook styles, side-by-side
- **Real-time collaboration** — Yjs / Liveblocks on `ProjectDoc`
- **Frame-anchored comments** — for client review
- **Native mobile** — Capacitor wrap, or React Native rebuild
- **Plugin SDK** — third-party effects/filters

---

### 3.4 — Tech debt to clear before scaling


| #   | Item                      | Why                                                                   |
| --- | ------------------------- | --------------------------------------------------------------------- |
| D-1 | **Code-split the editor** | Editor + FFmpeg + Agent are loaded on first paint; should be lazy     |
| D-2 | **Service worker / PWA**  | Offline editing, asset caching                                        |
| D-3 | **Web worker offload**    | Thumbnail/waveform decode on main thread can freeze UI for big files  |
| D-4 | **Accessibility pass**    | No ARIA, keyboard nav only partial, no focus rings                    |
| D-5 | **i18n scaffolding**      | All copy is hard-coded English                                        |
| D-6 | **Type cleanup**          | A few `as` casts in `editor.ts` + drag context                        |
| D-7 | **Test suite**            | Zero tests today                                                      |
| D-8 | **Cross-browser QA**      | FFmpeg-wasm + COOP/COEP works in Chrome/Edge/Firefox; Safari is flaky |
| D-9 | **Observability**         | No telemetry on render failures, crash rate, perf                     |


---

## 4. Suggested roadmap (sequenced)

Each milestone is **2 weeks** for 1 engineer working full-time. Adjust as the team grows.

### Milestone 1 — "Real renders" *(weeks 1–2)*

Goal: every UI control eventually appears in the exported MP4.

- P0-2 (captions in render)
- P0-3 (filters & transforms in render)
- P0-4 (overlays in render)
- P0-5 (full audio mix)
- P0-11 (cancellable jobs) + P0-12 (error boundaries)

Exit criteria: drop a clip, apply a filter, add a caption style → exported MP4 matches preview exactly.

### Milestone 2 — "Real media" *(weeks 3–4)*

Goal: replace mock data with real signals.

- P0-1 (Whisper.cpp WASM transcribe)
- P0-6 (frame thumbnails)
- P0-7 (audio waveforms)
- P1-2 (silence detection)
- P1-3 (scene detection)

Exit criteria: user uploads a 5-min video, sees real thumbnails on the timeline and a real transcript within ~30s.

### Milestone 3 — "Real backend" *(weeks 5–7)*

Goal: data survives a browser refresh, projects can be shared.

- P0-8 (Supabase: Postgres + Storage + repo interfaces)
- P0-9 (Supabase Auth swap-in)
- P0-10 (real share URLs serving the rendered MP4)
- P1-18 (autosave restore)
- D-1 (code-split editor)

Exit criteria: sign in on a new device → projects, renders, share links all there.

### Milestone 4 — "Real AI Agent" *(week 8)*

- P1-1 (LLM behind agent, tool-calling)
- P1-4 (Pexels b-roll search)
- P1-11 (caption manual edit)
- P1-12 (caption translation)

Exit criteria: "make this shorter, add captions, and find b-roll for the kitchen part" actually does all three.

### Milestone 5 — "Pro editing" *(weeks 9–10)*

- P1-5 → P1-10 (cross-track drag, drop preview, context menu, multi-select, ripple, locks/mute)
- P1-13 (custom export size) + P1-15 (render queue) + P1-16 (watermark)

Exit criteria: an experienced editor can complete a 60-second reel without ever touching the AI agent.

### Milestone 6 — "Distribution" *(weeks 11–12)*

- P1-14 (TikTok / Instagram / YouTube direct publish)
- P1-19 (Stripe billing)
- D-2 (PWA / offline)
- D-9 (telemetry — Sentry + PostHog)
- Public beta launch

---

## 5. Recommended tech choices (for fast decisions later)


| Need                  | Pick                                                 | Why                                                                                      |
| --------------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Backend / DB / Auth   | **Supabase**                                         | Postgres + Storage + Auth + Realtime in one. Free tier. Easy local dev.                  |
| Real-time collab (P2) | **Yjs** (or **Liveblocks** if we don't want to host) | CRDT on ProjectDoc; battle-tested.                                                       |
| LLM API               | **Vercel AI SDK**                                    | Lets us swap OpenAI/Anthropic/local with one interface and stream UI cleanly.            |
| Local ASR             | **whisper.cpp WASM**                                 | Private, free, ~150 MB model loaded lazily. Fallback to OpenAI Whisper for slow devices. |
| Stock media           | **Pexels**                                           | Generous free tier; video + image. Pixabay as backup.                                    |
| Stock music           | **Mubert API** or **Uppbeat**                        | Royalty-free, licensed for social.                                                       |
| TTS                   | **ElevenLabs**                                       | Best quality; pay-as-you-go.                                                             |
| Generative video      | **Runway / Veo via fal.ai**                          | Aggregated provider, one bill.                                                           |
| Billing               | **Stripe**                                           | Industry default; metered billing for credits.                                           |
| Error tracking        | **Sentry**                                           | Sourcemaps, sessions.                                                                    |
| Product analytics     | **PostHog**                                          | Self-host option, replay, flags.                                                         |
| CI/CD                 | **GitHub Actions → Vercel**                          | Same provider as `@vercel/ai`.                                                           |


---

## 6. Risks & open questions

1. **FFmpeg.wasm performance ceiling.** A 5-min 1080p concat is ~30s on M-class chips, ~3min on low-end laptops. **Decision needed:** do we offer a hosted render fallback (priced higher) for users on slow devices? Recommended **yes, post-MVP** — but spec the contract now.
2. **Safari support.** SharedArrayBuffer + COOP/COEP works in Safari 17+, but the multi-threaded core has reported crashes. **Plan:** keep the single-thread fallback path always working; show a "your browser is slow at this — try Chrome" toast.
3. **Storage costs.** Raw video is heavy. **Policy:** keep originals for 7 days on free plan, 90 days on paid; only rendered MP4s and project JSON beyond that. Surface this clearly.
4. **AI cost control.** Whisper API at $0.006/min, Pexels free, LLMs vary. **Need a per-user budget cap** before turning APIs on for free users.
5. **Copyright / abuse.** Burnt-in captions + stock + LLM = easy plagiarism surface. **Add a content-policy review** before we ship public share links.
6. **Mobile.** We do not need a native app for v1, but the editor is unusable on phones today. **Decision:** ship desktop-first, add a separate mobile "review & approve" view in v1.5.

---

## 7. What we are explicitly *not* building for v1

- Native iOS/Android apps
- 3D / motion-graphics compositing
- Multi-cam editing
- Color grading panel beyond presets
- Plugin SDK
- Self-hosted enterprise tier
- Team/role permissions beyond "single user"

These are good ideas. They are not the north star.

---

## 8. Definition of done for v1

A user can:

1. Sign up with Google or email (real session).
2. Upload one or more video files (real ASR within 30s for ≤5min input).
3. See real thumbnails on the timeline and real audio waveforms.
4. Use the AI Agent to "remove silences, add iridescent captions, and cut a 30-second hook from the strongest moment" — and watch all three actions actually apply.
5. Adjust caption style in the studio with a live preview.
6. Export to TikTok/Reels/Shorts preset (or custom) and download a real MP4 where every UI control is faithfully represented.
7. Get a stable share URL that anyone can open without signing in.
8. Come back tomorrow on a different device and see everything still there.

If we can demo all eight on a fresh laptop in under 10 minutes, we ship.