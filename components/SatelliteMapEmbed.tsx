"use client";
import React from "react";

interface SatelliteMapEmbedProps {
  lat?: number;
  lng?: number;
  zoom?: number;
  heightClass?: string;
}

export default function SatelliteMapEmbed({
  lat = 24.5318,
  lng = 84.0044,
  zoom = 17,
  heightClass = "h-56",
}: SatelliteMapEmbedProps) {
  const htmlDoc = `<!DOCTYPE html>
<html>
<head>
<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no" />
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<style>
  html,body,#map{margin:0;padding:0;width:100%;height:100%;background:#0b132b;}
  .leaflet-control-attribution{font-size:9px!important;background:rgba(15,23,42,.7)!important;color:#94a3b8!important;}
</style>
</head>
<body>
<div id="map"></div>
<script>
  var map = L.map('map', { zoomControl: true }).setView([${lat}, ${lng}], ${zoom});
  L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    attribution: 'Satellite View'
  }).addTo(map);
  L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19
  }).addTo(map);
  L.marker([${lat}, ${lng}]).addTo(map);
</script>
</body>
</html>`;

  return (
    <div className={`w-full ${heightClass} overflow-hidden rounded-xl border border-slate-700 bg-slate-950`}>
      <iframe
        title="Satellite View Map"
        srcDoc={htmlDoc}
        className="w-full h-full border-0"
        sandbox="allow-scripts"
      />
    </div>
  );
}
