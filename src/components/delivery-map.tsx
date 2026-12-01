"use client";

import { useEffect, useRef, useState } from "react";
import "leaflet/dist/leaflet.css";
import type { Map as LeafletMap, Marker } from "leaflet";

export type MapCity = {
  id: number;
  name: string;
  region: "israel" | "jerusalem" | "west_bank";
  lat: number;
  lng: number;
  fee: number | null;
  showOnMap: boolean;
  /** where the permanent label sits relative to the pin; "none" = pin only (too close to a neighbour) */
  labelDir: "top" | "bottom" | "left" | "right" | "none";
  major: boolean;
};

type Labels = {
  title: string;
  lead: string;
  israel: string;
  jerusalem: string;
  westBank: string;
  feeVaries: string;
  free: string;
};

// Basemaps without text labels: we print our own labels in the page's language and typeface.
const TILES = {
  light: "https://{s}.basemaps.cartocdn.com/light_nolabels/{z}/{x}/{y}{r}.png",
  dark: "https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png",
};
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';

/*
  One real map (OpenStreetMap data via CARTO tiles), real coordinates, no boundaries drawn by us.
  Full-bleed; the message panel floats over the Mediterranean (west), so it never hides a city.
*/
export function DeliveryMap({
  cities,
  fees,
  labels,
}: {
  cities: MapCity[];
  fees: { israel: number; jerusalem: number };
  labels: Labels;
}) {
  const el = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const markers = useRef(new Map<number, Marker>());
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    let observer: MutationObserver | null = null;
    let onResize: (() => void) | null = null;
    (async () => {
      const L = await import("leaflet");
      if (cancelled || !el.current || map.current) return;
      const isDark = () => document.documentElement.classList.contains("dark");
      const m = L.map(el.current, {
        zoomSnap: 0.25,
        minZoom: 7,
        maxZoom: 13,
        scrollWheelZoom: false,
        dragging: !L.Browser.mobile,
        touchZoom: true,
        zoomControl: false,
        attributionControl: true,
      });
      L.control.zoom({ position: "bottomright" }).addTo(m);
      const tiles = L.tileLayer(isDark() ? TILES.dark : TILES.light, { attribution: ATTRIBUTION, subdomains: "abcd" }).addTo(m);
      observer = new MutationObserver(() => tiles.setUrl(isDark() ? TILES.dark : TILES.light));
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

      const shown = cities.filter((c) => c.showOnMap);
      const small = window.innerWidth < 640; // phones: permanent labels for the main cities only
      for (const c of shown) {
        const icon = L.divIcon({
          className: "",
          html: `<span class="mp-pin mp-pin--${c.region}${c.major ? " mp-pin--major" : ""}" aria-hidden="true"></span>`,
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        });
        const mk = L.marker([c.lat, c.lng], { icon, title: c.name, keyboard: true, riseOnHover: true }).addTo(m);
        const offsets = { top: [0, -10], bottom: [0, 10], left: [-10, 0], right: [10, 0] } as const;
        const dir = c.labelDir === "none" ? "top" : c.labelDir;
        mk.bindTooltip(c.name, {
          permanent: c.labelDir !== "none" && (!small || c.major),
          direction: dir,
          offset: offsets[dir] as [number, number],
          className: `mp-label${c.major ? " mp-label--major" : ""}${c.region === "jerusalem" ? " mp-label--jlm" : ""}`,
        });
        mk.on("click", () => setActive(c.id));
        markers.current.set(c.id, mk);
      }

      // Frame the delivery area (Eilat sits far south — reachable in the list, not part of the frame).
      const framed = shown.filter((c) => c.lat > 30);
      const bounds = L.latLngBounds(framed.map((c) => [c.lat, c.lng] as [number, number]));
      const fit = () => {
        const wide = window.innerWidth >= 1024;
        const panelW = wide && panel.current ? panel.current.offsetWidth + 64 : 24;
        m.fitBounds(bounds, { paddingTopLeft: [panelW, 56], paddingBottomRight: [56, 56], maxZoom: 9.5 });
      };
      fit();
      onResize = fit;
      window.addEventListener("resize", fit);
      map.current = m;
    })();
    return () => {
      cancelled = true;
      observer?.disconnect();
      if (onResize) window.removeEventListener("resize", onResize);
      map.current?.remove();
      map.current = null;
      markers.current.clear();
    };
  }, [cities]);

  const focus = (c: MapCity) => {
    setActive(c.id);
    map.current?.flyTo([c.lat, c.lng], 11, { duration: 0.9 });
    const mk = markers.current.get(c.id);
    if (mk && !mk.getTooltip()?.options.permanent) mk.openTooltip();
  };

  const groups: { region: MapCity["region"]; title: string; fee: string }[] = [
    { region: "jerusalem", title: labels.jerusalem, fee: `${fees.jerusalem} ₪` },
    { region: "west_bank", title: labels.westBank, fee: labels.feeVaries },
    { region: "israel", title: labels.israel, fee: `${fees.israel} ₪` },
  ];

  return (
    <div className="relative">
      <div
        ref={el}
        className="relative z-0 h-[62vh] min-h-[26rem] w-full sm:h-[72vh] lg:h-[88vh] lg:max-h-[60rem]"
        role="region"
        aria-label={labels.title}
      />

      {/* message panel — floats over the sea on large screens, sits under the map on small ones.
          Positioned physically on the left (west), independent of reading direction. */}
      <div
        ref={panel}
        className="relative z-10 bg-paper px-4 py-10 sm:px-10 lg:absolute lg:inset-y-8 lg:left-16 lg:w-[27rem] lg:overflow-y-auto lg:rounded-3xl lg:border lg:border-hairline lg:bg-paper/92 lg:p-9 lg:shadow-[0_30px_80px_-30px_rgba(0,0,0,.35)] lg:backdrop-blur-xl"
      >
        <h2 id="delivery-title" className="t-h2 text-ink">
          {labels.title}
        </h2>
        <p className="t-lead mt-4 text-graphite">{labels.lead}</p>

        <div className="mt-8 space-y-6">
          {groups.map((g) => {
            const list = cities.filter((c) => c.region === g.region);
            return (
              <div key={g.region} className="border-t border-hairline pt-5">
                <div className="flex items-center justify-between gap-4">
                  <h3 className="t-h3 flex items-center gap-2.5 text-ink">
                    <span className={`mp-pin mp-pin--${g.region} inline-block`} aria-hidden />
                    {g.title}
                  </h3>
                  <span className="t-price text-ink" dir="ltr">
                    {g.fee}
                  </span>
                </div>
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {list.map((c) => (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => focus(c)}
                        className={`t-small rounded-full border px-3 py-1 transition ${
                          active === c.id
                            ? "border-ink bg-ink text-paper"
                            : "border-hairline text-graphite hover:border-ink hover:text-ink"
                        }`}
                      >
                        {c.name}
                        {g.region === "west_bank" && c.fee !== null && (
                          <span dir="ltr" className="ms-1.5 opacity-70">
                            {c.fee} ₪
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        <p className="t-ui mt-7 rounded-full bg-plus px-5 py-3 text-center font-semibold text-white">{labels.free}</p>
      </div>
    </div>
  );
}
