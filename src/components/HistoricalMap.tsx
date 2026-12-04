"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useMemo, useRef, useState } from "react";
import L from "leaflet";
import { Layers, MapPin } from "lucide-react";
import { getHistoricalBordersGeoJson } from "@/lib/borders/historicalBorders";
import { ONBOARDING_TRANSLATIONS } from "@/lib/i18n/onboardingTranslations";
import { COUNTRY_META, TRANSLATIONS } from "@/lib/i18n/translations";
import type { GeocodedMapPlace, UserIntent } from "@/lib/tree/treeTypes";
import type {
  GeocodeResult,
  HistoricalBorderMatch,
  Locale,
} from "@/lib/types";

interface HistoricalMapProps {
  locale: Locale;
  coordinates?: GeocodeResult | null;
  borders?: HistoricalBorderMatch[];
  places?: GeocodedMapPlace[];
  matchedBorderIds?: string[];
  intent?: UserIntent;
  theme?: "light" | "dark";
}

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export default function HistoricalMap({
  locale,
  coordinates = null,
  borders = [],
  places = [],
  matchedBorderIds = [],
  intent = "citizenship",
  theme = "dark",
}: HistoricalMapProps) {
  const t = TRANSLATIONS[locale];
  const fv = ONBOARDING_TRANSLATIONS[locale].freeValue;
  const isLight = theme === "light";

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const borderLayerRef = useRef<L.GeoJSON | null>(null);
  const markerLayerRef = useRef<L.LayerGroup | null>(null);
  const [showBorders, setShowBorders] = useState(true);

  const geoJson = useMemo(() => getHistoricalBordersGeoJson(), []);

  const allHitBorderIds = useMemo(() => {
    const ids = new Set<string>(matchedBorderIds);
    for (const b of borders) ids.add(b.id);
    for (const p of places) {
      for (const id of p.matchedBorderIds) ids.add(id);
    }
    return ids;
  }, [borders, matchedBorderIds, places]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const firstPlace = places[0];
    const initialCenter: [number, number] = firstPlace
      ? [firstPlace.lat, firstPlace.lon]
      : coordinates
        ? [coordinates.lat, coordinates.lon]
        : [50.0, 26.0];

    const map = L.map(containerRef.current, {
      center: initialCenter,
      zoom: firstPlace || coordinates ? 5 : 4,
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: false,
    });

    const tileUrl = isLight
      ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"
      : "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";

    L.tileLayer(tileUrl, {
      maxZoom: 18,
      attribution: isLight ? "Tiles © Esri" : "",
    }).addTo(map);

    mapRef.current = map;
    markerLayerRef.current = L.layerGroup().addTo(map);

    return () => {
      map.remove();
      mapRef.current = null;
      borderLayerRef.current = null;
      markerLayerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLight]);

  // Update historical border GeoJSON layer
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (borderLayerRef.current) {
      borderLayerRef.current.remove();
      borderLayerRef.current = null;
    }

    if (!showBorders) return;

    const layer = L.geoJSON(geoJson, {
      style: (feature) => {
        const props = feature?.properties as {
          id?: string;
          color?: string;
        };
        const isHit = props?.id ? allHitBorderIds.has(props.id) : false;
        return {
          color: props?.color ?? "#2A6F4E",
          weight: isHit ? 2.5 : 1,
          opacity: isHit ? 0.9 : isLight ? 0.35 : 0.4,
          fillColor: props?.color ?? "#2A6F4E",
          fillOpacity: isHit ? (isLight ? 0.18 : 0.25) : isLight ? 0.04 : 0.06,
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
          `<div style="font-family:sans-serif;font-size:12px;color:#172B4D;"><strong>${escapeHtml(name ?? "")}</strong><br/><span style="color:#64748b;">${escapeHtml(props.era ?? "")}</span></div>`
        );
      },
    }).addTo(map);

    borderLayerRef.current = layer;
  }, [allHitBorderIds, geoJson, isLight, locale, showBorders]);

  // Update markers & fit bounds across all ancestor + archive lead pins
  useEffect(() => {
    const map = mapRef.current;
    const markerGroup = markerLayerRef.current;
    if (!map || !markerGroup) return;

    markerGroup.clearLayers();

    if (places.length > 0) {
      const boundsPoints: [number, number][] = [];

      for (const p of places) {
        const isAncestor = p.kind === "ancestor";
        const pinBg = isAncestor ? "#172B4D" : "#2A6F4E";
        const ringBg = isAncestor
          ? "rgba(184, 135, 59, 0.45)"
          : "rgba(42, 111, 78, 0.35)";

        const icon = L.divIcon({
          className: "custom-radar-pin",
          html: `<div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;">
            <span style="position:absolute;inset:0;border-radius:9999px;background:${ringBg};"></span>
            <span style="width:13px;height:13px;border-radius:9999px;background:${pinBg};border:2.5px solid #ffffff;box-shadow:0 2px 8px rgba(15,23,42,0.35);"></span>
          </div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const countryTag = p.country
          ? `${COUNTRY_META[p.country].flag} ${COUNTRY_META[p.country].names[locale]}`
          : "";
        const kindLabel = isAncestor ? fv.legendAncestor : fv.legendArchiveLead;

        const popupHtml = `<div style="font-family:sans-serif;font-size:12px;color:#172B4D;max-width:220px;line-height:1.4;">
          <div style="font-size:10px;font-weight:700;text-transform:uppercase;color:${pinBg};margin-bottom:2px;">${escapeHtml(kindLabel)}</div>
          <div style="font-weight:700;">${escapeHtml(p.label)}</div>
          <div style="color:#475569;margin-top:2px;">📍 ${escapeHtml(p.place)}${p.birthYear ? ` (${escapeHtml(p.birthYear)})` : ""}</div>
          ${countryTag ? `<div style="margin-top:4px;font-weight:600;color:#8A6120;">${escapeHtml(countryTag)}</div>` : ""}
          ${p.note ? `<div style="margin-top:3px;font-size:11px;color:#64748b;">${escapeHtml(p.note)}</div>` : ""}
        </div>`;

        L.marker([p.lat, p.lon], { icon })
          .bindPopup(popupHtml)
          .addTo(markerGroup);

        boundsPoints.push([p.lat, p.lon]);
      }

      if (boundsPoints.length === 1) {
        map.setView(boundsPoints[0], 6);
      } else if (boundsPoints.length > 1) {
        map.fitBounds(L.latLngBounds(boundsPoints), {
          padding: [42, 42],
          maxZoom: 7,
        });
      }
      return;
    }

    // Legacy single-coordinate fallback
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
      `<div style="font-family:sans-serif;font-size:12px;color:#0f172a;"><strong>${escapeHtml(coordinates.displayName)}</strong></div>`
    );

    map.flyTo([coordinates.lat, coordinates.lon], 6, { duration: 1.0 });
  }, [coordinates, fv.legendAncestor, fv.legendArchiveLead, locale, places]);

  if (isLight) {
    const hasAncestors = places.some((p) => p.kind === "ancestor");
    const hasArchiveLeads = places.some((p) => p.kind === "archive_lead");

    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-2 text-base font-bold text-[#172B4D] sm:text-lg">
              <MapPin className="h-4 w-4 text-[#2A6F4E]" aria-hidden="true" />
              <span>{fv.mapTitle}</span>
            </h3>
            <p className="mt-0.5 text-xs leading-relaxed text-slate-600">
              {intent === "genealogy"
                ? fv.mapSubGenealogy
                : fv.mapSubCitizenship}
            </p>
          </div>

          <button
            type="button"
            aria-pressed={showBorders}
            onClick={() => setShowBorders((v) => !v)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
              showBorders
                ? "border-[#2A6F4E]/40 bg-[#EEF7F2] text-[#1E4F38]"
                : "border-stone-200 bg-[#F8F7F4] text-slate-600"
            }`}
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{fv.toggleBordersBtn}</span>
          </button>
        </div>

        <div
          ref={containerRef}
          className="relative z-0 isolate h-72 w-full overflow-hidden rounded-xl border border-stone-200 bg-[#F2F0EA] sm:h-80"
        />

        {/* Map Legend */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] font-medium text-slate-600">
          {hasAncestors && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#172B4D] ring-2 ring-[#B8873B]/40" />
              <span>{fv.legendAncestor}</span>
            </span>
          )}
          {hasArchiveLeads && (
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#2A6F4E] ring-2 ring-[#2A6F4E]/30" />
              <span>{fv.legendArchiveLead}</span>
            </span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-4 rounded-xs border border-[#B8873B] bg-[#B8873B]/20" />
            <span>{fv.legendBorders}</span>
          </span>
        </div>
      </div>
    );
  }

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
        className="relative z-0 isolate h-72 w-full overflow-hidden rounded-xl border border-slate-800 bg-slate-900 sm:h-80"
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
                <span className="font-semibold text-white">
                  {b.name[locale]}
                </span>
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
