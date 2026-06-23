import { useRef, memo, useMemo } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { cn } from "@/lib/utils";

export interface OrderbookLevel {
  price: number;
  quantity: number;
  total?: number;
}

interface VirtualOrderbookProps {
  asks: OrderbookLevel[];
  bids: OrderbookLevel[];
  /** Number of visible rows per side. Default: 15. */
  visibleRows?: number;
  /** Row height in px. Default: 24. */
  rowHeight?: number;
  className?: string;
  priceDecimals?: number;
  qtyDecimals?: number;
  lastPrice?: number;
  lastPriceChange?: "up" | "down" | "neutral";
}

function OrderbookSide({
  levels,
  side,
  maxTotal,
  visibleRows,
  rowHeight,
  priceDecimals,
  qtyDecimals,
}: {
  levels: OrderbookLevel[];
  side: "ask" | "bid";
  maxTotal: number;
  visibleRows: number;
  rowHeight: number;
  priceDecimals: number;
  qtyDecimals: number;
}) {
  const parentRef = useRef<HTMLDivElement>(null);
  const isAsk = side === "ask";

  const virtualizer = useVirtualizer({
    count: levels.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => rowHeight,
    overscan: 5,
  });

  const containerHeight = visibleRows * rowHeight;

  return (
    <div
      ref={parentRef}
      style={{ height: `${containerHeight}px`, overflowY: "hidden" }}
      className="relative w-full"
    >
      <div style={{ height: `${virtualizer.getTotalSize()}px`, position: "relative" }}>
        {virtualizer.getVirtualItems().map((vRow) => {
          const level = levels[vRow.index];
          const depthPct = maxTotal > 0 ? ((level.total ?? level.quantity) / maxTotal) * 100 : 0;
          return (
            <div
              key={vRow.index}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: `${rowHeight}px`,
                transform: `translateY(${vRow.start}px)`,
              }}
              className="relative flex items-center text-xs font-mono px-1 hover:bg-muted/20 cursor-pointer select-none"
            >
              {/* Depth bar */}
              <div
                className={cn(
                  "absolute inset-y-0 opacity-15",
                  isAsk ? "bg-red-500 right-0" : "bg-green-500 left-0",
                )}
                style={{ width: `${depthPct}%` }}
              />
              {/* Price */}
              <span className={cn("w-1/3 text-right pr-2 z-10 font-medium", isAsk ? "text-red-400" : "text-green-400")}>
                {level.price.toFixed(priceDecimals)}
              </span>
              {/* Quantity */}
              <span className="w-1/3 text-right pr-2 z-10 text-foreground/80">
                {level.quantity.toFixed(qtyDecimals)}
              </span>
              {/* Total */}
              <span className="w-1/3 text-right z-10 text-muted-foreground">
                {(level.total ?? level.quantity).toFixed(qtyDecimals)}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const MemoOrderbookSide = memo(OrderbookSide);

/**
 * VirtualOrderbook — 60 FPS trading orderbook with virtual scrolling.
 * Supports 10,000+ price levels with minimal DOM nodes.
 * Depth bar visualization, bid/ask color coding.
 */
const VirtualOrderbookInner = ({
  asks,
  bids,
  visibleRows = 15,
  rowHeight = 24,
  className,
  priceDecimals = 2,
  qtyDecimals = 4,
  lastPrice,
  lastPriceChange = "neutral",
}: VirtualOrderbookProps) => {
  const { askLevels, bidLevels, maxTotal } = useMemo(() => {
    let runningTotal = 0;
    const askLevels = asks.slice(0, visibleRows).map((l) => {
      runningTotal += l.quantity;
      return { ...l, total: runningTotal };
    });

    runningTotal = 0;
    const bidLevels = bids.slice(0, visibleRows).map((l) => {
      runningTotal += l.quantity;
      return { ...l, total: runningTotal };
    });

    const maxTotal = Math.max(
      askLevels[askLevels.length - 1]?.total ?? 0,
      bidLevels[bidLevels.length - 1]?.total ?? 0,
    );
    return { askLevels, bidLevels, maxTotal };
  }, [asks, bids, visibleRows]);

  return (
    <div className={cn("flex flex-col text-xs select-none", className)}>
      {/* Column headers */}
      <div className="grid grid-cols-3 text-muted-foreground font-medium px-1 py-1 border-b border-border">
        <span className="text-right pr-2">Price</span>
        <span className="text-right pr-2">Qty</span>
        <span className="text-right">Total</span>
      </div>

      {/* Asks (reversed so lowest ask is at bottom near spread) */}
      <MemoOrderbookSide
        levels={[...askLevels].reverse()}
        side="ask"
        maxTotal={maxTotal}
        visibleRows={visibleRows}
        rowHeight={rowHeight}
        priceDecimals={priceDecimals}
        qtyDecimals={qtyDecimals}
      />

      {/* Spread / Last price indicator */}
      <div className={cn(
        "flex items-center justify-center py-1 px-2 text-sm font-bold border-y border-border",
        lastPriceChange === "up" && "text-green-400",
        lastPriceChange === "down" && "text-red-400",
        lastPriceChange === "neutral" && "text-foreground",
      )}>
        {lastPrice != null ? lastPrice.toFixed(priceDecimals) : "—"}
      </div>

      {/* Bids */}
      <MemoOrderbookSide
        levels={bidLevels}
        side="bid"
        maxTotal={maxTotal}
        visibleRows={visibleRows}
        rowHeight={rowHeight}
        priceDecimals={priceDecimals}
        qtyDecimals={qtyDecimals}
      />
    </div>
  );
};

export const VirtualOrderbook = memo(VirtualOrderbookInner);
