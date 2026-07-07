'use client';
import { useEffect, useRef } from 'react';

export function Map({
  lat = -0.607,
  lng = 30.654,
  zoom = 13,
  height = 160,
  markers = [],
}: {
  lat?: number; lng?: number; zoom?: number; height?: number;
  markers?: {lat:number,lng:number,label?:string}[]
}) {
  const ref = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);

  useEffect(()=>{
    let cancelled = false;
    (async ()=>{
      const L = (await import('leaflet')).default;
      // fix default icon paths for Next
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });
      if(cancelled || !ref.current || mapRef.current) return;
      const map = L.map(ref.current, { zoomControl: false, attributionControl: true }).setView([lat, lng], zoom);
      mapRef.current = map;
      L.tileLayer(process.env.NEXT_PUBLIC_MAPS_TILES || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap'
      }).addTo(map);
      L.marker([lat, lng]).addTo(map);
      markers.forEach(m=> L.marker([m.lat, m.lng]).addTo(map).bindPopup(m.label||''));
      setTimeout(()=> map.invalidateSize(), 200);
    })();
    return ()=> { cancelled = true; if(mapRef.current){ mapRef.current.remove(); mapRef.current=null; } };
  }, [lat, lng, zoom, JSON.stringify(markers)]);

  return (
    <>
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <div ref={ref} style={{ height, width:'100%', borderRadius:14 }} className="border border-[#cbe9d6] bg-[#e8f7ee] z-0" />
    </>
  );
}
