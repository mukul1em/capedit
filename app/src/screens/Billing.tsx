/* Billing — plan cards, usage meters, invoice history, payment method. */

import { useShallow } from "zustand/react/shallow";
import {
  AISpark,
  AiCard,
  Button,
  Card,
  Chip,
  DataBadge,
  Icon,
  SectionHeader,
  Track,
} from "../lib/ui";
import { useAuth } from "../lib/store/auth";
import { useProjects } from "../lib/store/projects";
import { toast } from "../lib/toast";

const PLANS = [
  {
    id: "free",
    name: "free",
    price: 0,
    byline: "for trying it out",
    features: ["5 reels / month", "720p export", "small watermark", "core captions"],
  },
  {
    id: "pro",
    name: "pro",
    price: 18,
    byline: "for creators shipping weekly",
    featured: true,
    features: [
      "unlimited reels",
      "1080p · no watermark",
      "ai agent · 1000 credits/mo",
      "all caption presets",
      "stock b-roll library",
    ],
  },
  {
    id: "studio",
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
  },
];

const INVOICES = [
  { id: "inv_24", date: "may 2026", amount: "$18.00", status: "paid" },
  { id: "inv_23", date: "apr 2026", amount: "$18.00", status: "paid" },
  { id: "inv_22", date: "mar 2026", amount: "$18.00", status: "paid" },
  { id: "inv_21", date: "feb 2026", amount: "$18.00", status: "paid" },
];

