/**
 * Place search / reverse geocoding.
 *
 * Current: searches the sample place list, then falls back to OpenStreetMap
 * Nominatim (bounded to the launch city) for free-text queries.
 * TODO(google-maps): when NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is set, switch to the
 * Places Autocomplete (New) + Geocoding APIs and swap the Leaflet map for
 * @vis.gl/react-google-maps in components/map/location-map.tsx.
 */
import { REGION, samplePlaces, type SamplePlace } from "@/lib/data/coverage";

export interface PlaceResult {
  id: string;
  label: string;
  detail: string;
  lat: number;
  lng: number;
  type?: SamplePlace["type"];
}

// Search is limited to the launch region (left, top, right, bottom)
const VIEWBOX = REGION.viewbox;

export async function searchPlaces(query: string, signal?: AbortSignal): Promise<PlaceResult[]> {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  const local = samplePlaces
    .filter((p) => p.label.toLowerCase().includes(q) || p.detail.toLowerCase().includes(q))
    .map((p) => ({ ...p }));
  if (local.length >= 3 || q.length < 4) return local;

  try {
    const url =
      `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&countrycodes=in&bounded=1` +
      `&viewbox=${VIEWBOX}&q=${encodeURIComponent(query)}`;
    const res = await fetch(url, { signal, headers: { Accept: "application/json" } });
    if (!res.ok) return local;
    const data = (await res.json()) as { place_id: number; display_name: string; lat: string; lon: string }[];
    const remote = data.map((d) => {
      const [first, ...rest] = d.display_name.split(",");
      return {
        id: `osm-${d.place_id}`,
        label: first.trim(),
        detail: rest.slice(0, 3).join(",").trim(),
        lat: Number(d.lat),
        lng: Number(d.lon),
      };
    });
    return [...local, ...remote].slice(0, 6);
  } catch {
    return local;
  }
}
