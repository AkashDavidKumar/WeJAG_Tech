import { AlertTriangle, Inbox } from 'lucide-react';
import Button from './Button';

export function LoadingSkeleton({ rows = 3 }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="h-56 rounded-xl border border-slate-800 bg-slate-900/60 p-6 animate-pulse space-y-4"
        >
          <div className="h-10 w-10 rounded-lg bg-slate-800" />
          <div className="h-5 w-2/3 rounded bg-slate-800" />
          <div className="h-4 w-full rounded bg-slate-800/70" />
          <div className="h-4 w-4/5 rounded bg-slate-800/70" />
        </div>
      ))}
    </div>
  );
}

export function EmptyState({
  title = 'Nothing here yet',
  description = 'Content will appear here once published.',
  actionLabel,
  actionTo,
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-10 text-center max-w-lg mx-auto">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-slate-800 text-slate-400">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm text-slate-400">{description}</p>
      {actionLabel && actionTo && (
        <div className="mt-6">
          <Button to={actionTo} variant="outline" size="sm">
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}

export function ErrorState({
  title = 'Something went wrong',
  description = 'Unable to load this section right now. Please try again.',
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="rounded-2xl border border-rose-500/30 bg-rose-950/20 p-8 text-center max-w-lg mx-auto"
    >
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      <p className="mt-2 text-sm text-slate-300">{description}</p>
      {onRetry && (
        <div className="mt-6">
          <Button onClick={onRetry} variant="secondary" size="sm">
            Retry
          </Button>
        </div>
      )}
    </div>
  );
}
