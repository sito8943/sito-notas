export interface LoadFailedProps {
  /** The error of the failed query (its request id is shown for support) */
  error: unknown;
  onRetry: () => void;
  /** What failed, in plain words; defaults to a generic message */
  message?: string;
  /** One line inside a card or above data that is still shown */
  compact?: boolean;
  className?: string;
}
