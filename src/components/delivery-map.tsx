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
};

type Labels = {
  israel: string;
  jerusalem: string;
  westBank: string;
  feeVaries: string;
  free: string;
};

const TILES = {
  light: "https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png",
  dark: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
};
const ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

/** Map markers only — the map provider's own basemap draws geography; we add no boundaries of our own. */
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
  const map = useRef<LeafletMap | null>(null);
  const markers = useRef(new Map<number, Marker>());
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    let cancelled = false;
    let observer: MutationObserver | null = null;
    (async () => {
      const L = await import("leaflet");
      if (cancelled || !el.current || map.current) return;
      const isDark = () => document.documentElement.classList.contains("dark");
      const m = L.map(el.current, {
        center: [31.75, 35.05],
        zoom: 8,
        minZoom: 7,
        maxZoom: 12,
        scrollWheelZoom: false,
        dragging: !L.Browser.mobile,
        zoomControl: true,
        attributionControl: true,
      });
      const tiles = L.tileLayer(isDark() ? TILES.dark : TILES.light, { attribution: ATTRIBUTION, subdomains: "abcd" }).addTo(m);
      observer = new MutationObserver(() => tiles.setUrl(isDark() ? TILES.dark : TILES.light));
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

      for (const c of cities.filter((c) => c.showOnMap)) {
        const icon = L.divIcon({
          className: "",
          html: `<span class="mp-pin mp-pin--${c.region}" aria-hidden="true"></span>`,
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        });
        const mk = L.marker([c.lat, c.lng], { icon, title: c.name, keyboard: true })
          .addTo(m)
          .bindTooltip(c.name, { direction: "top", offset: [0, -8], className: "mp-tip" });
        mk.on("click", () => setActive(c.id));
        markers.current.set(c.id, mk);
      }
      map.current = m;
    })();
    return () => {
      cancelled = true;
      observer?.disconnect();
      map.current?.remove();
      map.current = null;
      markers.current.clear();
    };
  }, [cities]);

  const focus = (c: MapCity) => {
    setActive(c.id);
    map.current?.flyTo([c.lat, c.lng], 10, { duration: 0.8 });
    markers.current.get(c.id)?.openTooltip();
  };

  const groups: { region: MapCity["region"]; title: string; fee: string }[] = [
    { region: "israel", title: labels.israel, fee: `${fees.israel} ₪` },
    { region: "jerusalem", title: labels.jerusalem, fee: `${fees.jerusalem} ₪` },
    { region: "west_bank", title: labels.westBank, fee: labels.feeVaries },
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <div
        ref={el}
        className="relative z-0 h-[26rem] overflow-hidden border border-hairline sm:h-[34rem] lg:order-2 lg:col-span-7 lg:h-[40rem]"
        role="region"
        aria-label={`${labels.israel}, ${labels.jerusalem}, ${labels.westBank}`}
      />
      <div className="lg:order-1 lg:col-span-5">
        {groups.map((g) => {
          const list = cities.filter((c) => c.region === g.region);
          return (
            <div key={g.region} className="border-t border-hairline py-5 first:border-t-0 first:pt-0">
              <div className="flex items-baseline justify-between gap-4">
                <h3 className="flex items-center gap-2.5 font-display text-2xl text-ink">
                  <span className={`mp-pin mp-pin--${g.region} inline-block`} aria-hidden />
                  {g.title}
                </h3>
                <span className="font-semibold text-ink" dir="ltr">
                  {g.fee}
                </span>
              </div>
              <ul className="mt-3 flex flex-wrap gap-x-1 gap-y-1.5">
                {list.map((c) => (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => focus(c)}
                      className={`rounded-full px-2.5 py-1 text-sm transition ${
                        active === c.id ? "bg-ink text-paper" : "text-graphite hover:bg-ink/5 hover:text-ink"
                      }`}
                    >
                      {c.name}
                      {g.region === "west_bank" && c.fee !== null && <span dir="ltr" className="ms-1.5 opacity-70">{c.fee} ₪</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
        <p className="mt-4 rounded-full bg-plus/10 px-4 py-2.5 text-center text-sm font-medium text-ink">{labels.free}</p>
      </div>
    </div>
  );
}
