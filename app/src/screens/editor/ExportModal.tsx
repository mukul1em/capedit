/* Export modal — preset cards per platform + advanced settings,
 * submits a mock render job and shows live progress. */

import { useEffect, useState } from "react";
import {
  AISpark,
  AiCard,
  Button,
  Card,
  Chip,
  DataBadge,
  Icon,
  IconButton,
  Modal,
  Track,
} from "../../lib/ui";
import { useEditor } from "../../lib/store/editor";
import {
  EXPORT_PRESETS,
  cancelRender,
  submitRender,
  subscribe,
  type RenderJob,
} from "../../lib/services/render";
import { useProjects } from "../../lib/store/projects";
import { useAuth } from "../../lib/store/auth";
import { toast } from "../../lib/toast";

export function ExportModal() {
  const open = useEditor((s) => s.exportOpen);
  const setOpen = useEditor((s) => s.setExportOpen);
  const doc = useEditor((s) => s.doc);
  const setStatus = useProjects((s) => s.setStatus);
  const consume = useAuth((s) => s.consumeCredits);

  const [preset, setPreset] = useState<string>(EXPORT_PRESETS[0].id);
  const [watermark, setWatermark] = useState(false);
  const [job, setJob] = useState<RenderJob | null>(null);

  useEffect(() => {
    if (open) {
      setJob(null);
    }
  }, [open]);

  useEffect(() => {
    if (!job) return;
    const unsub = subscribe(job.id, (j) => setJob(j));
    return unsub;
  }, [job?.id]);

  useEffect(() => {
    if (!doc || !job) return;
    if (job.status === "done") setStatus(doc.id, "ready");
    if (job.status === "cancelled" || job.status === "error")
      setStatus(doc.id, "draft");
  }, [job?.status, doc, setStatus]);

  if (!open || !doc) return null;

  const p = EXPORT_PRESETS.find((x) => x.id === preset) || EXPORT_PRESETS[0];
  const creditCost = Math.max(
    8,
    Math.round((doc.duration * p.res.h) / 240)
  );

  const start = () => {
    const newJob = submitRender({
      projectId: doc.id,
      preset: p.label,
      format: p.format,
      resolution: p.res,
      fps: p.fps,
      durationSec: doc.duration,
      doc,
    });
    setJob(newJob);
    setStatus(doc.id, "rendering");
    consume(creditCost);
    toast(
      <>
        rendering to <span className="rl-grad-text">{p.label}</span> ·{" "}
        {creditCost} credits
      </>,
      "ai"
    );
  };

  return (
    <Modal open={open} onClose={() => setOpen(false)} width={920}>
      <header
        style={{
          padding: "14px 18px",
          borderBottom: "1px solid var(--hairline)",
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <Icon name="download" size={14} />
        <div className="rl-h2" style={{ fontSize: 18 }}>
          export
        </div>
        <Chip variant="ai" style={{ marginLeft: 8 }}>
          {doc.name}
        </Chip>
        <div style={{ flex: 1 }} />
        <IconButton icon="x" onClick={() => setOpen(false)} />
      </header>

      {!job && (
        <div style={{ padding: 24 }}>
          <div className="rl-eyebrow">platform preset</div>
          <div
            style={{
              marginTop: 12,
              display: "grid",
              gridTemplateColumns: "repeat(5, 1fr)",
              gap: 10,
            }}
          >
            {EXPORT_PRESETS.map((pr) => (
              <Card
                key={pr.id}
                padding={14}
                onClick={() => setPreset(pr.id)}
                style={{
                  cursor: "pointer",
                  borderColor:
                    preset === pr.id ? "rgba(255,107,61,0.5)" : undefined,
                  boxShadow:
                    preset === pr.id ? "var(--ai-glow-sm)" : undefined,
                }}
              >
                <Icon name={pr.icon} size={18} stroke="var(--ink)" />
                <div style={{ fontSize: 13, fontWeight: 500, marginTop: 10 }}>
                  {pr.label}
                </div>
                <div
                  className="rl-mono"
                  style={{
                    textTransform: "none",
                    fontSize: 10,
                    marginTop: 4,
                  }}
                >
                  {pr.aspect} · {pr.res.h}p · {pr.fps}fps
                </div>
                <div
                  style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 2 }}
                >
                  {pr.note}
                </div>
              </Card>
            ))}
          </div>

          <div
            style={{
              marginTop: 24,
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 16,
            }}
          >
            <Card padding={16}>
              <div className="rl-eyebrow">summary</div>
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <DataBadge value={`${p.res.h}p`} label="quality" />
                <DataBadge value={`${p.fps}fps`} label="frame rate" />
                <DataBadge value={p.format} label="format" />
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginTop: 14,
                  padding: 10,
                  borderRadius: 8,
                  background: "var(--raised-2)",
                  cursor: "pointer",
                }}
                onClick={() => setWatermark((v) => !v)}
              >
                <span style={{ fontSize: 13, color: "var(--ink-2)" }}>
                  include watermark
                </span>
                <div
                  style={{
                    width: 36,
                    height: 20,
                    borderRadius: 99,
                    background: watermark
                      ? "var(--accent)"
                      : "var(--raised-3)",
                    position: "relative",
                  }}
                >
                  <div
                    style={{
                      position: "absolute",
                      top: 2,
                      left: watermark ? 18 : 2,
                      width: 14,
                      height: 14,
                      borderRadius: 99,
                      background: "#fff",
                      transition: "left 0.15s",
                    }}
                  />
                </div>
              </div>
            </Card>

            <AiCard glow padding={16}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <AISpark size={14} />
                <span
                  className="rl-eyebrow"
                  style={{ color: "var(--ink)" }}
                >
                  estimated cost
                </span>
              </div>
              <div className="rl-h2" style={{ fontSize: 28, marginTop: 8 }}>
                {creditCost}{" "}
                <span
                  className="rl-serif"
                  style={{ color: "var(--ink-3)", fontSize: 18 }}
                >
                  credits
                </span>
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: "var(--ink-3)",
                  marginTop: 6,
                }}
              >
                ~{Math.round(doc.duration * 1.5)}s render time on shared queue
              </div>
            </AiCard>
          </div>

          <div
            style={{
              marginTop: 20,
              display: "flex",
              justifyContent: "flex-end",
              gap: 8,
            }}
          >
            <Button variant="ghost" onClick={() => setOpen(false)}>
              cancel
            </Button>
            <Button variant="ai" icon="bolt" onClick={start}>
              render to {p.label}
            </Button>
          </div>
        </div>
      )}

      {job && <RenderProgress job={job} onClose={() => setOpen(false)} />}
    </Modal>
  );
}

