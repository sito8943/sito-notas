export interface SyncFailedProps {
  /** What went wrong, shown as tooltip and accessible name */
  label: string;
  /** Tries again */
  onRetry: () => void;
  className?: string;
}
