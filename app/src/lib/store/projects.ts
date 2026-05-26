/* Projects store — persists to localStorage. In production this would talk
 * to a backend; the interface is the same. */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { ProjectDoc } from "../types";
import { makeBlankProject, makeSeedProjects } from "../seed";
import { uid } from "../util";

interface State {
  projects: Record<string, ProjectDoc>;
  order: string[];
  hydrated: boolean;

  list: () => ProjectDoc[];
  get: (id: string) => ProjectDoc | undefined;
  upsert: (p: ProjectDoc) => void;
  rename: (id: string, name: string) => void;
  remove: (id: string) => void;
  duplicate: (id: string) => string | undefined;
  setStatus: (id: string, status: ProjectDoc["status"]) => void;
  createBlank: (name?: string) => ProjectDoc;
  resetSeed: () => void;
}

export const useProjects = create<State>()(
  persist(
    (set, get) => ({
      projects: {},
      order: [],
      hydrated: false,

      list: () => {
        const { projects, order } = get();
        return order
          .map((id) => projects[id])
          .filter(Boolean) as ProjectDoc[];
      },
      get: (id) => get().projects[id],
      upsert: (p) =>
        set((s) => {
          const known = !!s.projects[p.id];
          return {
            projects: { ...s.projects, [p.id]: { ...p, updatedAt: Date.now() } },
            order: known ? s.order : [p.id, ...s.order],
          };
        }),
      rename: (id, name) =>
        set((s) => {
          const p = s.projects[id];
          if (!p) return s;
          return {
            projects: {
              ...s.projects,
              [id]: { ...p, name, updatedAt: Date.now() },
            },
          };
        }),
      remove: (id) =>
        set((s) => {
          const { [id]: _, ...rest } = s.projects;
          return {
            projects: rest,
            order: s.order.filter((x) => x !== id),
          };
        }),
      duplicate: (id) => {
        const p = get().projects[id];
        if (!p) return undefined;
        const newId = uid("p");
        const copy: ProjectDoc = {
          ...p,
          id: newId,
          name: `${p.name} (copy)`,
          status: "draft",
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        set((s) => ({
          projects: { ...s.projects, [newId]: copy },
          order: [newId, ...s.order],
        }));
        return newId;
      },
      setStatus: (id, status) =>
        set((s) => {
          const p = s.projects[id];
          if (!p) return s;
          return {
            projects: {
              ...s.projects,
              [id]: { ...p, status, updatedAt: Date.now() },
            },
          };
        }),
      createBlank: (name = "untitled project") => {
        const blank = makeBlankProject(name);
        set((s) => ({
          projects: { ...s.projects, [blank.id]: blank },
          order: [blank.id, ...s.order],
        }));
        return blank;
      },
      resetSeed: () => {
        const seeds = makeSeedProjects();
        const projects: Record<string, ProjectDoc> = {};
        for (const p of seeds) projects[p.id] = p;
        set({ projects, order: seeds.map((p) => p.id) });
      },
    }),
    {
      name: "reel.projects.v1",
      onRehydrateStorage: () => (state) => {
        if (!state) return;
        // first-time seed
        if (state.order.length === 0) {
          state.resetSeed();
        }
        state.hydrated = true;
      },
    }
  )
);
