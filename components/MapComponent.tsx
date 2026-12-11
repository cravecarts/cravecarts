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
      <iframe
        width="100%"
        height="100%"
        frameBorder="0"
        scrolling="no"
        marginHeight={0}
        marginWidth={0}
        src={`https://maps.google.com/maps?q=24.5318,84.0044&t=k&z=16&output=embed - 0.01}%2C${lat - 0.01}%2C${lng + 0.01}%2C${lat + 0.01}&layer=mapnik&marker=${lat}%2C${lng}`}
      />
    </div>
  );
}
