import type { GuestMigrationProgress } from "@/features/notes/services";

export const GuestMigrationPhase = {
  /** Asking the user */
  Asking: "asking",
  /** Moving data */
  Running: "running",
  /** Some items could not be moved */
  Failed: "failed",
} as const;

export type GuestMigrationPhase =
  (typeof GuestMigrationPhase)[keyof typeof GuestMigrationPhase];

export interface UseGuestMigrationResult {
  /** The dialog should show */
  open: boolean;
  phase: GuestMigrationPhase;
  /** Notes and tags still on this device */
  notes: number;
  tags: number;
  progress: GuestMigrationProgress;
  /** Items that could not be moved in the last run */
  failed: number;
  /** Moves the data, or retries what failed; repeat calls while running are ignored */
  migrate: () => void;
  /** Leaves the data on this device and does not ask again this session */
  keep: () => void;
}
