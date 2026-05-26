/* Upload / import / generate — three-tab onboarding for a new project. */

import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AISpark,
  AiBorder,
  AiCard,
  Button,
  Chip,
  Icon,
  IconButton,
  Logo,
  Track,
  stillFor,
} from "../lib/ui";
import { importFromUrl, transcribe } from "../lib/services/ai";
import { useProjects } from "../lib/store/projects";
import { useAuth } from "../lib/store/auth";
import { uid, bytes } from "../lib/util";
import type { AnyClip, MediaAsset, ProjectDoc, Word } from "../lib/types";
import { toast } from "../lib/toast";

type Tab = "upload" | "link" | "prompt";

interface UploadingFile {
  id: string;
  file: File;
  progress: number; // 0..100
  stage: "uploading" | "transcribing" | "done" | "error";
}

export function Upload() {
  const navigate = useNavigate();
  const createBlank = useProjects((s) => s.createBlank);
  const upsert = useProjects((s) => s.upsert);
  const consumeCredits = useAuth((s) => s.consumeCredits);

  const [tab, setTab] = useState<Tab>("upload");
  const [files, setFiles] = useState<UploadingFile[]>([]);
  const [link, setLink] = useState("");
  const [linkBusy, setLinkBusy] = useState(false);
  const [linkProgress, setLinkProgress] = useState(0);
  const [prompt, setPrompt] = useState("");
  const dropRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  /* drag and drop */
  useEffect(() => {
    const el = dropRef.current;
    if (!el) return;
    const onOver = (e: DragEvent) => {
      e.preventDefault();
      el.style.borderColor = "var(--accent)";
    };
    const onLeave = () => {
      el.style.borderColor = "";
    };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      el.style.borderColor = "";
      const fl = e.dataTransfer?.files;
      if (fl && fl.length) ingestFiles(Array.from(fl));
    };
    el.addEventListener("dragover", onOver);
    el.addEventListener("dragleave", onLeave);
    el.addEventListener("drop", onDrop);
    return () => {
      el.removeEventListener("dragover", onOver);
      el.removeEventListener("dragleave", onLeave);
      el.removeEventListener("drop", onDrop);
    };
  });

  const ingestFiles = async (chosen: File[]) => {
    const accepted = chosen.filter(
      (f) =>
        f.type.startsWith("video/") ||
        f.type.startsWith("audio/") ||
        f.type.startsWith("image/")
    );
    if (!accepted.length) {
      toast("only video/audio/image files are supported", "warn");
      return;
    }
    const initial: UploadingFile[] = accepted.map((f) => ({
      id: uid("u"),
      file: f,
      progress: 0,
      stage: "uploading",
    }));
    setFiles((s) => [...s, ...initial]);

    // process each file end-to-end (fake upload + ASR), collecting results
    interface Processed {
      item: UploadingFile;
      asr: { words: Word[]; durationSec: number };
    }
    const processed: Processed[] = [];
    for (const it of initial) {
      for (let p = 0; p <= 100; p += 10) {
        await new Promise((r) => setTimeout(r, 30));
        setFiles((s) =>
          s.map((x) => (x.id === it.id ? { ...x, progress: p } : x))
        );
      }
      setFiles((s) =>
        s.map((x) =>
          x.id === it.id ? { ...x, stage: "transcribing", progress: 0 } : x
        )
      );
      const asr = await transcribe(it.file, (p) =>
        setFiles((s) =>
          s.map((x) => (x.id === it.id ? { ...x, progress: p } : x))
        )
      );
      setFiles((s) =>
        s.map((x) =>
          x.id === it.id ? { ...x, stage: "done", progress: 100 } : x
        )
      );
      processed.push({ item: it, asr });
    }

    finalizeAllIntoProject(processed);
  };

  /* Build a single project containing every uploaded file, placing each
   * video/image clip sequentially on the video track and any audio files
   * on the music track. The first video supplies the master transcript. */
  const finalizeAllIntoProject = (
    items: { item: UploadingFile; asr: { words: Word[]; durationSec: number } }[]
  ) => {
    if (!items.length) return;
    const projectName =
      items[0].item.file.name.replace(/\.[^.]+$/, "") || "untitled project";
    const p = createBlank(projectName);
    // deep-clone so we can mutate without affecting the store snapshot
    const next: ProjectDoc = structuredClone(p);

    let videoCursor = 0;
    let audioCursor = 0;
    let masterWords: Word[] | null = null;

    const videoTrack = next.tracks.find((t) => t.kind === "video");
    const musicTrack = next.tracks.find((t) => t.kind === "music");

    items.forEach(({ item, asr }, idx) => {
      const file = item.file;
      const kind: MediaAsset["kind"] = file.type.startsWith("audio/")
        ? "audio"
        : file.type.startsWith("image/")
          ? "image"
          : "video";

      const asset: MediaAsset = {
        id: uid("asset"),
        name: file.name,
        kind,
        src: URL.createObjectURL(file),
        duration: asr.durationSec,
        size: file.size,
        thumbVariant: stillFor(idx),
        tag: "uploaded",
        createdAt: Date.now() + idx,
      };
      next.assets.push(asset);

      if (kind === "audio") {
        if (musicTrack) {
          const clipId = uid("clip");
          const clip: AnyClip = {
            id: clipId,
            kind: "audio",
            start: audioCursor,
            duration: asr.durationSec,
            assetId: asset.id,
            trimIn: 0,
            trimOut: asr.durationSec,
            volume: 0.8,
            fadeIn: 0.4,
            fadeOut: 0.6,
          };
          next.clips[clipId] = clip;
          musicTrack.clipIds.push(clipId);
          audioCursor += asr.durationSec;
        }
      } else {
        if (videoTrack) {
          const clipId = uid("clip");
          const clip: AnyClip = {
            id: clipId,
            kind: "video",
            start: videoCursor,
            duration: asr.durationSec,
            assetId: asset.id,
            trimIn: 0,
            trimOut: asr.durationSec,
            speed: 1,
            volume: 1,
            filter: idx === 0 ? "warm" : "none",
            transform: { scale: 1, x: 0, y: 0, rotate: 0 },
          };
          next.clips[clipId] = clip;
          videoTrack.clipIds.push(clipId);
          videoCursor += asr.durationSec;
        }
        if (kind === "video" && !masterWords) {
          masterWords = asr.words;
        }
      }
    });

    if (masterWords) next.words = masterWords;
    next.duration = Math.max(videoCursor, audioCursor, 1);
    next.thumbVariant = next.assets[0]?.thumbVariant ?? next.thumbVariant;

    upsert(next);
    consumeCredits(Math.round(next.duration));
    const clipCount = items.length;
    toast(
      <>
        created reel with{" "}
        <span className="rl-grad-text">
          {clipCount} clip{clipCount === 1 ? "" : "s"}
        </span>{" "}
        on the timeline
      </>,
      "ai"
    );
    setTimeout(() => navigate(`/edit/${next.id}`), 600);
  };

  const importLink = async () => {
    if (!link.trim()) return;
    setLinkBusy(true);
    setLinkProgress(0);
    const meta = await importFromUrl(link, setLinkProgress);
    const asr = await transcribe(null);
    const p = createBlank(meta.title);
    const next: ProjectDoc = structuredClone(p);
    const asset: MediaAsset = {
      id: uid("asset"),
      name: meta.title,
      kind: "video",
      src: meta.sourceUrl,
      duration: meta.durationSec,
      thumbVariant: "rl-still--cool",
      tag: "imported · url",
      createdAt: Date.now(),
    };
    next.assets.push(asset);
    next.words = asr.words;
    next.duration = meta.durationSec;
    const videoTrack = next.tracks.find((t) => t.kind === "video");
    if (videoTrack) {
      const clipId = uid("clip");
      const clip: AnyClip = {
        id: clipId,
        kind: "video",
        start: 0,
        duration: meta.durationSec,
        assetId: asset.id,
        trimIn: 0,
        trimOut: meta.durationSec,
        speed: 1,
        volume: 1,
        filter: "warm",
        transform: { scale: 1, x: 0, y: 0, rotate: 0 },
      };
      next.clips[clipId] = clip;
      videoTrack.clipIds.push(clipId);
    }
    next.thumbVariant = asset.thumbVariant;
    upsert(next);
    setLinkBusy(false);
    toast(`imported · ${meta.title}`, "success");
    navigate(`/edit/${next.id}`);
  };

  const generateFromPrompt = async () => {
    if (!prompt.trim()) {
      toast("describe what you want", "warn");
      return;
    }
    const p = createBlank(prompt.slice(0, 36).trim());
    const asr = await transcribe(null);
    const next: ProjectDoc = {
      ...structuredClone(p),
      words: asr.words,
      duration: Math.max(asr.durationSec, 1),
    };
    upsert(next);
    consumeCredits(50);
    toast("scaffolding your reel…", "ai");
    setTimeout(() => navigate(`/edit/${next.id}`), 400);
  };

  return (
    <div
      className="rl-canvas"
      style={{
        flex: 1,
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <header
        style={{
          padding: "20px 32px",
          display: "flex",
          alignItems: "center",
          gap: 14,
          borderBottom: "1px solid var(--hairline)",
        }}
      >
        <Logo size={20} />
        <div style={{ flex: 1 }} />
        <Chip variant="ai" icon="spark">
          new project
        </Chip>
        <IconButton icon="x" onClick={() => navigate("/home")} />
      </header>

      <main
        style={{
          flex: 1,
          maxWidth: 900,
          width: "100%",
          margin: "0 auto",
          padding: "60px 32px",
        }}
      >
        <div className="rl-eyebrow">step one</div>
        <h1 className="rl-h1" style={{ fontSize: 48, marginTop: 6 }}>
          drop in your footage.
        </h1>
        <div style={{ marginTop: 6, color: "var(--ink-3)" }}>
          we'll transcribe, detect scenes, and open the editor with your reel
          ready.
        </div>

        <div style={{ marginTop: 28, display: "flex", gap: 6 }}>
          <Chip
            active={tab === "upload"}
            onClick={() => setTab("upload")}
            icon="upload"
          >
            upload
          </Chip>
          <Chip
            active={tab === "link"}
            onClick={() => setTab("link")}
            icon="link"
          >
            from a link
          </Chip>
          <Chip
            active={tab === "prompt"}
            onClick={() => setTab("prompt")}
            variant={tab === "prompt" ? "ai" : "default"}
            icon="spark"
          >
            generate
          </Chip>
        </div>

        <div style={{ marginTop: 18 }}>
          {tab === "upload" && (
            <>
              <AiBorder>
                <div
                  ref={dropRef}
                  onClick={() => inputRef.current?.click()}
                  style={{
                    background: "var(--raised)",
                    borderRadius: 12,
                    padding: 56,
                    border: "1.5px dashed var(--hairline-strong)",
                    cursor: "pointer",
                    textAlign: "center",
                    transition: "border-color 0.15s, background 0.15s",
                  }}
                >
                  <Icon name="upload" size={26} stroke="var(--ink-2)" />
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 500,
                      marginTop: 12,
                    }}
                  >
                    drop video here{" "}
                    <span className="rl-serif" style={{ color: "var(--ink-3)" }}>
                      or browse
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: "var(--ink-3)", marginTop: 6 }}>
                    mp4 · mov · webm · m4a · mp3 · png · jpg
                  </div>
                  <input
                    ref={inputRef}
                    type="file"
                    multiple
                    accept="video/*,audio/*,image/*"
                    onChange={(e) => {
                      if (e.target.files)
                        ingestFiles(Array.from(e.target.files));
                    }}
                    style={{ display: "none" }}
                  />
                </div>
              </AiBorder>

              {files.length > 0 && (
                <div
                  style={{
                    marginTop: 20,
                    display: "flex",
                    flexDirection: "column",
                    gap: 8,
                  }}
                >
                  {files.map((f) => (
                    <div
                      key={f.id}
                      className="rl-card"
                      style={{
                        padding: 12,
                        display: "flex",
                        alignItems: "center",
                        gap: 12,
                      }}
                    >
                      <Icon
                        name={
                          f.file.type.startsWith("video/")
                            ? "film"
                            : f.file.type.startsWith("audio/")
                              ? "music"
                              : "image"
                        }
                        size={16}
                        stroke="var(--ink-2)"
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 500,
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {f.file.name}
                        </div>
                        <div
                          style={{
                            fontSize: 11,
                            color: "var(--ink-3)",
                            marginTop: 4,
                            display: "flex",
                            gap: 6,
                          }}
                        >
                          <span>{bytes(f.file.size)}</span>
                          <span>·</span>
                          <span>
                            {f.stage === "uploading"
                              ? "uploading"
                              : f.stage === "transcribing"
                                ? "transcribing"
                                : f.stage === "done"
                                  ? "done"
                                  : "error"}
                          </span>
                        </div>
                        <Track
                          value={f.progress / 100}
                          ai={f.stage === "transcribing"}
                          style={{ marginTop: 8 }}
                        />
                      </div>
                      {f.stage === "done" ? (
                        <Icon
                          name="check"
                          size={14}
                          stroke="var(--success)"
                        />
                      ) : (
                        <span className="rl-spinner" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === "link" && (
            <div className="rl-card" style={{ padding: 22 }}>
              <div className="rl-eyebrow">paste any link</div>
              <div style={{ marginTop: 8, color: "var(--ink-3)", fontSize: 12 }}>
                youtube, drive, dropbox, vimeo, direct .mp4 — we'll fetch it
                and transcribe.
              </div>
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  marginTop: 14,
                  alignItems: "center",
                }}
              >
                <input
                  placeholder="https://youtu.be/…"
                  value={link}
                  onChange={(e) => setLink(e.target.value)}
                  disabled={linkBusy}
                  style={{
                    flex: 1,
                    height: 44,
                    padding: "0 14px",
                    background: "var(--raised-2)",
                    border: "1px solid var(--hairline)",
                    borderRadius: 10,
                    color: "var(--ink)",
                    fontSize: 14,
                    outline: "none",
                  }}
                />
                <Button
                  variant="ai"
                  size="lg"
                  onClick={importLink}
                  loading={linkBusy}
                  disabled={!link.trim() || linkBusy}
                >
                  fetch & transcribe
                </Button>
              </div>
              {linkBusy && (
                <Track
                  value={linkProgress / 100}
                  ai
                  style={{ marginTop: 14 }}
                />
              )}
            </div>
          )}

          {tab === "prompt" && (
            <AiCard padding={22} glow>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <AISpark size={14} />
                <span className="rl-eyebrow" style={{ color: "var(--ink)" }}>
                  ai · text-to-reel
                </span>
                <Chip variant="warn" style={{ marginLeft: "auto" }}>
                  beta · 50 credits
                </Chip>
              </div>
              <textarea
                placeholder='describe the reel. e.g. "a 30s teaser about my bakery — warm tone, quick cuts, ends with a CTA"'
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                style={{
                  marginTop: 14,
                  width: "100%",
                  padding: 14,
                  background: "var(--raised-2)",
                  border: "1px solid var(--hairline)",
                  borderRadius: 10,
                  color: "var(--ink)",
                  fontSize: 14,
                  resize: "none",
                  outline: "none",
                  fontFamily: "inherit",
                }}
              />
              <div
                style={{
                  marginTop: 12,
                  display: "flex",
                  justifyContent: "flex-end",
                }}
              >
                <Button variant="ai" icon="spark" onClick={generateFromPrompt}>
                  scaffold reel
                </Button>
              </div>
            </AiCard>
          )}
        </div>
      </main>
    </div>
  );
}
