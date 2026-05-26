/* Auth store — mock email/password + OAuth. Stores user locally; in
 * production this would be JWT/sessions backed by a real auth provider. */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { uid } from "../util";

export interface User {
  id: string;
  email: string;
  name: string;
  avatarSeed: string;
  plan: "free" | "pro" | "studio";
  credits: number;
  creditsMax: number;
  workspace: string;
  joinedAt: number;
  onboarded: boolean;
}

interface State {
  user: User | null;
  signIn: (email: string, name?: string) => User;
  signOut: () => void;
  setOnboarded: (v: boolean) => void;
  consumeCredits: (n: number) => void;
}

export const useAuth = create<State>()(
  persist(
    (set) => ({
      user: null,
      signIn: (email, name) => {
        const u: User = {
          id: uid("u"),
          email,
          name: name || email.split("@")[0],
          avatarSeed: email,
          plan: "pro",
          credits: 1240,
          creditsMax: 2000,
          workspace: "personal",
          joinedAt: Date.now(),
          onboarded: false,
        };
        set({ user: u });
        return u;
      },
      signOut: () => set({ user: null }),
      setOnboarded: (v) =>
        set((s) => (s.user ? { user: { ...s.user, onboarded: v } } : s)),
      consumeCredits: (n) =>
        set((s) =>
          s.user
            ? {
                user: {
                  ...s.user,
                  credits: Math.max(0, s.user.credits - n),
                },
              }
            : s
        ),
    }),
    { name: "reel.auth.v1" }
  )
);