export function Billing() {
  const user = useAuth((s) => s.user);
  const projects = useProjects(useShallow((s) => s.list()));
  if (!user) return null;

  const renderedThisMonth = projects.filter(
    (p) => p.status === "published" || p.status === "ready"
  ).length;
  const totalDuration = projects.reduce((s, p) => s + p.duration, 0);

  return (
    <div>
      <SectionHeader
        eyebrow="account"
        title="billing & plan"
        right={<Chip variant="ai">{user.plan} · monthly</Chip>}
      />

      {/* usage */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 16,
          marginBottom: 20,
        }}
      >
        <Card padding={20}>
          <div className="rl-eyebrow">credits this period</div>
          <div className="rl-h2" style={{ fontSize: 32, marginTop: 6 }}>
            {user.credits.toLocaleString()}{" "}
            <span
              className="rl-serif"
              style={{ color: "var(--ink-3)", fontSize: 18 }}
            >
              / {user.creditsMax.toLocaleString()}
            </span>
          </div>
          <Track
            value={user.credits / user.creditsMax}
            ai
            handle
            style={{ marginTop: 14 }}
          />
          <div
            className="rl-mono"
            style={{ marginTop: 8, textTransform: "none" }}
          >
            resets in 12 days
          </div>
          <Button
            variant="ai"
            icon="bolt"
            style={{ marginTop: 14 }}
            onClick={() => toast("topped up · +500 credits", "ai")}
          >
            top up · 500 credits
          </Button>
        </Card>

        <AiCard glow padding={20}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <AISpark size={14} />
            <div className="rl-eyebrow" style={{ color: "var(--ink)" }}>
              this month
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 16 }}>
            <DataBadge value={renderedThisMonth} label="reels published" />
            <DataBadge
              value={`${Math.round(totalDuration / 60)}m`}
              label="output time"
              accent
            />
            <DataBadge value={projects.length} label="projects" />
          </div>
          <div
            style={{
              marginTop: 14,
              padding: 10,
              background: "var(--raised-2)",
              borderRadius: 8,
              fontSize: 12,
              color: "var(--ink-2)",
            }}
          >
            you're on track to use{" "}
            <span className="rl-grad-text" style={{ fontWeight: 500 }}>
              82%
            </span>{" "}
            of your monthly allotment.
          </div>
        </AiCard>
      </div>

      {/* plans */}
      <div className="rl-eyebrow">plan</div>
      <div
        style={{
          marginTop: 12,
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 12,
        }}
      >
        {PLANS.map((p) => {
          const current = user.plan === p.id;
          return (
            <Card
              key={p.id}
              padding={22}
              style={
                p.featured
                  ? {
                      borderColor: "rgba(255,107,61,0.4)",
                      boxShadow: "var(--ai-glow-sm)",
                    }
                  : undefined
              }
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div className="rl-eyebrow">{p.name}</div>
                {current && <Chip variant="live">current</Chip>}
                {p.featured && !current && <Chip variant="ai">popular</Chip>}
              </div>
              <div className="rl-h2" style={{ fontSize: 30, marginTop: 8 }}>
                ${p.price}
                <span
                  className="rl-serif"
                  style={{
                    color: "var(--ink-3)",
                    fontSize: 16,
                    marginLeft: 4,
                  }}
                >
                  /mo
                </span>
              </div>
              <div
                style={{
                  marginTop: 4,
                  color: "var(--ink-3)",
                  fontSize: 12,
                }}
              >
                {p.byline}
              </div>
              <div
                style={{
                  marginTop: 16,
                  display: "flex",
                  flexDirection: "column",
                  gap: 8,
                }}
              >
                {p.features.map((f) => (
                  <div key={f} style={{ display: "flex", gap: 8, fontSize: 12.5 }}>
                    <Icon name="check" size={12} stroke="var(--success)" />
                    <span style={{ color: "var(--ink-2)" }}>{f}</span>
                  </div>
                ))}
              </div>
              <Button
                block
                variant={current ? "ghost" : p.featured ? "ai" : "default"}
                style={{ marginTop: 18 }}
                onClick={() => {
                  if (!current) toast(`switched to ${p.name}`, "success");
                }}
                disabled={current}
              >
                {current ? "current plan" : "switch to " + p.name}
              </Button>
            </Card>
          );
        })}
      </div>

      {/* invoices + payment */}
      <div
        style={{
          marginTop: 24,
          display: "grid",
          gridTemplateColumns: "1.2fr 1fr",
          gap: 16,
        }}
      >
        <Card padding={0}>
          <div
            style={{
              padding: "14px 18px",
              display: "flex",
              alignItems: "center",
              gap: 10,
              borderBottom: "1px solid var(--hairline)",
            }}
          >
            <Icon name="archive" size={14} stroke="var(--ink-2)" />
            <div style={{ fontSize: 14, fontWeight: 500 }}>invoices</div>
          </div>
          <div>
            {INVOICES.map((inv) => (
              <div
                key={inv.id}
                style={{
                  padding: "12px 18px",
                  display: "grid",
                  gridTemplateColumns: "1fr 100px 80px 80px",
                  gap: 10,
                  alignItems: "center",
                  borderBottom: "1px solid var(--hairline)",
                  fontSize: 13,
                }}
              >
                <span>{inv.date}</span>
                <span
                  className="rl-num"
                  style={{
                    color: "var(--ink-2)",
                    fontSize: 12,
                  }}
                >
                  {inv.amount}
                </span>
                <Chip variant="live">{inv.status}</Chip>
                <Button size="sm" variant="ghost" icon="download">
                  pdf
                </Button>
              </div>
            ))}
          </div>
        </Card>

        <Card padding={20}>
          <div className="rl-eyebrow">payment method</div>
          <div
            style={{
              marginTop: 12,
              padding: 14,
              background: "var(--raised-2)",
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              gap: 12,
              border: "1px solid var(--hairline)",
            }}
          >
            <div
              style={{
                width: 40,
                height: 28,
                borderRadius: 4,
                background: "var(--ai-grad)",
              }}
            />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 500 }}>•••• 4242</div>
              <div
                className="rl-mono"
                style={{
                  textTransform: "none",
                  fontSize: 11,
                  marginTop: 2,
                  color: "var(--ink-3)",
                }}
              >
                exp 09 / 28
              </div>
            </div>
            <Button size="sm">update</Button>
          </div>
          <Button block style={{ marginTop: 12 }}>
            add backup card
          </Button>
        </Card>
      </div>
    </div>
  );
}
