"use client";

import { APIProvider } from "@vis.gl/react-google-maps";
import LawyerMap from "./lawyer-map";
import type { Lawyer } from "@/lib/types";

interface LawyerMapContainerProps {
  lawyers: Lawyer[];
  selectedLawyerId: number | null;
  onMarkerClick: (id: number | null) => void;
}

export default function LawyerMapContainer({
  lawyers,
  selectedLawyerId,
  onMarkerClick,
}: LawyerMapContainerProps) {
  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!apiKey) {
    return (
      <div className="flex items-center justify-center h-full bg-muted">
        <div className="text-center text-muted-foreground p-8">
          <h3 className="text-lg font-semibold">Google Maps API Key is missing</h3>
          <p className="text-sm mt-2">
            Please add your Google Maps API key to a `.env.local` file to enable the interactive map.
          </p>
          <code className="block bg-background border rounded-md px-2 py-1 mt-4 text-sm">
            NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=YOUR_API_KEY
          </code>
        </div>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey}>
      <LawyerMap
        lawyers={lawyers}
        selectedLawyerId={selectedLawyerId}
        onMarkerClick={onMarkerClick}
      />
    </APIProvider>
  );
}