function RenderProgress({
  job,
  onClose,
}: {
  job: RenderJob;
  onClose: () => void;
}) {
  const done = job.status === "done";
  const errored = job.status === "error";
  const cancelled = job.status === "cancelled";
  const running = job.status === "running";

  const download = () => {
    if (!job.url) return;
    const a = document.createElement("a");
    a.href = job.url;
    a.download = job.filename || "reel.mp4";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const statusColor = errored || cancelled
    ? "var(--danger, #ef4444)"
    : done
      ? "var(--success)"
      : "var(--ai-grad)";

  const title = errored
    ? "render failed"
    : cancelled
      ? "render cancelled"
      : done
        ? "render complete"
        : "rendering…";

  return (
    <div style={{ padding: 32, textAlign: "center" }}>
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: 16,
          background: statusColor,
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: "var(--ai-glow-md)",
        }}
      >
        {errored || cancelled ? (
          <Icon name="x" size={28} stroke="#0a0b0e" />
        ) : done ? (
          <Icon name="check" size={28} stroke="#0a0b0e" />
        ) : (
          <AISpark size={28} />
        )}
      </div>
      <div className="rl-h2" style={{ fontSize: 22, marginTop: 16 }}>
        {title}
      </div>
      <div
        style={{
          marginTop: 4,
          color: "var(--ink-3)",
          fontSize: 12,
          fontFamily: "var(--font-mono)",
        }}
      >
        {job.preset} · {job.resolution.h}p · {job.format}
        {job.stage && running ? ` · ${job.stage}` : ""}
      </div>
      <Track
        value={job.progress}
        ai
        handle
        style={{ marginTop: 24, maxWidth: 360, margin: "24px auto 0" }}
      />
      <div
        style={{
          marginTop: 8,
          fontSize: 12,
          color: "var(--ink-3)",
          fontFamily: "var(--font-mono)",
        }}
      >
        {Math.round(job.progress * 100)}%
      </div>

      {job.log && running && (
        <div
          style={{
            marginTop: 14,
            maxWidth: 480,
            margin: "14px auto 0",
            padding: "6px 10px",
            background: "var(--raised-2)",
            borderRadius: 8,
            color: "var(--ink-3)",
            fontFamily: "var(--font-mono)",
            fontSize: 10,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {job.log}
        </div>
      )}

      {(errored || cancelled) && (
        <div
          style={{
            marginTop: 14,
            maxWidth: 480,
            margin: "14px auto 0",
            padding: 12,
            background: "var(--raised-2)",
            borderRadius: 8,
            color: "var(--ink-2)",
            fontSize: 12,
          }}
        >
          {job.error || "something went wrong"}
        </div>
      )}

      <div
        style={{
          marginTop: 24,
          display: "flex",
          justifyContent: "center",
          gap: 8,
        }}
      >
        {running && (
          <Button variant="ghost" icon="x" onClick={() => cancelRender(job.id)}>
            cancel render
          </Button>
        )}
        {done && (
          <>
            <Button icon="download" onClick={download}>
              download
            </Button>
            <Button
              variant="ai"
              icon="share"
              onClick={() => {
                if (job.shareId) {
                  navigator.clipboard?.writeText(
                    `${location.origin}/share/${job.shareId}`
                  );
                  toast("share link copied", "success");
                }
              }}
            >
              copy share link
            </Button>
            <Button variant="ghost" onClick={onClose}>
              done
            </Button>
          </>
        )}
        {(errored || cancelled) && (
          <Button variant="ghost" onClick={onClose}>
            close
          </Button>
        )}
      </div>
    </div>
  );
}
