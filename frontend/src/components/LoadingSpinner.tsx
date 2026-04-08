export default function LoadingSpinner({ text }: { text?: string }) {
  return (
    <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
      <div className="w-4 h-4 border-2 border-slate-300 border-t-slate-900 rounded-full animate-spin dark:border-slate-700 dark:border-t-slate-200" />
      {text ?? "Loading..."}
    </div>
  );
}

