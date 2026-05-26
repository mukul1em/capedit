/* 3-step onboarding: use case → caption style → connect socials. */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AISpark,
  Button,
  Card,
  Chip,
  Icon,
  Logo,
  Still,
  Track,
} from "../lib/ui";
import { useAuth } from "../lib/store/auth";
import { DEFAULT_CAPTION_STYLES } from "../lib/seed";
import { toast } from "../lib/toast";

const USE_CASES = [
  { id: "creator", label: "creator", icon: "spark-line", body: "tiktok / reels / shorts" },
  { id: "podcaster", label: "podcaster", icon: "mic", body: "clip long episodes for promotion" },
  { id: "agency", label: "agency", icon: "layer", body: "edit for multiple clients" },
  { id: "marketer", label: "marketer", icon: "bolt", body: "product demos and ads" },
] as const;

const SOCIALS = [
  { id: "tiktok", label: "tiktok", icon: "phone" as const },
  { id: "instagram", label: "instagram", icon: "image" as const },
  { id: "youtube", label: "youtube", icon: "film" as const },
  { id: "x", label: "x / twitter", icon: "share" as const },
] as const;

export function Onboarding() {
  const navigate = useNavigate();
  const setOnboarded = useAuth((s) => s.setOnboarded);

  const [step, setStep] = useState(0);
  const [useCase, setUseCase] = useState<string | null>(null);
  const [style, setStyle] = useState<string | null>("cs_pop");
  const [connected, setConnected] = useState<string[]>([]);

  const finish = () => {
    setOnboarded(true);
    toast("welcome to reel · let's make something", "ai");
    navigate("/home");
  };

  return (
    <div
      className="rl-canvas"
      style={{
        flex: 1,
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        padding: 40,
      }}
    >
      <header
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Logo size={22} />
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span className="rl-eyebrow">step {step + 1} / 3</span>
          <Track value={(step + 1) / 3} ai style={{ width: 160 }} />
        </div>
        <Button variant="ghost" onClick={finish}>
          skip
        </Button>
      </header>

      <main
        style={{
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingTop: 40,
        }}
      >
        <div style={{ width: "100%", maxWidth: 920 }}>
          {step === 0 && (
            <div>
              <div className="rl-eyebrow" style={{ textAlign: "center" }}>
                step 1
              </div>
              <h1
                className="rl-h1"
                style={{
                  fontSize: 56,
                  textAlign: "center",
                  marginTop: 12,
                  lineHeight: 1,
                }}
              >
                what brings you in?
              </h1>
              <div
                style={{
                  marginTop: 8,
                  textAlign: "center",
                  color: "var(--ink-3)",
                }}
              >
                we'll tune the workspace to your use case.
              </div>
              <div
                style={{
                  marginTop: 40,
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: 14,
                }}
              >
                {USE_CASES.map((u) => (
                  <Card
                    key={u.id}
                    padding={20}
                    onClick={() => setUseCase(u.id)}
                    style={{
                      cursor: "pointer",
                      borderColor:
                        useCase === u.id
                          ? "rgba(255,107,61,0.5)"
                          : undefined,
                      boxShadow:
                        useCase === u.id
                          ? "var(--ai-glow-sm)"
                          : undefined,
                    }}
                  >
                    <Icon name={u.icon} size={22} stroke="var(--ink)" />
                    <div
                      style={{ fontSize: 16, fontWeight: 500, marginTop: 12 }}
                    >
                      {u.label}
                    </div>
                    <div
                      style={{
                        fontSize: 12,
                        color: "var(--ink-3)",
                        marginTop: 4,
                      }}
                    >
                      {u.body}
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {step === 1 && (
            <div>
              <div className="rl-eyebrow" style={{ textAlign: "center" }}>
                step 2
              </div>
              <h1
                className="rl-h1"
                style={{
                  fontSize: 56,
                  textAlign: "center",
                  marginTop: 12,
                }}
              >
                pick a caption look.
              </h1>
              <div
                style={{
                  marginTop: 8,
                  textAlign: "center",
                  color: "var(--ink-3)",
                }}
              >
                you can swap or customize anytime — these are starting points.
              </div>
              <div
                style={{
                  marginTop: 40,
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: 14,
                }}
              >
                {DEFAULT_CAPTION_STYLES.map((s, i) => (
                  <div
                    key={s.id}
                    onClick={() => setStyle(s.id)}
                    style={{
                      borderRadius: 12,
                      boxShadow:
                        style === s.id
                          ? "0 0 0 2px var(--accent), var(--ai-glow-sm)"
                          : "0 0 0 1px var(--hairline)",
                      cursor: "pointer",
                      overflow: "hidden",
                    }}
                  >
                    <Still
                      variant={
                        ["rl-still--cream", "rl-still--cool", "rl-still--violet", "rl-still--sage"][
                          i % 4
                        ] as Parameters<typeof Still>[0]["variant"]
                      }
                      tc={null}
                      style={{ aspectRatio: "9/16" }}
                      caption={
                        <span
                          style={{
                            fontFamily: s.font,
                            fontWeight: s.weight,
                            fontSize: s.fontSize * 0.42,
                            textTransform: s.uppercase
                              ? "uppercase"
                              : "none",
                            color: s.color,
                            background:
                              s.background === "solid"
                                ? "#fff"
                                : "transparent",
                            padding:
                              s.background === "solid" ? "4px 10px" : 0,
                            borderRadius: 6,
                            display: "inline-block",
                          }}
                        >
                          {s.name}
                        </span>
                      }
                    />
                    <div
                      style={{
                        padding: 10,
                        background: "var(--raised)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <span style={{ fontSize: 13 }}>{s.name}</span>
                      {style === s.id && (
                        <Icon
                          name="check"
                          size={12}
                          stroke="var(--accent)"
                        />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div>
              <div className="rl-eyebrow" style={{ textAlign: "center" }}>
                step 3
              </div>
              <h1
                className="rl-h1"
                style={{ fontSize: 56, textAlign: "center", marginTop: 12 }}
              >
                connect where you post.
              </h1>
              <div
                style={{
                  marginTop: 8,
                  textAlign: "center",
                  color: "var(--ink-3)",
                }}
              >
                we'll one-tap export to the right sizes. (optional)
              </div>
              <div
                style={{
                  marginTop: 40,
                  display: "grid",
                  gridTemplateColumns: "repeat(4, 1fr)",
                  gap: 14,
                }}
              >
                {SOCIALS.map((sc) => {
                  const on = connected.includes(sc.id);
                  return (
                    <Card
                      key={sc.id}
                      padding={20}
                      style={{
                        cursor: "pointer",
                        borderColor: on
                          ? "rgba(74,222,128,0.4)"
                          : undefined,
                      }}
                      onClick={() =>
                        setConnected((c) =>
                          c.includes(sc.id)
                            ? c.filter((x) => x !== sc.id)
                            : [...c, sc.id]
                        )
                      }
                    >
                      <Icon name={sc.icon} size={22} />
                      <div
                        style={{
                          fontSize: 16,
                          fontWeight: 500,
                          marginTop: 12,
                        }}
                      >
                        {sc.label}
                      </div>
                      <div
                        style={{
                          marginTop: 12,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <Chip variant={on ? "live" : "default"}>
                          {on ? "connected" : "not connected"}
                        </Chip>
                        <Icon
                          name={on ? "check" : "plus"}
                          size={14}
                          stroke={on ? "var(--success)" : "var(--ink-3)"}
                        />
                      </div>
                    </Card>
                  );
                })}
              </div>
              <div
                style={{
                  marginTop: 24,
                  display: "flex",
                  justifyContent: "center",
                  gap: 8,
                }}
              >
                <AISpark size={12} />
                <span style={{ color: "var(--ink-3)", fontSize: 12 }}>
                  you can connect more later in settings.
                </span>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          paddingTop: 24,
        }}
      >
        <Button
          variant="ghost"
          icon="chev-l"
          disabled={step === 0}
          onClick={() => setStep((s) => Math.max(0, s - 1))}
        >
          back
        </Button>
        {step < 2 ? (
          <Button
            variant="ai"
            iconRight="chev-r"
            onClick={() => setStep((s) => s + 1)}
            disabled={(step === 0 && !useCase) || (step === 1 && !style)}
          >
            continue
          </Button>
        ) : (
          <Button variant="ai" iconRight="spark" onClick={finish}>
            enter studio
          </Button>
        )}
      </footer>
    </div>
  );
}
