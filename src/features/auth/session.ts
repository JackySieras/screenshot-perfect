import { redirect } from "@tanstack/react-router";
import { create } from "zustand";
import type { Staff } from "@/features/core/types";
import { canAccess, homeFor, type GuardedPath } from "./roles";

interface SessionState {
  staff: Staff | null;
  locked: boolean;
  signIn: (staff: Staff) => void;
  signOut: () => void;
  lock: () => void;
  unlock: () => void;
}

// Example-data stage: the session lives in memory only, so a reload returns to the access screen.
export const useSession = create<SessionState>()((set) => ({
  staff: null,
  locked: false,
  signIn: (staff) => set({ staff, locked: false }),
  signOut: () => set({ staff: null, locked: false }),
  lock: () => set({ locked: true }),
  unlock: () => set({ locked: false }),
}));

/** Route guard for beforeLoad: no session goes to the access screen, wrong role to that role's home. */
export function guard(path: GuardedPath): void {
  const staff = useSession.getState().staff;
  if (!staff) throw redirect({ to: "/" });
  if (!canAccess(staff.role, path)) throw redirect({ to: homeFor(staff.role) });
}

/** Hook for screens under the guard, where a session always exists. */
export function useStaff(): Staff {
  const staff = useSession((s) => s.staff);
  if (!staff) throw new Error("Sesión no iniciada");
  return staff;
}
