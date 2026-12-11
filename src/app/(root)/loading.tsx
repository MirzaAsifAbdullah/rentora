import { Loader2 } from "lucide-react";

export default function RootLoading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
      <Loader2 className="size-10 animate-spin text-[#80bd50]" aria-hidden />
      <div>
        <p className="text-base font-semibold text-zinc-900">Loading</p>
        <p className="mt-1 text-sm text-zinc-500">Please wait a moment…</p>
      </div>
    </div>
  );
}
