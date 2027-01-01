"use client";

import { useEffect, useRef } from "react";

export function BboxMap({
  bbox,
  onChange,
}: {
  bbox: string;
  onChange: (newBbox: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<unknown>(null);
  const rectRef = useRef<unknown>(null);

  useEffect(() => {
    let active = true;
    async function init() {
      if (!containerRef.current || mapRef.current) return;
      const L = (await import("leaflet")).default;
      if (!active || !containerRef.current) return;

      const parts = bbox.split(",").map((x) => parseFloat(x.trim()));
      const valid = parts.length === 4 && parts.every(Number.isFinite);
      const bounds: [[number, number], [number, number]] = valid
        ? [
            [parts[0], parts[1]],
            [parts[2], parts[3]],
          ]
        : [
            [13.083, 80.15],
            [13.113, 80.18],
          ];

      const map = L.map(containerRef.current).fitBounds(bounds, { padding: [20, 20] });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "© OpenStreetMap",
      }).addTo(map);

      const rect = L.rectangle(bounds, {
        color: "#10b981",
        weight: 2,
        fillOpacity: 0.15,
      }).addTo(map);

      let firstCorner: [number, number] | null = null;
      map.on("click", (e: { latlng: { lat: number; lng: number } }) => {
        if (!firstCorner) {
          firstCorner = [e.latlng.lat, e.latlng.lng];
        } else {
          const minLat = Math.min(firstCorner[0], e.latlng.lat).toFixed(4);
          const minLon = Math.min(firstCorner[1], e.latlng.lng).toFixed(4);
          const maxLat = Math.max(firstCorner[0], e.latlng.lat).toFixed(4);
          const maxLon = Math.max(firstCorner[1], e.latlng.lng).toFixed(4);
          firstCorner = null;
          const next = `${minLat},${minLon},${maxLat},${maxLon}`;
          rect.setBounds([
            [Number(minLat), Number(minLon)],
            [Number(maxLat), Number(maxLon)],
          ]);
          onChange(next);
        }
      });

      mapRef.current = map;
      rectRef.current = rect;
    }
    void init();
    return () => {
      active = false;
      if (mapRef.current && typeof (mapRef.current as { remove?: () => void }).remove === "function") {
        (mapRef.current as { remove: () => void }).remove();
        mapRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    async function syncBounds() {
      const L = (await import("leaflet")).default;
      const parts = bbox.split(",").map((x) => parseFloat(x.trim()));
      if (parts.length === 4 && parts.every(Number.isFinite) && rectRef.current && mapRef.current) {
        const b = L.latLngBounds([parts[0], parts[1]], [parts[2], parts[3]]);
        (rectRef.current as { setBounds: (x: unknown) => void }).setBounds(b);
        (mapRef.current as { fitBounds: (x: unknown, o: unknown) => void }).fitBounds(b, {
          padding: [20, 20],
        });
      }
    }
    void syncBounds();
  }, [bbox]);

  return (
    <div className="space-y-1.5">
      <div
        ref={containerRef}
        className="h-72 w-full overflow-hidden rounded-xl border border-[#E2E0DC]"
      />
      <p className="text-[11px] text-[#6E6B66]">
        Tip: Click two opposite corners on the map to draw a custom scraping bounding box, or pick an area preset.
      </p>
    </div>
  );
}
