"use client";

import dynamic from 'next/dynamic';
import type { Lawyer } from "@/lib/types";

// Dynamically import the map to prevent SSR issues with Leaflet
const LawyerMap = dynamic(() => import("./lawyer-map"), {
  ssr: false,
  loading: () => <div className="h-full w-full bg-muted animate-pulse" />
});

interface LawyerMapContainerProps {
  lawyers: Lawyer[];
  selectedLawyerId: number | null;
  onMarkerClick: (id: number | null) => void;
  center: [number, number];
  userLocation: [number, number] | null;
}

export default function LawyerMapContainer({
  lawyers,
  selectedLawyerId,
  onMarkerClick,
  center,
  userLocation,
}: LawyerMapContainerProps) {

  return (
      <LawyerMap
        lawyers={lawyers}
        selectedLawyerId={selectedLawyerId}
        onMarkerClick={onMarkerClick}
        center={center}
        userLocation={userLocation}
      />
  );
}
