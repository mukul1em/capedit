/* Sign in / sign up — card-centered on canvas. */

import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AiBorder,
  Button,
  Icon,
  Logo,
  TextInput,
} from "../lib/ui";
import { useAuth } from "../lib/store/auth";
import { useProjects } from "../lib/store/projects";

export function Auth() {
  const navigate = useNavigate();
  const loc = useLocation();
  const signIn = useAuth((s) => s.signIn);
  const projects = useProjects((s) => s);
  const [mode, setMode] = useState<"sign-in" | "sign-up">("sign-in");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    await new Promise((r) => setTimeout(r, 350));
    signIn(email.trim(), name.trim() || undefined);
    if (projects.order.length === 0) projects.resetSeed();
    setLoading(false);
    const from = (loc.state as { from?: string } | null)?.from;
    navigate(from || "/onboarding");
  };

  const oauth = (provider: string) => {
    signIn(`${provider}.user@${provider}.example`, provider);
    if (projects.order.length === 0) projects.resetSeed();
    navigate("/onboarding");
  };

  return (
    <div
      className="rl-canvas"
      style={{
        flex: 1,
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div style={{ width: 420 }}>
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <Logo size={28} />
        </div>
        <AiBorder>
          <div style={{ padding: 32, background: "var(--raised)", borderRadius: 12 }}>
            <div className="rl-eyebrow">
              {mode === "sign-in" ? "welcome back" : "create account"}
            </div>
            <div className="rl-h2" style={{ fontSize: 26, marginTop: 6 }}>
              {mode === "sign-in"
                ? "sign in to reel"
                : "make your first reel"}
            </div>
            <form
              onSubmit={submit}
              style={{
                marginTop: 22,
                display: "flex",
                flexDirection: "column",
                gap: 10,
              }}
            >
              {mode === "sign-up" && (
                <TextInput
                  icon="user"
                  block
                  placeholder="your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              )}
              <TextInput
                icon="link"
                block
                type="email"
                placeholder="you@studio.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Button
                type="submit"
                variant="ink"
                block
                size="lg"
                loading={loading}
                iconRight="chev-r"
              >
                {mode === "sign-in" ? "sign in" : "create account"}
              </Button>
            </form>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                margin: "20px 0",
              }}
            >
              <div className="rl-divider" style={{ flex: 1 }} />
              <span className="rl-eyebrow">or</span>
              <div className="rl-divider" style={{ flex: 1 }} />
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <Button block onClick={() => oauth("google")}>
                <Icon name="globe" size={14} /> continue with google
              </Button>
              <Button block onClick={() => oauth("apple")}>
                <Icon name="mac" size={14} /> continue with apple
              </Button>
            </div>

            <div
              style={{
                marginTop: 24,
                fontSize: 12,
                color: "var(--ink-3)",
                textAlign: "center",
              }}
            >
              {mode === "sign-in" ? (
                <>
                  new here?{" "}
                  <span
                    className="rl-grad-link"
                    style={{ cursor: "pointer" }}
                    onClick={() => setMode("sign-up")}
                  >
                    create an account
                  </span>
                </>
              ) : (
                <>
                  already in?{" "}
                  <span
                    className="rl-grad-link"
                    style={{ cursor: "pointer" }}
                    onClick={() => setMode("sign-in")}
                  >
                    sign in
                  </span>
                </>
              )}
            </div>
          </div>
        </AiBorder>

        <div
          style={{
            marginTop: 24,
            textAlign: "center",
            fontSize: 11,
            color: "var(--ink-3)",
          }}
        >
          by signing in you agree to our{" "}
          <Link to="#" className="rl-link">
            terms
          </Link>{" "}
          and{" "}
          <Link to="#" className="rl-link">
            privacy policy
          </Link>
          .
        </div>
      </div>
    </div>
  );
}
