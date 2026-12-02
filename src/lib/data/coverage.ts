/**
 * SAMPLE coverage data for the launch region (Odisha).
 * TODO(backend): replace with `printing_partners` + `service_zones` tables in Supabase.
 */

export interface LatLng {
  lat: number;
  lng: number;
}

export interface PartnerHub extends LatLng {
  id: string;
  name: string;
  /** City the hub serves, e.g. "Bhubaneswar". */
  city: string;
  /** Neighbourhood within the city, e.g. "Patia". */
  area: string;
  radiusKm: number;
}

export interface SamplePlace extends LatLng {
  id: string;
  label: string;
  detail: string;
  type: "college" | "hostel" | "home" | "other";
}

/** Launch region. The map opens framed on all hubs (see `hubBounds`). */
export const REGION = {
  name: "Odisha",
  center: { lat: 20.95, lng: 84.9 },
  zoom: 7,
  /** Nominatim search box: left, top, right, bottom */
  viewbox: "81.38,22.57,87.53,17.78",
} as const;

export const CENTURION_MAIN_GATE: LatLng = { lat: 20.1753, lng: 85.7061 };

export const partnerHubs: PartnerHub[] = [
  { id: "hub-bbsr-jatani", name: "Partner hub · Jatani (Centurion College)", city: "Bhubaneswar", area: "Jatani · Centurion Gate", lat: 20.1753, lng: 85.7061, radiusKm: 8 },
  { id: "hub-bbsr-patia", name: "Partner hub · Bhubaneswar (Patia)", city: "Bhubaneswar", area: "Patia", lat: 20.348, lng: 85.82, radiusKm: 8 },
  { id: "hub-bbsr-sahid", name: "Partner hub · Bhubaneswar (Saheed Nagar)", city: "Bhubaneswar", area: "Saheed Nagar", lat: 20.29, lng: 85.845, radiusKm: 8 },
  { id: "hub-bbsr-khandagiri", name: "Partner hub · Bhubaneswar (Khandagiri)", city: "Bhubaneswar", area: "Khandagiri", lat: 20.26, lng: 85.785, radiusKm: 8 },
  { id: "hub-ctc", name: "Partner hub · Cuttack", city: "Cuttack", area: "Buxi Bazaar", lat: 20.4625, lng: 85.883, radiusKm: 8 },
  { id: "hub-rkl", name: "Partner hub · Rourkela", city: "Rourkela", area: "Civil Township", lat: 22.235, lng: 84.865, radiusKm: 8 },
  { id: "hub-bam", name: "Partner hub · Berhampur", city: "Berhampur", area: "Gandhi Nagar", lat: 19.315, lng: 84.794, radiusKm: 8 },
  { id: "hub-sbp", name: "Partner hub · Sambalpur", city: "Sambalpur", area: "Sambalpur–Burla", lat: 21.48, lng: 83.93, radiusKm: 8 },
];

/** Cities served, with hub counts, for the coverage list. */
export const coveredCities = Array.from(
  partnerHubs.reduce((m, h) => m.set(h.city, [...(m.get(h.city) ?? []), h.area]), new Map<string, string[]>()),
  ([city, areas]) => ({ city, areas }),
);

/** South-west / north-east corners that frame every hub zone. */
export function hubBounds(padDeg = 0.12): [[number, number], [number, number]] {
  const lats = partnerHubs.map((h) => h.lat);
  const lngs = partnerHubs.map((h) => h.lng);
  return [
    [Math.min(...lats) - padDeg, Math.min(...lngs) - padDeg],
    [Math.max(...lats) + padDeg, Math.max(...lngs) + padDeg],
  ];
}

export const samplePlaces: SamplePlace[] = [
  { id: "p-centurion", label: "Centurion College Main Gate, Jatani", detail: "Free Delivery (₹0)", type: "college", lat: 20.1753, lng: 85.7061 },
  { id: "p-jatani", label: "Jatani Area, Khordha", detail: "₹50 Extra / Additional Delivery Charge", type: "other", lat: 20.165, lng: 85.708 },
  { id: "p1", label: "Patia, Bhubaneswar", detail: "College & hostel area", type: "college", lat: 20.353, lng: 85.819 },
  { id: "p2", label: "Chandrasekharpur, Bhubaneswar", detail: "Hostels & PGs", type: "hostel", lat: 20.325, lng: 85.816 },
  { id: "p3", label: "Saheed Nagar, Bhubaneswar", detail: "Residential & coaching hub", type: "home", lat: 20.29, lng: 85.845 },
  { id: "p4", label: "Jaydev Vihar, Bhubaneswar", detail: "Residential", type: "home", lat: 20.298, lng: 85.818 },
  { id: "p5", label: "Khandagiri, Bhubaneswar", detail: "College area", type: "college", lat: 20.256, lng: 85.78 },
  { id: "p6", label: "Buxi Bazaar, Cuttack", detail: "City centre", type: "other", lat: 20.468, lng: 85.89 },
  { id: "p7", label: "CDA Sector 9, Cuttack", detail: "Residential", type: "home", lat: 20.493, lng: 85.849 },
  { id: "p8", label: "Sector 2, Rourkela", detail: "College & residential", type: "college", lat: 22.25, lng: 84.88 },
  { id: "p9", label: "Gandhi Nagar, Berhampur", detail: "College area", type: "college", lat: 19.315, lng: 84.794 },
  { id: "p10", label: "Burla, Sambalpur", detail: "University & hostels", type: "hostel", lat: 21.497, lng: 83.873 },
  { id: "p11", label: "Grand Road, Puri", detail: "Outside current zones", type: "other", lat: 19.81, lng: 85.828 },
  { id: "p12", label: "Balasore town", detail: "Outside current zones", type: "other", lat: 21.494, lng: 86.933 },
];

export function haversineKm(a: LatLng, b: LatLng): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.lat * Math.PI) / 180) * Math.cos((b.lat * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
}

export function nearestHub(point: LatLng): { hub: PartnerHub; distanceKm: number; inZone: boolean } {
  let best = partnerHubs[0];
  let bestD = Infinity;
  for (const hub of partnerHubs) {
    const d = haversineKm(point, hub);
    if (d < bestD) {
      best = hub;
      bestD = d;
    }
  }
  const distanceKm = Math.round(bestD * 10) / 10;
  return { hub: best, distanceKm, inZone: distanceKm <= best.radiusKm };
}
