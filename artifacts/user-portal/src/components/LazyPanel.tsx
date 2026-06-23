import { memo, type ReactNode } from "react";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { cn } from "@/lib/utils";

interface LazyPanelProps {
  children: ReactNode;
  fallback?: ReactNode;
  rootMargin?: string;
  className?: string;
  /** Minimum height to reserve space before content loads (prevents layout shift). */
  minHeight?: number | string;
}

/**
 * LazyPanel — delays mounting expensive components until visible.
 * Use for charts, orderbook panels, analytics widgets, heavy tables.
 * Prevents rendering invisible components on page load.
 */
const LazyPanelInner = ({
  children,
  fallback,
  rootMargin = "100px",
  className,
  minHeight,
}: LazyPanelProps) => {
  const [ref, isIntersecting] = useIntersectionObserver<HTMLDivElement>({ rootMargin });

  return (
    <div
      ref={ref}
      className={cn(className)}
      style={{ minHeight: minHeight ? (typeof minHeight === "number" ? `${minHeight}px` : minHeight) : undefined }}
    >
      {isIntersecting
        ? children
        : (fallback ?? (
          <div
            className="animate-pulse bg-muted/30 rounded-lg"
            style={{ height: minHeight ? (typeof minHeight === "number" ? `${minHeight}px` : minHeight) : "200px" }}
          />
        ))}
    </div>
  );
};

export const LazyPanel = memo(LazyPanelInner);
