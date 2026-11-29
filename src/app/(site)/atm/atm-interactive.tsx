"use client";

import { useEffect, useRef, useState } from "react";
import { Copy, Check, Download, Share2, ArrowDown, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { desktopRelease } from "@/lib/data/desktop";

function useIsWindows() {
  const [isWindows, setIsWindows] = useState<boolean | null>(null);
  useEffect(() => {
    setIsWindows(/Win/i.test(navigator.platform || navigator.userAgent));
  }, []);
  return isWindows;
}

export function HeroDownloadButtons() {
  const isWindows = useIsWindows();
  const { version, fileSizeMB, downloadUrl } = desktopRelease;

  const handleDownload = () =>
    trackEvent("download_click", { version, os: navigator.platform || "unknown" });

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      trackEvent("download_link_copy", {});
    } catch {
      // clipboard unavailable
    }
  };

  const whatsappText = encodeURIComponent(
    `Download Printxpress Solution Print ATM for Windows: ${typeof window !== "undefined" ? window.location.href : ""}`,
  );

  if (isWindows === null) {
    return (
      <div className="flex flex-wrap justify-center gap-3">
        <div className="h-14 w-56 animate-pulse rounded-full border-2 border-border bg-muted" />
        <div className="h-14 w-44 animate-pulse rounded-full border-2 border-border bg-muted" />
      </div>
    );
  }

  if (!isWindows) {
    return (
      <div className="flex flex-col items-center gap-4">
        <div className="rounded-base border-2 border-border bg-warning-soft px-5 py-3 text-sm font-semibold text-text">
          This app runs on Windows PCs — not available for phones or Mac.
        </div>
        <div className="flex flex-col items-center gap-3 sm:flex-row">
          <button
            onClick={handleCopyLink}
            className="group inline-flex h-14 items-center gap-4 rounded-full border-2 border-border bg-[#111] pr-2 pl-7 font-heading text-[17px] text-white neo-press"
          >
            Copy download link
            <span className="grid size-10 place-items-center rounded-full border-2 border-border bg-main text-mtext transition-transform duration-200 group-hover:rotate-45">
              <Copy className="size-4" strokeWidth={2.5} aria-hidden />
            </span>
          </button>
          <a
            href={`https://wa.me/?text=${whatsappText}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("whatsapp_share_link", {})}
            className="group inline-flex h-14 items-center gap-3 rounded-full border-2 border-border bg-bw pr-6 pl-2 font-heading text-[17px] neo-press"
          >
            <span className="grid size-10 place-items-center rounded-full border-2 border-border bg-muted transition-transform duration-200 group-hover:translate-y-0.5">
              <Share2 className="size-4" strokeWidth={2.5} aria-hidden />
            </span>
            Send link to my WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-col items-center gap-3 sm:flex-row">
        <a
          href={downloadUrl}
          download
          onClick={handleDownload}
          className="group inline-flex h-14 items-center gap-4 rounded-full border-2 border-border bg-[#111] pr-2 pl-7 font-heading text-[17px] text-white neo-press"
        >
          Download for Windows
          <span className="grid size-10 place-items-center rounded-full border-2 border-border bg-main text-mtext transition-transform duration-200 group-hover:rotate-45">
            <ArrowUpRight className="size-5" strokeWidth={2.5} aria-hidden />
          </span>
        </a>
        <a
          href="#atm-how-it-works"
          className="group inline-flex h-14 items-center gap-3 rounded-full border-2 border-border bg-bw pr-6 pl-2 font-heading text-[17px] neo-press"
        >
          <span className="grid size-10 place-items-center rounded-full border-2 border-border bg-muted transition-transform duration-200 group-hover:translate-y-0.5">
            <ArrowDown className="size-4" strokeWidth={2.5} aria-hidden />
          </span>
          See how it works
        </a>
      </div>
      {fileSizeMB > 0 && (
        <p className="text-xs text-muted-foreground">
          v{version} · {fileSizeMB} MB · Windows 10/11, 64-bit
        </p>
      )}
    </div>
  );
}

export function ChecksumCopy({ sha256 }: { sha256: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(sha256);
      setCopied(true);
      trackEvent("checksum_copy", {});
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  return (
    <div className="flex items-center gap-2 rounded-base border-2 border-border bg-muted p-3 font-mono text-xs">
      <span className="flex-1 break-all">{sha256}</span>
      <button
        onClick={handleCopy}
        aria-label={copied ? "Copied" : "Copy checksum"}
        className="ml-2 shrink-0 rounded p-1 hover:bg-border/20 focus-visible:outline-2 focus-visible:outline-ring"
      >
        {copied ? <Check className="size-4 text-success" /> : <Copy className="size-4 text-muted-foreground" />}
      </button>
    </div>
  );
}

/* ── Animated App Mock ───────────────────────────────────────────────────── */

type JobStatus = "waiting" | "printing" | "done";

interface MockJob {
  uid: number;
  id: string;
  customer: string;
  pages: string;
  printer: string;
  amount: string;
  status: JobStatus;
}

const STATUS_CFG: Record<JobStatus, { label: string; cls: string }> = {
  done:     { label: "DONE",      cls: "bg-success-soft text-success border-success/30" },
  printing: { label: "PRINTING…", cls: "bg-warning-soft text-warning border-warning/30" },
  waiting:  { label: "WAITING",   cls: "bg-muted text-muted-foreground border-border" },
};

const ALL_JOBS: Omit<MockJob, "status" | "uid">[] = [
  { id: "SVD-2841", customer: "Rahul S.",  pages: "12 pages · B&W · A4",    printer: "HP LaserJet 1020", amount: "₹24" },
  { id: "SVD-2842", customer: "Priya M.",  pages: "4 pages · Colour · A4",  printer: "Epson L3252",      amount: "₹40" },
  { id: "SVD-2843", customer: "Arjun K.",  pages: "8 pages · B&W · A4",     printer: "HP LaserJet 1020", amount: "₹16" },
  { id: "SVD-2844", customer: "Sneha R.",  pages: "1 page · Colour · A4",   printer: "Epson L3252",      amount: "₹10" },
  { id: "SVD-2845", customer: "Mohit P.",  pages: "20 pages · B&W · A4",    printer: "HP LaserJet 1020", amount: "₹32" },
  { id: "SVD-2846", customer: "Divya T.",  pages: "6 pages · Colour · A4",  printer: "Epson L3252",      amount: "₹60" },
  { id: "SVD-2847", customer: "Riya S.",   pages: "3 pages · B&W · A4",     printer: "HP LaserJet 1020", amount: "₹6"  },
  { id: "SVD-2848", customer: "Kiran M.",  pages: "10 pages · Colour · A4", printer: "Epson L3252",      amount: "₹80" },
];

let uidCounter = 0;

function buildInitial(): MockJob[] {
  return [
    { ...ALL_JOBS[0], status: "done",     uid: uidCounter++ },
    { ...ALL_JOBS[1], status: "printing", uid: uidCounter++ },
    { ...ALL_JOBS[2], status: "waiting",  uid: uidCounter++ },
    { ...ALL_JOBS[3], status: "waiting",  uid: uidCounter++ },
  ];
}

/** Full-width animated app UI mockup */
export function AppMockFull() {
  const [jobs, setJobs] = useState<MockJob[]>(buildInitial);
  const [totalJobs, setTotalJobs] = useState(47);
  const [revenue, setRevenue] = useState(1240);
  const [newRowId, setNewRowId] = useState<string | null>(null);
  const nextJobRef = useRef(4); // index into ALL_JOBS for the next incoming order

  useEffect(() => {
    const tick = () => {
      setJobs((prev) => {
        const next = prev.map((j) => ({ ...j }));

        // Advance printing → done
        const printingIdx = next.findIndex((j) => j.status === "printing");
        if (printingIdx !== -1) {
          next[printingIdx].status = "done";
          const amount = parseInt(next[printingIdx].amount.replace("₹", ""), 10) || 0;
          setRevenue((r) => r + amount);
          setTotalJobs((t) => t + 1);
        }

        // Advance first waiting → printing
        const waitingIdx = next.findIndex((j) => j.status === "waiting");
        if (waitingIdx !== -1) next[waitingIdx].status = "printing";

        // Add a new incoming job, then keep exactly 4 rows
        const jIdx = nextJobRef.current % ALL_JOBS.length;
        nextJobRef.current += 1;
        const incoming: MockJob = { ...ALL_JOBS[jIdx], status: "waiting", uid: uidCounter++ };
        setNewRowId(incoming.id);
        setTimeout(() => setNewRowId(null), 600);

        return [...next, incoming].slice(-4);
      });
    };

    const id = setInterval(tick, 2200);
    return () => clearInterval(id);
  }, []);

  const pending = jobs.filter((j) => j.status !== "done").length;

  return (
    <div className="rounded-base border-2 border-border bg-bw shadow-shadow overflow-hidden w-full">
      {/* Title bar */}
      <div className="flex items-center gap-2 border-b-2 border-border bg-[#111] px-4 py-3">
        <span className="size-3 rounded-full bg-[#ff5f57] border border-[#e0443e]" />
        <span className="size-3 rounded-full bg-[#febc2e] border border-[#d4a029]" />
        <span className="size-3 rounded-full bg-[#28c840] border border-[#1aab29]" />
        <div className="ml-4 flex-1 flex justify-center">
          <div className="rounded border border-white/20 bg-white/10 px-4 py-1 text-xs text-white/70 font-mono">
            Printxpress Solution Print ATM — Live Queue
          </div>
        </div>
      </div>

      {/* App shell */}
      <div className="flex h-[300px]">
        {/* Sidebar */}
        <aside className="hidden w-52 shrink-0 flex-col border-r-2 border-border bg-[#f8f9fc] sm:flex">
          <div className="border-b-2 border-border px-4 py-4">
            <div className="flex items-center gap-2.5">
              <div className="grid size-8 place-items-center rounded-base border-2 border-border bg-main text-mtext font-heading text-sm font-bold">S</div>
              <div>
                <p className="text-xs font-heading font-bold leading-tight">Printxpress Solution ATM</p>
                <p className="text-[10px] text-muted-foreground leading-tight">Sharma Xerox, Pune</p>
              </div>
            </div>
          </div>
          <nav className="flex-1 px-2 py-3 space-y-0.5 text-xs">
            {[{ label: "Live Queue", active: true }, { label: "History" }, { label: "Printers" }, { label: "Settings" }].map((item) => (
              <div key={item.label} className={`rounded px-3 py-2 font-medium ${item.active ? "bg-main text-mtext border-2 border-border" : "text-muted-foreground"}`}>
                {item.label}
              </div>
            ))}
          </nav>
          <div className="border-t-2 border-border p-3">
            <div className="rounded-base border border-border bg-success-soft px-3 py-2 text-[10px] font-semibold text-success flex items-center gap-1.5">
              <span className="size-1.5 rounded-full bg-success animate-pulse" /> Connected
            </div>
          </div>
        </aside>

        {/* Main content */}
        <div className="flex-1 overflow-hidden">
          {/* Top bar */}
          <div className="flex items-center justify-between border-b-2 border-border px-5 py-3">
            <div>
              <p className="font-heading text-sm font-bold">Live Queue</p>
              <p className="text-[11px] text-muted-foreground transition-all duration-500">{pending} job{pending !== 1 ? "s" : ""} pending</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="rounded-base border-2 border-border bg-success-soft px-3 py-1 text-[11px] font-heading font-semibold text-success">
                Auto-print ON
              </div>
              <div className="rounded-base border-2 border-border bg-muted px-3 py-1 text-[11px] font-heading">Pause</div>
            </div>
          </div>

          {/* Queue table */}
          <div className="overflow-x-auto overflow-y-hidden">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b-2 border-border bg-muted/60">
                  <th className="px-5 py-2.5 text-left font-heading text-[11px] text-muted-foreground">Order</th>
                  <th className="px-4 py-2.5 text-left font-heading text-[11px] text-muted-foreground hidden md:table-cell">Customer</th>
                  <th className="px-4 py-2.5 text-left font-heading text-[11px] text-muted-foreground">Job</th>
                  <th className="px-4 py-2.5 text-left font-heading text-[11px] text-muted-foreground hidden lg:table-cell">Printer</th>
                  <th className="px-4 py-2.5 text-left font-heading text-[11px] text-muted-foreground">Status</th>
                  <th className="px-4 py-2.5 text-right font-heading text-[11px] text-muted-foreground hidden sm:table-cell">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-border">
                {jobs.map((job) => {
                  const s = STATUS_CFG[job.status];
                  const isNew = job.id === newRowId;
                  return (
                    <tr
                      key={job.uid}
                      className="transition-all duration-500"
                      style={{
                        opacity: isNew ? 0 : 1,
                        transform: isNew ? "translateY(-6px)" : "translateY(0)",
                        animation: isNew ? "none" : undefined,
                      }}
                    >
                      <td className="px-5 py-3 font-mono font-semibold text-[11px]">{job.id}</td>
                      <td className="px-4 py-3 hidden md:table-cell">{job.customer}</td>
                      <td className="px-4 py-3 text-muted-foreground">{job.pages}</td>
                      <td className="px-4 py-3 hidden lg:table-cell text-muted-foreground">{job.printer}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-block rounded-base border px-2 py-0.5 text-[10px] font-heading uppercase tracking-wide transition-all duration-500 ${s.cls} ${job.status === "printing" ? "animate-pulse" : ""}`}>
                          {s.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold hidden sm:table-cell">{job.amount}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Bottom stats */}
          <div className="hidden border-t-2 border-border bg-muted/40 px-5 py-3 sm:flex gap-6 text-[11px]">
            <div><span className="text-muted-foreground">Today: </span><span className="font-semibold tabular-nums">{totalJobs} jobs</span></div>
            <div><span className="text-muted-foreground">Printed: </span><span className="font-semibold text-success tabular-nums">₹{revenue.toLocaleString("en-IN")}</span></div>
            <div><span className="text-muted-foreground">Printers: </span><span className="font-semibold">2 active</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function FaqAccordion({ faqs }: { faqs: { q: string; a: string }[] }) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="grid gap-3">
      {faqs.map((f, i) => (
        <div key={i} data-reveal className="rounded-base border-2 border-border bg-bw shadow-shadow overflow-hidden">
          <button
            onClick={() => {
              const next = open === i ? null : i;
              setOpen(next);
              if (next !== null) trackEvent("faq_open", { question: f.q });
            }}
            className="flex w-full items-center justify-between gap-4 bg-main px-4 py-3.5 text-left font-heading text-sm text-mtext"
            aria-expanded={open === i}
          >
            <span>{f.q}</span>
            <span className={`shrink-0 transition-transform duration-200 ${open === i ? "rotate-180" : ""}`}>▼</span>
          </button>
          {open === i && (
            <div className="px-4 py-3.5 text-sm leading-relaxed text-muted-foreground">{f.a}</div>
          )}
        </div>
      ))}
    </div>
  );
}

export function ReleaseNotesAccordion({
  notes,
}: {
  notes: { version: string; date: string; changes: string[] }[];
}) {
  const [openIdx, setOpenIdx] = useState<number>(0);

  return (
    <div className="grid gap-3">
      {notes.map((note, i) => (
        <div key={note.version} data-reveal className="rounded-base border-2 border-border bg-bw shadow-shadow overflow-hidden">
          <button
            onClick={() => setOpenIdx(openIdx === i ? -1 : i)}
            className="flex w-full items-center justify-between gap-4 bg-main px-4 py-3.5 text-left font-heading text-sm text-mtext"
            aria-expanded={openIdx === i}
          >
            <span>v{note.version} — {note.date}</span>
            <span className={`shrink-0 transition-transform duration-200 ${openIdx === i ? "rotate-180" : ""}`}>▼</span>
          </button>
          {openIdx === i && (
            <ul className="list-disc list-inside space-y-1 px-5 py-3.5 text-sm text-muted-foreground">
              {note.changes.map((c, j) => (
                <li key={j}>{c}</li>
              ))}
            </ul>
          )}
        </div>
      ))}
    </div>
  );
}
