import { useRef, memo } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { cn } from "@/lib/utils";

export interface VirtualColumn<T> {
  key: string;
  header: string;
  width?: number | string;
  className?: string;
  cell: (row: T, index: number) => React.ReactNode;
}

interface VirtualTableProps<T> {
  data: T[];
  columns: VirtualColumn<T>[];
  rowHeight?: number;
  containerHeight?: number | string;
  className?: string;
  headerClassName?: string;
  rowClassName?: (row: T, index: number) => string | undefined;
  onRowClick?: (row: T, index: number) => void;
  emptyMessage?: string;
  getRowKey?: (row: T, index: number) => string | number;
}

/**
 * VirtualTable — renders 100,000+ rows at 60 FPS.
 * Uses @tanstack/react-virtual for row virtualization.
 * Drop-in for any admin data table.
 */
function VirtualTableInner<T>({
  data,
  columns,
  rowHeight = 48,
  containerHeight = 600,
  className,
  headerClassName,
  rowClassName,
  onRowClick,
  emptyMessage = "No data",
  getRowKey,
}: VirtualTableProps<T>) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: data.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowHeight,
    overscan: 10,
  });

  const totalSize = virtualizer.getTotalSize();
  const items = virtualizer.getVirtualItems();

  return (
    <div className={cn("rounded-md border border-border overflow-hidden", className)}>
      {/* Sticky header */}
      <div
        className={cn(
          "grid border-b border-border bg-muted/50 text-xs font-medium text-muted-foreground",
          headerClassName,
        )}
        style={{
          gridTemplateColumns: columns.map((c) => c.width ?? "1fr").join(" "),
        }}
      >
        {columns.map((col) => (
          <div key={col.key} className={cn("px-3 py-2 truncate", col.className)}>
            {col.header}
          </div>
        ))}
      </div>

      {/* Virtual scroll container */}
      <div
        ref={parentRef}
        style={{ height: typeof containerHeight === "number" ? `${containerHeight}px` : containerHeight, overflowY: "auto" }}
        className="relative"
      >
        {data.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">
            {emptyMessage}
          </div>
        ) : (
          <div style={{ height: `${totalSize}px`, position: "relative", width: "100%" }}>
            {items.map((virtualRow) => {
              const row = data[virtualRow.index];
              const key = getRowKey ? getRowKey(row, virtualRow.index) : virtualRow.index;
              return (
                <div
                  key={key}
                  data-index={virtualRow.index}
                  ref={virtualizer.measureElement}
                  className={cn(
                    "absolute top-0 left-0 right-0 grid items-center border-b border-border text-sm transition-colors",
                    onRowClick && "cursor-pointer hover:bg-muted/40",
                    rowClassName?.(row, virtualRow.index),
                  )}
                  style={{
                    transform: `translateY(${virtualRow.start}px)`,
                    gridTemplateColumns: columns.map((c) => c.width ?? "1fr").join(" "),
                    minHeight: `${rowHeight}px`,
                  }}
                  onClick={onRowClick ? () => onRowClick(row, virtualRow.index) : undefined}
                >
                  {columns.map((col) => (
                    <div key={col.key} className={cn("px-3 py-2 truncate", col.className)}>
                      {col.cell(row, virtualRow.index)}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export const VirtualTable = memo(VirtualTableInner) as typeof VirtualTableInner;
