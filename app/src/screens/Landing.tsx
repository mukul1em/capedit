/* Public landing — hero, feature strip, before/after, pricing, CTA. */

import { Link } from "react-router-dom";
import {
  AISpark,
  Button,
  Card,
  Chip,
  Icon,
  Logo,
  Still,
  STILL_VARIANTS,
} from "../lib/ui";
import { useAuth } from "../lib/store/auth";

export function Landing() {
  const user = useAuth((s) => s.user);
  return (
    <div className="rl-canvas" style={{ minHeight: "100vh" }}>
      {/* nav */}
      <nav
        style={{
          padding: "24px 40px",
          display: "flex",
          alignItems: "center",
          gap: 14,
          maxWidth: 1280,
          margin: "0 auto",
        }}
      >
        <Logo size={22} />
        <div style={{ flex: 1 }} />
        <Link to="#features" className="rl-link" style={{ fontSize: 13 }}>
          features
        </Link>
        <Link to="#pricing" className="rl-link" style={{ fontSize: 13 }}>
          pricing
        </Link>
        <Link to="#" className="rl-link" style={{ fontSize: 13 }}>
          changelog
        </Link>
        <Link to={user ? "/home" : "/auth"} style={{ marginLeft: 12 }}>
          <Button variant="ghost">{user ? "open studio" : "sign in"}</Button>
        </Link>
        <Link to={user ? "/home" : "/auth"}>
          <Button variant="ai">{user ? "open studio" : "start free"}</Button>
        </Link>
      </nav>

      {/* hero */}
      <section
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "60px 40px 80px",
          display: "grid",
          gridTemplateColumns: "1.1fr 1fr",
          gap: 56,
          alignItems: "center",
        }}
      >
        <div>
          <Chip variant="ai" icon="spark" style={{ marginBottom: 24 }}>
            v2 · the AI cutting room
          </Chip>
          <h1
            className="rl-h1"
            style={{
              fontSize: 84,
              margin: 0,
              lineHeight: 0.92,
              letterSpacing: "-0.045em",
            }}
          >
            turn any clip
            <br />
            into a <span className="rl-grad-text">reel</span>.
          </h1>
          <p
            style={{
              marginTop: 24,
              fontSize: 18,
              color: "var(--ink-2)",
              maxWidth: 520,
              lineHeight: 1.55,
            }}
          >
            captions, b-roll, hooks. a calm web editor for short-form.
            multi-track power without the wall of buttons.{" "}
            <span className="rl-serif" style={{ color: "var(--ink)" }}>
              ask in plain english.
            </span>
          </p>
          <div style={{ display: "flex", gap: 12, marginTop: 32 }}>
            <Link to={user ? "/home" : "/auth"}>
              <Button variant="ai" size="xl" iconRight="chev-r">
                start free — no card
              </Button>
            </Link>
            <Button size="xl" variant="ghost" icon="play">
              watch the 90s tour
            </Button>
          </div>
          <div
            style={{
              marginTop: 28,
              display: "flex",
              alignItems: "center",
              gap: 8,
              color: "var(--ink-3)",
              fontSize: 12,
            }}
          >
            <Icon name="check" size={12} stroke="var(--success)" />
            free tier · 5 reels/mo
            <span style={{ color: "var(--ink-4)", margin: "0 4px" }}>·</span>
            <Icon name="check" size={12} stroke="var(--success)" />
            no watermark on pro
          </div>
        </div>

        {/* preview card */}
        <div style={{ position: "relative" }}>
          <div
            style={{
              position: "absolute",
              inset: -40,
              background: "var(--ai-grad)",
              opacity: 0.2,
              filter: "blur(80px)",
              borderRadius: "50%",
            }}
          />
          <div
            style={{
              position: "relative",
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 18,
            }}
          >
            <Still
              variant="rl-still--cool"
              tc="0:08"
              caption={null}
              label="before"
              style={{ aspectRatio: "9/16", borderRadius: 14 }}
            />
            <Still
              variant="rl-still--cream"
              tc="0:08"
              caption={
                <>
                  and that's how you
                  <br /> make <span className="rl-grad-text">the perfect</span>{" "}
                  breakfast
                </>
              }
              badge="after"
              style={{
                aspectRatio: "9/16",
                borderRadius: 14,
                boxShadow:
                  "0 0 80px rgba(255,107,61,0.25), 0 0 0 1px var(--hairline)",
              }}
            />
          </div>
        </div>
      </section>

      {/* features strip */}
      <section
        id="features"
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "60px 40px",
        }}
      >
        <div className="rl-eyebrow">what you get</div>
        <h2
          className="rl-h2"
          style={{ fontSize: 44, marginTop: 8, maxWidth: 720 }}
        >
          everything you'd hire an editor for.{" "}
          <span className="rl-serif" style={{ color: "var(--ink-3)" }}>
            in minutes.
          </span>
        </h2>

        <div
          style={{
            marginTop: 40,
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 16,
          }}
        >
          {FEATURES.map((f, i) => (
            <Card key={f.title} padding={24}>
              <Still
                variant={STILL_VARIANTS[i % STILL_VARIANTS.length]}
                tc={null}
                style={{ aspectRatio: "16/10", marginBottom: 16 }}
                grain={false}
              />
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <AISpark size={12} />
                <span
                  className="rl-eyebrow"
                  style={{ color: "var(--ink)" }}
                >
                  {f.eyebrow}
                </span>
              </div>
              <div
                className="rl-h2"
                style={{ fontSize: 20, marginTop: 8 }}
              >
                {f.title}
              </div>
              <div
                style={{ marginTop: 6, color: "var(--ink-2)", fontSize: 13 }}
              >
                {f.body}
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* pricing */}
      <section
        id="pricing"
        style={{
          maxWidth: 1280,
          margin: "0 auto",
          padding: "60px 40px 100px",
        }}
      >
        <div className="rl-eyebrow">pricing</div>
        <h2 className="rl-h2" style={{ fontSize: 44, marginTop: 8 }}>
          pay for what you ship.
        </h2>
        <div
          style={{
            marginTop: 40,
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: 16,
          }}
        >
          {PLANS.map((p) => (
            <Card
              key={p.name}
              padding={28}
              style={
                p.featured
                  ? { boxShadow: "var(--ai-glow-sm)", borderColor: "rgba(255,107,61,0.4)" }
                  : undefined
              }
            >
              <div
                style={{ display: "flex", justifyContent: "space-between" }}
              >
                <div className="rl-eyebrow">{p.name}</div>
                {p.featured && <Chip variant="ai">popular</Chip>}
              </div>
              <div className="rl-h1" style={{ fontSize: 42, marginTop: 10 }}>
                ${p.price}
                <span
                  className="rl-serif"
                  style={{
                    color: "var(--ink-3)",
                    fontSize: 18,
                    marginLeft: 6,
                  }}
                >
                  /mo
                </span>
              </div>
              <div
                style={{
                  marginTop: 6,
                  color: "var(--ink-3)",
                  fontSize: 12,
                }}
              >
                {p.byline}
              </div>
              <div
                style={{
                  marginTop: 22,
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                {p.features.map((f) => (
                  <div
                    key={f}
                    style={{ display: "flex", gap: 8, fontSize: 13 }}
                  >
                    <Icon name="check" size={12} stroke="var(--success)" />
                    {f}
                  </div>
                ))}
              </div>
              <Link to="/auth" style={{ marginTop: 24, display: "block" }}>
                <Button block variant={p.featured ? "ai" : "default"}>
                  {p.cta}
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </section>

      <footer
        style={{
          padding: "32px 40px",
          maxWidth: 1280,
          margin: "0 auto",
          borderTop: "1px solid var(--hairline)",
          color: "var(--ink-3)",
          fontSize: 12,
          display: "flex",
          gap: 14,
          alignItems: "center",
        }}
      >
        <Logo size={16} />
        <span>© reel studio · made for creators</span>
        <span style={{ flex: 1 }} />
        <Link to="#" className="rl-link">
          privacy
        </Link>
        <Link to="#" className="rl-link">
          terms
        </Link>
        <Link to="#" className="rl-link">
          twitter
        </Link>
      </footer>
    </div>
  );
}

const FEATURES = [
  {
    eyebrow: "captions",
    title: "word-perfect captions, instantly.",
    body: "drag a clip in — get burnable, animated captions in your style. tweak fonts and emoji in seconds.",
  },
  {
    eyebrow: "ai agent",
    title: "ask reel.",
    body: "“remove silences and cut to the beat.” the agent runs the edits — every action is undoable.",
  },
  {
    eyebrow: "b-roll",
    title: "ai-picked b-roll, with taste.",
    body: "tell reel what's on screen — it fetches stock that matches your tone and inserts it at the right beat.",
  },
];

const PLANS = [
  {
    name: "free",
    price: 0,
    byline: "for trying it out",
    features: ["5 reels / month", "720p export", "small watermark", "core captions"],
    cta: "start free",
    featured: false,
  },
  {
    name: "pro",
    price: 18,
    byline: "for creators shipping weekly",
    features: [
      "unlimited reels",
      "1080p export · no watermark",
      "ai agent · 1000 cr/mo",
      "all caption presets",
      "stock b-roll library",
    ],
    cta: "go pro",
    featured: true,
  },
  {
    name: "studio",
    price: 49,
    byline: "for teams & agencies",
    features: [
      "everything in pro",
      "4k export",
      "team workspace · 5 seats",
      "brand kits",
      "priority renders",
    ],
    cta: "start trial",
    featured: false,
  },
];
