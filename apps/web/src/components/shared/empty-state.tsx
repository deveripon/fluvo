import { cn } from "@/lib/utils";
import { Emoji3D } from "@/components/media/emoji-3d";

/** Empty screens say what to do next. */
export function EmptyState({ art, title, body, action, className }: { art: string; title: React.ReactNode; body?: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center px-6 py-12 text-center", className)}>
      <Emoji3D name={art} size={72} />
      <p className="mt-4 text-lg font-semibold">{title}</p>
      {body && <p className="mt-1 max-w-sm text-[15px] text-muted-foreground">{body}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
