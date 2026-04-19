interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorState({ message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-red-500/10 border border-red-500/20 mb-4">
        <span className="text-red-400 text-xl">!</span>
      </div>
      <p className="text-slate-300 font-medium mb-1">Something went wrong</p>
      <p className="text-slate-500 text-sm mb-5 max-w-xs">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="text-sm text-indigo-400 hover:text-indigo-300 font-medium transition-colors"
        >
          Try again
        </button>
      )}
    </div>
  );
}
