import SatelliteMapEmbed from "@/components/SatelliteMapEmbed";
'use client';

import { useEffect, useState } from 'react';

interface MapComponentProps {
  lat: number;
  lng: number;
}

export default function MapComponent({ lat, lng }: MapComponentProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) return <div className="h-64 bg-slate-900 rounded-xl animate-pulse" />;

  return (
    <div className="h-64 w-full rounded-xl overflow-hidden border border-slate-800 bg-slate-900 relative flex items-center justify-center">
      <SatelliteMapEmbed lat={24.5318} lng={84.0044} zoom={17} heightClass="h-56" />
    </div>
  );
}
