/* Settings — tabbed: profile, workspace, integrations, notifications, danger. */

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  Chip,
  Icon,
  NavItem,
  SectionHeader,
  TextInput,
} from "../lib/ui";
import { useAuth } from "../lib/store/auth";
import { useProjects } from "../lib/store/projects";
import { toast } from "../lib/toast";

type Tab =
  | "profile"
  | "workspace"
  | "integrations"
  | "notifications"
  | "shortcuts"
  | "danger";

const TABS: { id: Tab; label: string; icon: Parameters<typeof Icon>[0]["name"] }[] = [
  { id: "profile", label: "profile", icon: "user" },
  { id: "workspace", label: "workspace", icon: "globe" },
  { id: "integrations", label: "integrations", icon: "link" },
  { id: "notifications", label: "notifications", icon: "alert" },
  { id: "shortcuts", label: "keyboard", icon: "settings" },
  { id: "danger", label: "danger zone", icon: "trash" },
];

export function Settings() {
  const [tab, setTab] = useState<Tab>("profile");
  const navigate = useNavigate();

  return (
    <div>
      <SectionHeader
        eyebrow="account"
        title="settings"
        right={
          <Button
            variant="ai"
            icon="credit"
            onClick={() => navigate("/settings/billing")}
          >
            billing & plan
          </Button>
        }
      />

      <div style={{ display: "grid", gridTemplateColumns: "220px 1fr", gap: 28 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          {TABS.map((t) => (
            <NavItem
              key={t.id}
              icon={t.icon}
              label={t.label}
              active={tab === t.id}
              onClick={() => setTab(t.id)}
            />
          ))}
        </div>
        <div>
          {tab === "profile" && <ProfileTab />}
          {tab === "workspace" && <WorkspaceTab />}
          {tab === "integrations" && <IntegrationsTab />}
          {tab === "notifications" && <NotificationsTab />}
          {tab === "shortcuts" && <ShortcutsTab />}
          {tab === "danger" && <DangerTab />}
        </div>
      </div>
    </div>
  );
}

function ProfileTab() {
  const user = useAuth((s) => s.user);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  if (!user) return null;
  return (
    <Card padding={24}>
      <div className="rl-eyebrow">profile</div>
      <div
        style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 14 }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: 99,
            background: "linear-gradient(135deg,#d6b384,#8b6135)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 22,
            color: "#fff",
            fontWeight: 600,
          }}
        >
          {user.name.slice(0, 1).toUpperCase()}
        </div>
        <Button>upload avatar</Button>
        <Button variant="ghost">remove</Button>
      </div>
      <div
        style={{
          marginTop: 20,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 12,
        }}
      >
        <div>
          <div className="rl-eyebrow">name</div>
          <TextInput
            block
            value={name}
            onChange={(e) => setName(e.target.value)}
            wrapperStyle={{ marginTop: 8 }}
          />
        </div>
        <div>
          <div className="rl-eyebrow">email</div>
          <TextInput
            block
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            wrapperStyle={{ marginTop: 8 }}
          />
        </div>
      </div>
      <div style={{ marginTop: 20, display: "flex", justifyContent: "flex-end" }}>
        <Button variant="ai" onClick={() => toast("profile saved", "success")}>
          save changes
        </Button>
      </div>
    </Card>
  );
}

function WorkspaceTab() {
  const user = useAuth((s) => s.user);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Card padding={24}>
        <div className="rl-eyebrow">workspace</div>
        <TextInput
          block
          defaultValue={user?.workspace || "personal"}
          wrapperStyle={{ marginTop: 8 }}
        />
        <div className="rl-eyebrow" style={{ marginTop: 18 }}>
          team
        </div>
        <div style={{ marginTop: 10, color: "var(--ink-3)", fontSize: 13 }}>
          you're the only member. invite teammates on{" "}
          <span className="rl-grad-link">studio plan</span>.
        </div>
        <Button style={{ marginTop: 12 }}>invite by email</Button>
      </Card>
    </div>
  );
}

const INTEGRATIONS = [
  { id: "tiktok", label: "tiktok", connected: false, icon: "phone" as const },
  { id: "instagram", label: "instagram", connected: true, icon: "image" as const },
  { id: "youtube", label: "youtube", connected: false, icon: "film" as const },
  { id: "drive", label: "google drive", connected: false, icon: "cloud" as const },
  { id: "dropbox", label: "dropbox", connected: false, icon: "cloud" as const },
];

