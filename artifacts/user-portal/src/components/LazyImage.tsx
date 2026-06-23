import { useState, memo } from "react";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { cn } from "@/lib/utils";

interface LazyImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  fallback?: React.ReactNode;
  placeholderClassName?: string;
}

/**
 * LazyImage — loads only when visible in viewport.
 * Shows a skeleton placeholder until loaded.
 * Prevents memory waste from off-screen image decoding.
 */
const LazyImageInner = ({
  src,
  alt,
  className,
  fallback,
  placeholderClassName,
  ...props
}: LazyImageProps) => {
  const [ref, isIntersecting] = useIntersectionObserver<HTMLDivElement>({ rootMargin: "200px" });
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  return (
    <div ref={ref} className={cn("relative overflow-hidden", className)}>
      {!loaded && !error && (
        <div
          className={cn(
            "absolute inset-0 animate-pulse bg-muted/50 rounded",
            placeholderClassName,
          )}
        />
      )}
      {error && fallback ? (
        <>{fallback}</>
      ) : (
        isIntersecting && (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setError(true)}
            className={cn(
              "transition-opacity duration-300 w-full h-full object-cover",
              loaded ? "opacity-100" : "opacity-0",
            )}
            {...props}
          />
        )
      )}
    </div>
  );
};

export const LazyImage = memo(LazyImageInner);
