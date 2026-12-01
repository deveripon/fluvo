import { ViewTransition } from "react";
import { cn } from "@/lib/utils";

const ENTER_EXIT = { "nav-forward": "nav-forward", "nav-back": "nav-back", "tab-swap": "tab-swap", default: "none" };

/**
 * Every page renders inside a Screen. It owns the route transition and the
 * reading width; layouts persist, so the transition has to live here.
 */
export function Screen({ children, className, width = "default" }: { children: React.ReactNode; className?: string; width?: "default" | "wide" | "narrow" | "full" }) {
  return (
    <ViewTransition enter={ENTER_EXIT} exit={ENTER_EXIT} default="none">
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
    </ViewTransition>
  );
}