function IntegrationsTab() {
  const [items, setItems] = useState(INTEGRATIONS);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {items.map((it, i) => (
        <Card
          key={it.id}
          padding={16}
          style={{ display: "flex", alignItems: "center", gap: 14 }}
        >
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 8,
              background: "var(--raised-2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "1px solid var(--hairline)",
            }}
          >
            <Icon name={it.icon} size={16} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 14, fontWeight: 500 }}>{it.label}</div>
            <div
              style={{
                fontSize: 11,
                color: "var(--ink-3)",
                marginTop: 2,
                fontFamily: "var(--font-mono)",
              }}
            >
              {it.connected ? "connected" : "not connected"}
            </div>
          </div>
          {it.connected ? (
            <Chip variant="live">connected</Chip>
          ) : null}
          <Button
            variant={it.connected ? "ghost" : "default"}
            onClick={() =>
              setItems((x) =>
                x.map((y, j) =>
                  j === i ? { ...y, connected: !y.connected } : y
                )
              )
            }
          >
            {it.connected ? "disconnect" : "connect"}
          </Button>
        </Card>
      ))}
    </div>
  );
}

function NotificationsTab() {
  const [prefs, setPrefs] = useState({
    rendering: true,
    weeklyDigest: true,
    productNews: false,
    teamActivity: true,
  });
  return (
    <Card padding={24}>
      <div className="rl-eyebrow">email notifications</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 14 }}>
        {Object.entries({
          rendering: "render complete",
          weeklyDigest: "weekly digest of your reels",
          productNews: "product news",
          teamActivity: "team activity",
        }).map(([k, label]) => (
          <div
            key={k}
            onClick={() =>
              setPrefs((p) => ({ ...p, [k]: !p[k as keyof typeof p] }))
            }
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "10px 12px",
              borderRadius: 8,
              cursor: "pointer",
              background: "var(--raised-2)",
            }}
          >
            <span style={{ fontSize: 13 }}>{label}</span>
            <div
              style={{
                width: 36,
                height: 20,
                borderRadius: 99,
                background: prefs[k as keyof typeof prefs]
                  ? "var(--accent)"
                  : "var(--raised-3)",
                position: "relative",
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 2,
                  left: prefs[k as keyof typeof prefs] ? 18 : 2,
                  width: 14,
                  height: 14,
                  borderRadius: 99,
                  background: "#fff",
                  transition: "left 0.15s",
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

const SHORTCUTS = [
  ["space", "play / pause"],
  ["⌘ K", "command palette"],
  ["⌘ J", "ai agent"],
  ["⌘ Z", "undo"],
  ["⌘ ⇧ Z", "redo"],
  ["⌘ S", "save"],
  ["S", "split at playhead"],
  ["⌫", "delete selection"],
  ["[", "set in point"],
  ["]", "set out point"],
];

function ShortcutsTab() {
  return (
    <Card padding={24}>
      <div className="rl-eyebrow">keyboard shortcuts</div>
      <div
        style={{
          marginTop: 14,
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 8,
        }}
      >
        {SHORTCUTS.map(([k, v]) => (
          <div
            key={k}
            style={{
              padding: "10px 14px",
              background: "var(--raised-2)",
              borderRadius: 8,
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <span style={{ fontSize: 13 }}>{v}</span>
            <span className="rl-kbd">{k}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function DangerTab() {
  const signOut = useAuth((s) => s.signOut);
  const reset = useProjects((s) => s.resetSeed);
  const navigate = useNavigate();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      <Card padding={20}>
        <div className="rl-eyebrow" style={{ color: "var(--warn)" }}>
          reset library
        </div>
        <div style={{ marginTop: 6, color: "var(--ink-3)", fontSize: 13 }}>
          rebuild the demo project library. local-only; no data leaves your machine.
        </div>
        <Button
          icon="archive"
          style={{ marginTop: 12 }}
          onClick={() => {
            reset();
            toast("library reset to demo projects", "info");
          }}
        >
          reset demo data
        </Button>
      </Card>
      <Card
        padding={20}
        style={{
          borderColor: "rgba(239,68,68,0.3)",
          boxShadow: "0 0 24px rgba(239,68,68,0.08)",
        }}
      >
        <div className="rl-eyebrow" style={{ color: "#fca5a5" }}>
          delete account
        </div>
        <div style={{ marginTop: 6, color: "var(--ink-3)", fontSize: 13 }}>
          this removes everything. there is no undo.
        </div>
        <Button
          variant="danger"
          icon="logout"
          style={{ marginTop: 12 }}
          onClick={() => {
            if (confirm("really delete account?")) {
              signOut();
              navigate("/");
            }
          }}
        >
          delete account
        </Button>
      </Card>
    </div>
  );
}
