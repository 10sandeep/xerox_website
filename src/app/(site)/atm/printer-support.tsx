"use client";

import { useState } from "react";
import { ArrowRight, Clock, Lock, Shield, Trash2 } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/misc";

const printers = [
  {
    id: "hp",
    badge: "Instant Spool",
    name: "HP LaserJet",
    models: "Pro, Enterprise & MFP Series",
    connections: "USB 2.0/3.0 · JetDirect RAW 9100",
    info: "Universal Win32 Driver Ready · Plug & Play on Windows 10 & 11 · Zero Proprietary Kiosk Hardware",
  },
  {
    id: "canon",
    badge: "Tray Mutex",
    name: "Canon imageRUNNER",
    models: "ADVANCE, i-SENSYS & Heavy Copiers",
    connections: "LAN Port 9100 · UFR II / PCL6",
    info: "Automatic tray selection per job · Supports duplex heavy-volume queues on LAN",
  },
  {
    id: "epson",
    badge: "Colour Auto-Route",
    name: "Epson EcoTank",
    models: "L-Series, WorkForce & InkTank Photo",
    connections: "USB · ESC/P-R · Wi-Fi Direct",
    info: "Auto-routes colour jobs to EcoTank, B&W to laser · Supports Wi-Fi Direct for cable-free setup",
  },
  {
    id: "brother",
    badge: "Zero-Click",
    name: "Brother DCP/HL",
    models: "DCP-L, HL-L & MFC Mono/Color",
    connections: "USB · BR-Script3 · Port 9100",
    info: "Zero-click printing via BR-Script3 · Supported on USB and network with standard Windows driver",
  },
  {
    id: "konica",
    badge: "High-Duty Spool",
    name: "Konica Minolta",
    models: "bizhub C/i Series Commercial",
    connections: "TCP/IP Port · PostScript 3",
    info: "High-volume commercial queues via TCP/IP · PostScript 3 for precise colour and graphics output",
  },
  {
    id: "ricoh",
    badge: "Network Mesh",
    name: "Ricoh / Kyocera",
    models: "Aficio, MP & ECOSYS Multifunction",
    connections: "LAN · PCL6/KPDL3 · USB",
    info: "Multi-function network printing via PCL6 · Supports both Ricoh Aficio and Kyocera ECOSYS drivers",
  },
];

const privacyPoints = [
  {
    icon: Lock,
    title: "Encrypted transfer",
    text: "Files travel from the Printxpress Solution server to your PC over an encrypted HTTPS connection.",
  },
  {
    icon: Trash2,
    title: "Deleted after printing",
    text: "The file is removed from your PC as soon as the print job finishes. Nothing is kept.",
  },
  {
    icon: Clock,
    title: "2-Hour Auto-Purge",
    text: "Files are permanently deleted from the Printxpress Solution server within 2 hours of a completed order.",
  },
  {
    icon: Shield,
    title: "Zero desktop traces",
    text: "Files never land in your Downloads or desktop folders. Customer documents stay off your PC.",
  },
];

export function PrinterSupportSection() {
  const [selected, setSelected] = useState(printers[0].id);
  const active = printers.find((p) => p.id === selected)!;

  return (
    <section id="atm-printers" className="py-20 sm:py-24">
      <Container>
        <SectionHeading
          tilt="right"
          eyebrow="Printer support"
          title="Works with your existing printers & Windows PC"
          description="No proprietary kiosk hardware to purchase. Printxpress Solution integrates seamlessly with your existing desktop setup and standard printer drivers."
        />

        {/* Printer cards */}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {printers.map((p) => {
            const isActive = p.id === selected;
            return (
              <button
                key={p.id}
                onClick={() => setSelected(p.id)}
                className={`flex flex-col rounded-base border-2 p-4 text-left transition-all duration-150 ${
                  isActive
                    ? "border-warning bg-warning-soft shadow-[4px_4px_0px_0px_#8a5300]"
                    : "border-border bg-bw shadow-shadow hover:bg-muted"
                }`}
              >
                <div className="flex items-center justify-between gap-1 flex-wrap">
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] font-heading font-bold ${
                      isActive ? "bg-warning text-text" : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {p.badge}
                  </span>
                  <span className="flex items-center gap-1 text-[10px] font-medium text-success">
                    <span className="size-1.5 rounded-full bg-success" aria-hidden /> Active
                  </span>
                </div>
                <p className="mt-2.5 font-heading text-sm font-bold leading-tight">{p.name}</p>
                <p className="mt-1 text-[11px] leading-snug text-muted-foreground">{p.models}</p>
                <p className="mt-2 text-[10px] text-muted-foreground/70">{p.connections}</p>
              </button>
            );
          })}
        </div>

        {/* Selected printer info bar */}
        <div className="mt-3 flex items-center justify-between gap-4 rounded-base border-2 border-border bg-muted px-5 py-3.5 shadow-shadow flex-wrap">
          <p className="text-sm text-muted-foreground">
            <span className="mr-1 font-semibold text-text">
              <span className="mr-1 size-2 inline-block rounded-full bg-success" aria-hidden />
              {active.name}:
            </span>
            {active.info}
          </p>
          <a
            href="#faq"
            className="flex shrink-0 items-center gap-1.5 text-sm font-semibold text-ink hover:underline"
          >
            Verify My Printer Model <ArrowRight className="size-4" aria-hidden />
          </a>
        </div>

        {/* Privacy guarantee card */}
        <div data-reveal className="mt-8 rounded-base border-2 border-border bg-bw shadow-shadow overflow-hidden">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-border px-6 py-5">
            <div className="flex items-center gap-4">
              <span className="grid size-11 place-items-center rounded-xl border-2 border-border bg-success-soft text-success">
                <Shield className="size-5" strokeWidth={1.75} aria-hidden />
              </span>
              <div>
                <h3 className="font-heading text-base font-bold">2-Hour Auto-Purge Privacy Guarantee</h3>
                <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground max-w-2xl">
                  Customer Aadhaar cards, PAN cards, bank statements and legal documents are encrypted in transit,
                  sent directly to your printer, and permanently purged from the server within 2 hours.
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-base border-2 border-border bg-success-soft px-3 py-1.5 text-xs font-heading font-bold text-success">
              2-Hour Auto-Purge
            </span>
          </div>

          {/* Privacy points */}
          <div className="grid gap-0 sm:grid-cols-2 lg:grid-cols-4 divide-y-2 sm:divide-y-0 sm:divide-x-2 divide-border">
            {privacyPoints.map((item) => (
              <div key={item.title} className="flex flex-col gap-2 p-5">
                <item.icon className="size-5 text-muted-foreground" strokeWidth={1.75} aria-hidden />
                <h4 className="font-sans text-sm font-semibold">{item.title}</h4>
                <p className="text-xs leading-relaxed text-muted-foreground">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
