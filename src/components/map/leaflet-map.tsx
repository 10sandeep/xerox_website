"use client";

/**
 * Leaflet + OpenStreetMap implementation.
 * TODO(google-maps): add a sibling `google-map.tsx` with the same props using
 * @vis.gl/react-google-maps, and choose it in location-map.tsx when
 * integrations.googleMaps is true.
 */
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect } from "react";
import { Circle, CircleMarker, MapContainer, Marker, TileLayer, Tooltip, useMap, useMapEvents } from "react-leaflet";
import { hubBounds, partnerHubs, type LatLng } from "@/lib/data/coverage";

export interface MapProps {
  value: LatLng | null;
  onPick?: (p: LatLng) => void;
  showZones?: boolean;
  className?: string;
}

const pinIcon = L.divIcon({
  className: "",
  html: `<svg width="34" height="44" viewBox="0 0 34 44" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(3px 3px 0 #000)"><path d="M17 1C8.2 1 1 8.1 1 16.9 1 28.6 17 43 17 43s16-14.4 16-26.1C33 8.1 25.8 1 17 1Z" fill="#88aaee" stroke="#000" stroke-width="2.5"/><circle cx="17" cy="17" r="6" fill="#fff" stroke="#000" stroke-width="2"/></svg>`,
  iconSize: [34, 44],
  iconAnchor: [17, 43],
});

function ClickHandler({ onPick }: { onPick?: (p: LatLng) => void }) {
  useMapEvents({
    click(e) {
      onPick?.({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
}

function FlyTo({ value }: { value: LatLng | null }) {
  const map = useMap();
  useEffect(() => {
    if (value) map.flyTo([value.lat, value.lng], Math.max(map.getZoom(), 14), { duration: 0.6 });
  }, [value?.lat, value?.lng]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export default function LeafletMap({ value, onPick, showZones = true, className }: MapProps) {
  return (
    <MapContainer
      bounds={hubBounds()}
      boundsOptions={{ padding: [16, 16] }}
      scrollWheelZoom={false}
      className={className}
      style={{ height: "100%", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {showZones &&
        partnerHubs.map((h) => (
          <Circle
            key={h.id}
            center={[h.lat, h.lng]}
            radius={h.radiusKm * 1000}
            pathOptions={{ color: "#000", weight: 2, fillColor: "#88aaee", fillOpacity: 0.18 }}
          />
        ))}
      {showZones &&
        partnerHubs.map((h) => (
          <CircleMarker
            key={`${h.id}-dot`}
            center={[h.lat, h.lng]}
            radius={5}
            pathOptions={{ color: "#000", weight: 2, fillColor: "#88aaee", fillOpacity: 1 }}
          >
            <Tooltip direction="top" offset={[0, -4]}>
              {h.name}
            </Tooltip>
          </CircleMarker>
        ))}
      {value && (
        <Marker
          position={[value.lat, value.lng]}
          icon={pinIcon}
          draggable={Boolean(onPick)}
          eventHandlers={{
            dragend(e) {
              const ll = (e.target as L.Marker).getLatLng();
              onPick?.({ lat: ll.lat, lng: ll.lng });
            },
          }}
        />
      )}
      <ClickHandler onPick={onPick} />
      <FlyTo value={value} />
    </MapContainer>
  );
}
