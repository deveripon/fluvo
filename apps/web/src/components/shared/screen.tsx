import { cn } from "@/lib/utils";

/**
 * Every page renders inside a Screen, which sets the reading width. It used to own a view
 * transition per route; that made each tap wait for the browser to snapshot the old page and
 * blocked taps while it animated, so pages now swap at once (Ripon, 2 Dec 2026: every navigation
 * within 100 ms). Cards still rise in briefly through `.rise-in`.
 */
export function Screen({ children, className, width = "default" }: { children: React.ReactNode; className?: string; width?: "default" | "wide" | "narrow" | "full" }) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-4 sm:px-6",
        width === "default" && "max-w-3xl",
        width === "wide" && "max-w-6xl",
        width === "narrow" && "max-w-xl",
        width === "full" && "max-w-none",
        className,
      )}
    >
      {children}
    </div>
  );
}
