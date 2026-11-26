"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { Layers, MapPin } from "lucide-react";
import { getHistoricalBordersGeoJson } from "@/lib/borders/historicalBorders";
import { COUNTRY_META, TRANSLATIONS } from "@/lib/i18n/translations";
import type { GeocodeResult, HistoricalBorderMatch, Locale } from "@/lib/types";

interface HistoricalMapProps {
  locale: Locale;
  coordinates: GeocodeResult | null;
  borders: HistoricalBorderMatch[];
}

export default function HistoricalMap({
  locale,
  coordinates,
  borders,
}: HistoricalMapProps) {
  const t = TRANSLATIONS[locale];
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const borderLayerRef = useRef<L.GeoJSON | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const [showBorders, setShowBorders] = useState(true);

  const geoJson = useMemo(() => getHistoricalBordersGeoJson(), []);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const initialCenter: [number, number] = coordinates
      ? [coordinates.lat, coordinates.lon]
      : [49.0, 27.0];

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: coordinates ? 6 : 4,
      zoomControl: true,
      attributionControl: false,
    });

    L.tileLayer(
      "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
      {
        maxZoom: 18,
      }
    ).addTo(map);

    mapRef.current = map;
    markerLayerRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
      borderLayerRef.current = null;
      markerLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update historical border GeoJSON layer
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (borderLayerRef.current) {
      borderLayerRef.current.remove();
      borderLayerRef.current = null;
    }

    if (!showBorders) return;

    const matchedIds = new Set(borders.map((b) => b.id));

    const layer = L.geoJSON(geoJson, {
      style: (feature) => {
        const props = feature?.properties as {
          id?: string;
          color?: string;
        };
        const isHit = props?.id ? matchedIds.has(props.id as HistoricalBorderMatch["id"]) : false;
        return {
          color: props?.color ?? "#10b981",
          weight: isHit ? 2.5 : 1,
          opacity: isHit ? 0.95 : 0.4,
          fillColor: props?.color ?? "#10b981",
          fillOpacity: isHit ? 0.25 : 0.06,
          dashArray: isHit ? undefined : "4 4",
        };
      },
      onEachFeature: (feature, fLayer) => {
        const props = feature.properties as {
          era?: string;
          nameEn?: string;
          nameRu?: string;
          nameUk?: string;
        };
        const name =
          locale === "ru"
            ? props.nameRu
            : locale === "uk"
              ? props.nameUk
              : props.nameEn;
        fLayer.bindPopup(
          `<div style="font-family:sans-serif;font-size:12px;color:#0f172a;"><strong>${name ?? ""}</strong><br/><span>${props.era ?? ""}</span></div>`
        );
      },
    }).addTo(map);

    borderLayerRef.current = layer;
  }, [borders, geoJson, locale, showBorders]);

  // Update pin marker & pan smoothly
  useEffect(() => {
    const map = mapRef.current;
    const markerGroup = markerLayerRef.current;
    if (!map || !markerGroup) return;

    markerGroup.clearLayers();
    if (!coordinates) return;

    const icon = L.divIcon({
      className: "custom-radar-pin",
      html: `<div style="position:relative;width:22px;height:22px;display:flex;align-items:center;justify-content:center;">
        <span class="radar-ping-ring" style="position:absolute;inset:0;border-radius:9999px;background:rgba(16,185,129,0.5);"></span>
        <span style="width:12px;height:12px;border-radius:9999px;background:#10b981;border:2px solid #ffffff;box-shadow:0 0 12px #10b981;"></span>
      </div>`,
      iconSize: [22, 22],
      iconAnchor: [11, 11],
    });

    const marker = L.marker([coordinates.lat, coordinates.lon], { icon }).addTo(
      markerGroup
    );
    marker.bindPopup(
      `<div style="font-family:sans-serif;font-size:12px;color:#0f172a;"><strong>${coordinates.displayName}</strong></div>`
    );

    map.flyTo([coordinates.lat, coordinates.lon], 6, { duration: 1.0 });
  }, [coordinates]);

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-950/90 p-4 shadow-xl">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="flex items-center gap-2 text-base font-bold text-white">
            <MapPin className="h-4 w-4 text-emerald-400" />
            {t.mapTitle}
          </h3>
          <p className="text-xs text-slate-400">{t.mapSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={() => setShowBorders((v) => !v)}
          className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
            showBorders
              ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
              : "border-slate-700 bg-slate-900 text-slate-400"
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          {t.toggleBorders}
        </button>
      </div>

      <div
        ref={containerRef}
        className="h-72 w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-900 sm:h-80"
      />

      {/* Matched Border Pills */}
      <div className="mt-3 flex flex-wrap gap-2">
        {borders.length === 0 ? (
          <p className="text-xs text-slate-400">{t.noBordersHit}</p>
        ) : (
          borders.map((b) => {
            const meta = COUNTRY_META[b.country];
            return (
              <div
                key={b.id}
                className="flex items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/90 px-3 py-1.5 text-xs"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: b.color }}
                />
                <span>{meta.flag}</span>
                <span className="font-semibold text-white">{b.name[locale]}</span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                  {b.era}
                </span>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
