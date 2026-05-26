/* Projects library — grid/list, filters, status chips, kebab menu. */

import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useShallow } from "zustand/react/shallow";
import {
  Button,
  Card,
  Chip,
  EmptyState,
  Icon,
  IconButton,
  SectionHeader,
  Still,
  TextInput,
} from "../lib/ui";
import { useProjects } from "../lib/store/projects";
import type { ProjectDoc } from "../lib/types";
import { fmtDuration, fmtRelative } from "../lib/util";
import { toast } from "../lib/toast";

type Status = "all" | "draft" | "rendering" | "ready" | "published";
type View = "grid" | "list";
type Sort = "updated" | "created" | "name";

export function Projects() {
  const navigate = useNavigate();
  const params = useParams<{ folder?: string }>();
  const folderFilter = params.folder ? decodeURIComponent(params.folder) : null;
  const projects = useProjects(useShallow((s) => s.list()));

  const [status, setStatus] = useState<Status>("all");
  const [view, setView] = useState<View>("grid");
  const [sort, setSort] = useState<Sort>("updated");
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    let arr = projects;
    if (folderFilter) arr = arr.filter((p) => p.folder === folderFilter);
    if (status !== "all") arr = arr.filter((p) => p.status === status);
    if (q.trim()) {
      const s = q.toLowerCase();
      arr = arr.filter(
        (p) =>
          p.name.toLowerCase().includes(s) ||
          (p.folder || "").toLowerCase().includes(s)
      );
    }
    const sorted = [...arr];
    if (sort === "updated") sorted.sort((a, b) => b.updatedAt - a.updatedAt);
    if (sort === "created") sorted.sort((a, b) => b.createdAt - a.createdAt);
    if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name));
    return sorted;
  }, [projects, folderFilter, status, q, sort]);

  if (projects.length === 0) {
    return (
      <EmptyState
        title="no projects yet"
        body="upload a clip or generate a reel from a prompt to get started."
        action={
          <Button variant="ai" icon="plus" onClick={() => navigate("/new")}>
            new project
          </Button>
        }
      />
    );
  }

  return (
    <div>
      <SectionHeader
        eyebrow={folderFilter ? "folder" : "library"}
        title={folderFilter || "projects"}
        kicker={`${filtered.length} of ${projects.length}`}
        right={
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <TextInput
              icon="mag"
              placeholder="search…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              wrapperStyle={{ width: 220 }}
            />
            <Button variant="ai" icon="plus" onClick={() => navigate("/new")}>
              new
            </Button>
          </div>
        }
      />

      <div
        style={{
          display: "flex",
          gap: 8,
          alignItems: "center",
          marginBottom: 18,
          flexWrap: "wrap",
        }}
      >
        {STATUSES.map((s) => (
          <Chip
            key={s.id}
            active={status === s.id}
            onClick={() => setStatus(s.id)}
          >
            {s.label}
          </Chip>
        ))}
        <div style={{ flex: 1 }} />
        <Chip>
          <Icon name="sort" size={11} />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            style={{
              background: "transparent",
              border: "none",
              color: "var(--ink-2)",
              fontSize: 11.5,
              outline: "none",
              cursor: "pointer",
            }}
          >
            <option value="updated">updated</option>
            <option value="created">created</option>
            <option value="name">name</option>
          </select>
        </Chip>
        <Chip
          active={view === "grid"}
          onClick={() => setView("grid")}
          icon="grid"
        >
          grid
        </Chip>
        <Chip
          active={view === "list"}
          onClick={() => setView("list")}
          icon="list"
        >
          list
        </Chip>
      </div>

      {view === "grid" ? <GridView items={filtered} /> : <ListView items={filtered} />}
    </div>
  );
}

const STATUSES: { id: Status; label: string }[] = [
  { id: "all", label: "all" },
  { id: "draft", label: "drafts" },
  { id: "rendering", label: "rendering" },
  { id: "ready", label: "ready" },
  { id: "published", label: "published" },
];

function GridView({ items }: { items: ProjectDoc[] }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
        gap: 14,
      }}
    >
      {items.map((p) => (
        <ProjectCard key={p.id} project={p} />
      ))}
    </div>
  );
}

