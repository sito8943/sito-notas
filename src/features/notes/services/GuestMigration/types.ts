import type { CategoryClientContract } from "@/features/notes/services/CategoryApiClient";
import type { GuestStore } from "@/features/notes/services/GuestStore";
import type { NoteClientContract } from "@/features/notes/services/NoteApiClient";

export interface MigrateGuestDataOptions {
  /** Where the guest data lives */
  store: GuestStore;
  /** The account's notes (the Notes API) */
  notes: NoteClientContract;
  /** The account's tags (the Notes API) */
  tags: CategoryClientContract;
  /** Called after each tag or note is handled */
  onProgress?: (progress: GuestMigrationProgress) => void;
}

export interface GuestMigrationProgress {
  /** Tags and notes handled so far (moved or failed) */
  done: number;
  /** Tags and notes to handle */
  total: number;
}

export interface GuestMigrationResult {
  /** Notes created in the account */
  movedNotes: number;
  /** Notes and tags that could not be moved; they stay on this device */
  failed: number;
  /** Notes still on this device */
  remainingNotes: number;
  /** Tags still on this device */
  remainingTags: number;
}
