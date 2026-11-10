import { Check } from "lucide-react";
import { ORDER_STAGES } from "@/lib/services/orders";
import { cn } from "@/lib/utils";
import type { OrderRecord } from "@/types/order";

const fmt = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export function OrderTimeline({ order }: { order: OrderRecord }) {
  const currentIdx = ORDER_STAGES.findIndex((s) => s.status === order.status);
  return (
    <ol className="grid">
      {ORDER_STAGES.map((stage, i) => {
        const done = i < currentIdx || (i === currentIdx && stage.status === "delivered");
        const current = i === currentIdx && stage.status !== "delivered";
        const at = order.statusHistory.find((h) => h.status === stage.status)?.at;
        const last = i === ORDER_STAGES.length - 1;
        return (
          <li key={stage.status} className="relative flex gap-4 pb-7 last:pb-0">
            {!last && (
              <span
                className={cn("absolute top-8 bottom-0 left-[15px] w-0.5", i < currentIdx ? "bg-primary" : "bg-border")}
                aria-hidden
              />
            )}
            <span
              className={cn(
                "relative z-10 grid size-8 shrink-0 place-items-center rounded-full border-2",
                done && "border-border bg-primary text-primary-foreground",
                current && "border-border bg-bw",
                !done && !current && "border-border bg-bw",
              )}
            >
              {done ? (
                <Check className="size-4" strokeWidth={3} aria-hidden />
              ) : current ? (
                <span className="size-2.5 rounded-full bg-primary" />
              ) : null}
            </span>
            <div className="pt-1">
              <p className={cn("text-sm font-semibold", !done && !current && "text-muted-foreground")}>
                {stage.label}
                {current && <span className="sr-only"> (current)</span>}
              </p>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                {at ? fmt(at) : current || done ? stage.description : "Pending"}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export { fmt as formatTimestamp };