function ListView({ items }: { items: ProjectDoc[] }) {
  const navigate = useNavigate();
  return (
    <Card padding={0} style={{ overflow: "hidden" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "60px 1fr 100px 120px 100px 80px 40px",
          gap: 12,
          padding: "12px 16px",
          borderBottom: "1px solid var(--hairline)",
          alignItems: "center",
        }}
      >
        <span />
        <span className="rl-eyebrow">name</span>
        <span className="rl-eyebrow">status</span>
        <span className="rl-eyebrow">folder</span>
        <span className="rl-eyebrow">updated</span>
        <span className="rl-eyebrow">duration</span>
        <span />
      </div>
      {items.map((p) => (
        <div
          key={p.id}
          style={{
            display: "grid",
            gridTemplateColumns: "60px 1fr 100px 120px 100px 80px 40px",
            gap: 12,
            padding: "10px 16px",
            borderBottom: "1px solid var(--hairline)",
            alignItems: "center",
            cursor: "pointer",
          }}
          onClick={() => navigate(`/edit/${p.id}`)}
        >
          <Still
            variant={p.thumbVariant}
            style={{ aspectRatio: "16/10", borderRadius: 6 }}
            tc={null}
            grain={false}
          />
          <div style={{ minWidth: 0 }}>
            <div
              style={{
                fontSize: 14,
                fontWeight: 500,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {p.name}
            </div>
            <div
              style={{ fontSize: 11, color: "var(--ink-3)", marginTop: 2 }}
            >
              {p.aspect} · {p.resolution.w}x{p.resolution.h}
            </div>
          </div>
          <StatusChip status={p.status} />
          <span style={{ fontSize: 12, color: "var(--ink-2)" }}>
            {p.folder || "—"}
          </span>
          <span
            style={{
              fontSize: 12,
              color: "var(--ink-3)",
              fontFamily: "var(--font-mono)",
            }}
          >
            {fmtRelative(p.updatedAt)}
          </span>
          <span
            style={{
              fontSize: 12,
              color: "var(--ink-3)",
              fontFamily: "var(--font-mono)",
            }}
          >
            {fmtDuration(p.duration)}
          </span>
          <KebabMenu id={p.id} name={p.name} />
        </div>
      ))}
    </Card>
  );
}

function ProjectCard({ project: p }: { project: ProjectDoc }) {
  const navigate = useNavigate();
  return (
    <Card
      padding={0}
      style={{ overflow: "hidden", cursor: "pointer", position: "relative" }}
    >
      <div onClick={() => navigate(`/edit/${p.id}`)}>
        <Still
          variant={p.thumbVariant}
          style={{ aspectRatio: "16/10", borderRadius: 0 }}
          tc={fmtDuration(p.duration)}
          badge={
            p.status === "published"
              ? "live"
              : p.status === "rendering"
                ? "rendering"
                : null
          }
        />
      </div>
      <div style={{ padding: 14 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            justifyContent: "space-between",
          }}
        >
          <span
            style={{
              fontSize: 14,
              fontWeight: 500,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              minWidth: 0,
              flex: 1,
            }}
            onClick={() => navigate(`/edit/${p.id}`)}
          >
            {p.name}
          </span>
          <KebabMenu id={p.id} name={p.name} />
        </div>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            marginTop: 8,
          }}
        >
          <StatusChip status={p.status} />
          {p.folder && (
            <Chip>
              <Icon name="folder" size={10} stroke="var(--ink-3)" />
              {p.folder}
            </Chip>
          )}
          <span style={{ flex: 1 }} />
          <span
            style={{
              fontSize: 11,
              color: "var(--ink-3)",
              fontFamily: "var(--font-mono)",
            }}
          >
            {fmtRelative(p.updatedAt)}
          </span>
        </div>
      </div>
    </Card>
  );
}

function StatusChip({ status }: { status: ProjectDoc["status"] }) {
  if (status === "rendering") return <Chip variant="live">rendering</Chip>;
  if (status === "ready") return <Chip>ready</Chip>;
  if (status === "published") return <Chip variant="ai">live</Chip>;
  return <Chip>draft</Chip>;
}

function KebabMenu({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const rename = useProjects((s) => s.rename);
  const remove = useProjects((s) => s.remove);
  const duplicate = useProjects((s) => s.duplicate);

  return (
    <div style={{ position: "relative" }}>
      <IconButton
        icon="kebab"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      />
      {open && (
        <>
          <div
            onClick={() => setOpen(false)}
            style={{ position: "fixed", inset: 0, zIndex: 20 }}
          />
          <div
            className="rl-glass rl-fadein"
            style={{
              position: "absolute",
              top: 32,
              right: 0,
              zIndex: 21,
              minWidth: 180,
              padding: 6,
              display: "flex",
              flexDirection: "column",
              gap: 1,
            }}
          >
            <MenuItem
              icon="film"
              label="open"
              onClick={() => {
                setOpen(false);
                navigate(`/edit/${id}`);
              }}
            />
            <MenuItem
              icon="text"
              label="rename"
              onClick={() => {
                setOpen(false);
                const v = prompt("new name", name);
                if (v) {
                  rename(id, v);
                  toast("renamed", "success");
                }
              }}
            />
            <MenuItem
              icon="copy"
              label="duplicate"
              onClick={() => {
                setOpen(false);
                const newId = duplicate(id);
                if (newId) toast("duplicated", "success");
              }}
            />
            <MenuItem
              icon="share"
              label="share link"
              onClick={() => {
                setOpen(false);
                navigator.clipboard?.writeText(
                  `${location.origin}/share/${id}`
                );
                toast("share link copied", "success");
              }}
            />
            <div className="rl-divider" style={{ margin: "4px 0" }} />
            <MenuItem
              icon="trash"
              label="delete"
              danger
              onClick={() => {
                setOpen(false);
                if (confirm(`delete "${name}"?`)) {
                  remove(id);
                  toast("project deleted", "info");
                }
              }}
            />
          </div>
        </>
      )}
    </div>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
  danger,
}: {
  icon: Parameters<typeof Icon>[0]["name"];
  label: string;
  onClick?: () => void;
  danger?: boolean;
}) {
  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        onClick?.();
      }}
      className="rl-nav"
      style={{
        fontSize: 13,
        padding: "8px 10px",
        color: danger ? "#fca5a5" : "var(--ink-2)",
      }}
    >
      <Icon name={icon} size={13} stroke={danger ? "#fca5a5" : "var(--ink-2)"} />
      <span>{label}</span>
    </div>
  );
}
