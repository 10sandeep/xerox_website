import { Check, FileText, MapPin, Package, Upload } from "lucide-react";

/** Product-focused illustration: phone upload UI, printed sheets, and a delivery card. Pure HTML/CSS. */
export function HeroVisual() {
  return (
    <div className="relative mx-auto aspect-[5/5] w-full max-w-[520px] select-none" aria-hidden>
      {/* soft backdrop */}
      <div className="absolute inset-[6%] rounded-[2.5rem] bg-primary-soft" />
      <div
        className="absolute inset-[6%] rounded-[2.5rem] opacity-60"
        style={{
          backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      {/* printed sheets stack */}
      <div data-reveal="left" data-reveal-delay="350" className="absolute top-[13%] left-[3%] w-[38%] rotate-[-8deg]">
        <Sheet className="translate-x-3 translate-y-3 opacity-70" />
        <Sheet className="absolute inset-0 translate-x-1.5 translate-y-1.5" />
        <Sheet className="absolute inset-0" heading />
      </div>

      {/* phone */}
      <div data-reveal="pop" data-reveal-delay="200" className="absolute top-[4%] left-[27%] w-[46%] rounded-[2rem] border-2 border-border bg-bw p-2 shadow-shadow">
        <div className="overflow-hidden rounded-[1.6rem] border-2 border-border bg-bw">
          <div className="flex items-center justify-between px-4 pt-3 pb-2 text-[9px] font-semibold text-foreground">
            <span>9:41</span>
            <span className="h-3.5 w-14 rounded-full bg-foreground" />
            <span className="flex gap-0.5">
              <i className="block h-2 w-0.5 rounded bg-foreground" />
              <i className="block h-2 w-0.5 rounded bg-foreground" />
              <i className="block h-2 w-0.5 rounded bg-foreground/40" />
            </span>
          </div>
          <div className="px-3.5 pb-4">
            <p className="text-[11px] font-bold text-foreground">New print order</p>
            <div className="mt-2 grid place-items-center gap-1 rounded-xl border-2 border-dashed border-border bg-primary-soft/50 py-3">
              <Upload className="size-3.5 text-ink" />
              <span className="text-[8px] font-medium text-muted-foreground">Drop PDF, DOCX, PPT</span>
            </div>
            <div className="mt-2 flex items-center gap-2 rounded-lg border-2 border-border p-1.5">
              <span className="grid size-6 place-items-center rounded-md bg-primary-soft">
                <FileText className="size-3 text-ink" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[8.5px] font-semibold">Lab-Record.pdf</span>
                <span className="block text-[7.5px] text-muted-foreground">42 pages · 3.1 MB</span>
              </span>
              <Check className="size-3 text-success" />
            </div>
            <div className="mt-2 grid grid-cols-2 gap-1">
              {["B&W", "Double-sided", "A4", "Spiral"].map((t, i) => (
                <span
                  key={t}
                  className={
                    "rounded-md border-2 px-1.5 py-1 text-center text-[7.5px] font-medium " +
                    (i % 3 === 0 ? "border-border bg-primary-soft text-ink" : "border-border text-muted-foreground")
                  }
                >
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-2.5 flex items-center justify-between">
              <span className="text-[8px] text-muted-foreground">Estimate</span>
              <span className="font-display text-[12px] font-bold">₹124</span>
            </div>
            <div className="mt-1.5 rounded-sm border-2 border-border bg-main py-1 text-center text-[8.5px] font-heading text-mtext">
              Continue to delivery
            </div>
          </div>
        </div>
      </div>

      {/* delivery package card */}
      <div data-reveal="right" data-reveal-delay="500" className="absolute right-[1%] bottom-[10%] w-[44%] rounded-2xl border-2 border-border bg-bw p-3 shadow-shadow">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
            <Package className="size-4" />
          </span>
          <span>
            <span className="block text-[11px] font-semibold">Out for delivery</span>
            <span className="block text-[10px] text-muted-foreground">Arriving in ~15 min</span>
          </span>
        </div>
        {/* route */}
        <svg viewBox="0 0 200 54" className="mt-2.5 w-full">
          <path d="M10 40 C 50 40, 60 12, 100 16 S 160 44, 190 14" fill="none" stroke="#c9d8f7" strokeWidth="4" strokeLinecap="round" />
          <path d="M10 40 C 50 40, 60 12, 100 16" fill="none" stroke="#000" strokeWidth="4" strokeLinecap="round" />
          <circle cx="10" cy="40" r="5" fill="#fff" stroke="#000" strokeWidth="3" />
          <circle cx="100" cy="16" r="6" fill="#88aaee" stroke="#000" strokeWidth="2.5" />
          <circle cx="190" cy="14" r="5" fill="#fff" stroke="#000" strokeWidth="3" />
        </svg>
        <div className="mt-1 flex items-center justify-between text-[9.5px] text-muted-foreground">
          <span>Print partner</span>
          <span className="flex items-center gap-0.5">
            <MapPin className="size-2.5" /> Hostel Block B
          </span>
        </div>
      </div>

      {/* status chip */}
      <div data-reveal="pop" data-reveal-delay="700" className="absolute bottom-[26%] left-[4%] flex items-center gap-2 rounded-full border-2 border-border bg-bw py-1.5 pr-3.5 pl-1.5 shadow-shadow">
        <span className="grid size-6 place-items-center rounded-full bg-success-soft">
          <Check className="size-3.5 text-success" />
        </span>
        <span className="text-[11px] font-semibold">Printing completed</span>
      </div>
    </div>
  );
}

function Sheet({ className = "", heading = false }: { className?: string; heading?: boolean }) {
  return (
    <div className={"aspect-[1/1.414] w-full rounded-md border-2 border-border bg-bw p-[9%] shadow-shadow " + className}>
      {heading && (
        <>
          <div className="h-[5%] w-[55%] rounded-sm bg-foreground/80" />
          <div className="mt-[6%] h-[3%] w-[35%] rounded-sm bg-primary/70" />
          <div className="mt-[10%] grid gap-[5px]">
            {[100, 92, 96, 70, 100, 88, 94, 60].map((w, i) => (
              <div key={i} className="h-[3px] rounded-sm bg-[#e2e8f0]" style={{ width: `${w}%` }} />
            ))}
          </div>
          <div className="mt-[10%] h-[18%] w-full rounded-sm bg-primary-soft" />
        </>
      )}
    </div>
  );
}
