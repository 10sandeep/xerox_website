/**
 * SAMPLE coverage data for the launch city.
 * TODO(backend): replace with `printing_partners` + `service_zones` tables in Supabase.
 */

export interface LatLng {
  lat: number;
  lng: number;
}

export interface PartnerHub extends LatLng {
  id: string;
  name: string;
  area: string;
  radiusKm: number;
}

export interface SamplePlace extends LatLng {
  id: string;
  label: string;
  detail: string;
  type: "college" | "hostel" | "home" | "other";
}

export const CITY = { name: "Bengaluru", center: { lat: 12.9600, lng: 77.6100 }, zoom: 11 } as const;

export const partnerHubs: PartnerHub[] = [
  { id: "hub-kor", name: "Partner hub · Koramangala", area: "Koramangala", lat: 12.9352, lng: 77.6245, radiusKm: 8 },
  { id: "hub-jay", name: "Partner hub · Jayanagar", area: "Jayanagar", lat: 12.925, lng: 77.5938, radiusKm: 8 },
  { id: "hub-mal", name: "Partner hub · Malleshwaram", area: "Malleshwaram", lat: 13.0035, lng: 77.571, radiusKm: 8 },
  { id: "hub-wf", name: "Partner hub · Whitefield", area: "Whitefield", lat: 12.9698, lng: 77.75, radiusKm: 8 },
];

export const samplePlaces: SamplePlace[] = [
  { id: "p1", label: "Koramangala 5th Block", detail: "Near campus food street", type: "other", lat: 12.9345, lng: 77.6186 },
  { id: "p2", label: "HSR Layout Sector 2", detail: "Student PG cluster", type: "hostel", lat: 12.9116, lng: 77.6446 },
  { id: "p3", label: "BTM Layout 2nd Stage", detail: "Hostels & PGs", type: "hostel", lat: 12.9166, lng: 77.6101 },
  { id: "p4", label: "Jayanagar 4th Block", detail: "Residential", type: "home", lat: 12.9299, lng: 77.5838 },
  { id: "p5", label: "Basavanagudi", detail: "College area", type: "college", lat: 12.9416, lng: 77.5750 },
  { id: "p6", label: "Malleshwaram 8th Cross", detail: "College area", type: "college", lat: 13.0031, lng: 77.5643 },
  { id: "p7", label: "Indiranagar 100 Feet Road", detail: "Residential", type: "home", lat: 12.9719, lng: 77.6412 },
  { id: "p8", label: "Whitefield ITPL Main Road", detail: "Tech park & colleges", type: "college", lat: 12.9857, lng: 77.7374 },
  { id: "p9", label: "Electronic City Phase 1", detail: "Outside current zones", type: "college", lat: 12.8452, lng: 77.6602 },
  { id: "p10", label: "Yelahanka New Town", detail: "Outside current zones", type: "college", lat: 13.1007, lng: 77.5963 },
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
