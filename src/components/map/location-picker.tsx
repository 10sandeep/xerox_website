"use client";

import dynamic from "next/dynamic";
import { useEffect, useId, useRef, useState } from "react";
import { CheckCircle2, Loader2, LocateFixed, MapPin, Search, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CENTURION_MAIN_GATE, haversineKm, nearestHub, type LatLng } from "@/lib/data/coverage";
import { estimateDelivery, type DeliveryZone } from "@/lib/pricing";
import { searchPlaces, type PlaceResult } from "@/lib/services/geocoding";
import { cn, formatINR } from "@/lib/utils";

const LeafletMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => (
    <div className="grid h-full w-full place-items-center bg-muted text-sm text-muted-foreground">
      <span className="flex items-center gap-2">
        <Loader2 className="size-4 animate-spin" aria-hidden /> Loading map…
      </span>
    </div>
  ),
});

export interface PickedPlace extends LatLng {
  label?: string;
}

export function getServiceability(p: PickedPlace | null) {
  if (!p) return null;
  const n = nearestHub(p);
  const gateKm = haversineKm(p, CENTURION_MAIN_GATE);
  const lbl = (p.label ?? "").toLowerCase();

  let zone: DeliveryZone = "standard";
  if (lbl.includes("centurion") || (gateKm <= 0.6 && !lbl.includes("jatani") && !lbl.includes("jatni"))) {
    zone = "centurion_gate";
  } else if (lbl.includes("jatani") || lbl.includes("jatni") || n.hub.id === "hub-bbsr-jatani") {
    zone = "jatani";
  }

  return { ...n, zone, delivery: estimateDelivery(n.distanceKm, zone) };
}

export function LocationPicker({
  value,
  onChange,
  mapClassName,
  placeholder = "Search your college, hostel, area or address",
  showDeliveryFee = true,
}: {
  value: PickedPlace | null;
  onChange: (p: PickedPlace) => void;
  mapClassName?: string;
  placeholder?: string;
  showDeliveryFee?: boolean;
}) {
  const [query, setQuery] = useState(value?.label ?? "");
  const [results, setResults] = useState<PlaceResult[]>([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [active, setActive] = useState(-1);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [locating, setLocating] = useState(false);
  const listId = useId();
  const boxRef = useRef<HTMLDivElement>(null);
  const service = getServiceability(value);

  // Reflect places chosen from outside (e.g. the city buttons) in the search box.
  // Map taps label the place "Pinned location"; keep the user's typed text then.
  useEffect(() => {
    if (value?.label && value.label !== "Pinned location") setQuery(value.label);
  }, [value?.label]);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2 || q === value?.label) {
      setResults([]);
      return;
    }
    const ctrl = new AbortController();
    setSearching(true);
    const t = setTimeout(async () => {
      const r = await searchPlaces(q, ctrl.signal);
      if (!ctrl.signal.aborted) {
        setResults(r);
        setActive(-1);
        setSearching(false);
      }
    }, 300);
    return () => {
      clearTimeout(t);
      ctrl.abort();
      setSearching(false);
    };
  }, [query, value?.label]);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const choose = (r: PlaceResult) => {
    setQuery(r.label);
    setOpen(false);
    setResults([]);
    onChange({ lat: r.lat, lng: r.lng, label: r.label });
  };

  const locate = () => {
    if (!("geolocation" in navigator)) {
      setGeoError("Location isn't available in this browser.");
      return;
    }
    setLocating(true);
    setGeoError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setQuery("Current location");
        onChange({ lat: pos.coords.latitude, lng: pos.coords.longitude, label: "Current location" });
      },
      (err) => {
        setLocating(false);
        setGeoError(err.code === err.PERMISSION_DENIED ? "Location permission was denied." : "Couldn't get your location.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <div className="grid gap-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div ref={boxRef} className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            type="search"
            role="combobox"
            aria-expanded={open && results.length > 0}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-label="Search delivery location"
            aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
            placeholder={placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={(e) => {
              if (!results.length) return;
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => (a + 1) % results.length);
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => (a <= 0 ? results.length - 1 : a - 1));
              } else if (e.key === "Enter" && active >= 0) {
                e.preventDefault();
                choose(results[active]);
              } else if (e.key === "Escape") setOpen(false);
            }}
            className="h-11 w-full rounded-lg border-2 border-input bg-bw pr-9 pl-10 text-[15px] placeholder:text-muted-foreground/70 focus:outline-none focus:shadow-shadow sm:text-sm"
          />
          {searching && (
            <Loader2 className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-muted-foreground" aria-hidden />
          )}
          {open && results.length > 0 && (
            <ul
              id={listId}
              role="listbox"
              className="absolute inset-x-0 top-full z-[1000] mt-1.5 max-h-72 overflow-auto rounded-xl border-2 border-border bg-bw p-1.5 shadow-shadow"
            >
              {results.map((r, i) => (
                <li
                  key={r.id}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    choose(r);
                  }}
                  onMouseEnter={() => setActive(i)}
                  className={cn("flex cursor-pointer items-start gap-2.5 rounded-lg px-3 py-2.5", i === active && "bg-muted")}
                >
                  <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{r.label}</span>
                    <span className="block truncate text-xs text-muted-foreground">{r.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <Button type="button" variant="outline" className="h-11" onClick={locate} disabled={locating}>
          {locating ? <Loader2 className="animate-spin" /> : <LocateFixed />}
          Use my location
        </Button>
      </div>
      {geoError && <p className="text-[13px] text-destructive">{geoError}</p>}

      <div className={cn("relative h-72 overflow-hidden rounded-xl border-2 border-border sm:h-80", mapClassName)}>
        <LeafletMap value={value} onPick={(p) => onChange({ ...p, label: value?.label === "Current location" ? undefined : "Pinned location" })} />
        {!value && (
          <div className="pointer-events-none absolute inset-x-0 bottom-3 z-[500] flex justify-center px-3">
            <span className="rounded-full border-2 border-border bg-bw px-3.5 py-1.5 text-xs font-medium text-muted-foreground shadow-shadow">
              Tap the map to drop a pin
            </span>
          </div>
        )}
      </div>

      {service && (
        <div
          role="status"
          className={cn(
            "flex items-start gap-3 rounded-xl border-2 p-3.5 text-sm",
            service.inZone ? "border-border bg-success-soft" : "border-border bg-destructive-soft",
          )}
        >
          {service.inZone ? (
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
          ) : (
            <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
          )}
          <div className="grid gap-0.5">
            <p className="font-semibold text-foreground">
              {service.inZone ? "We deliver here" : "Outside our delivery zones (for now)"}
            </p>
            <p className="text-muted-foreground">
              Nearest: {service.hub.area} partner · ~{service.distanceKm} km
              {service.inZone && showDeliveryFee && (
                <>
                  {" · "}
                  {service.delivery.fee === 0
                    ? "Delivery Free (Centurion College Main Gate)"
                    : `Delivery ${formatINR(service.delivery.fee)}${service.zone === "jatani" ? " (includes ₹50 Jatani area extra)" : ""}`}
                </>
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
