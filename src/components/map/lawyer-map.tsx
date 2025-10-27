"use client";

import { Map, AdvancedMarker, InfoWindow, useMap } from "@vis.gl/react-google-maps";
import type { Lawyer } from "@/lib/types";
import { useEffect, useRef } from "react";
import { MarkerClusterer } from "@googlemaps/markerclusterer";
import MapPin from "./map-pin";
import MapInfoWindow from "./map-infowindow";

interface LawyerMapProps {
  lawyers: Lawyer[];
  selectedLawyerId: number | null;
  onMarkerClick: (id: number | null) => void;
}

export default function LawyerMap({
  lawyers,
  selectedLawyerId,
  onMarkerClick,
}: LawyerMapProps) {
  const map = useMap();
  const markersRef = useRef<{ [key: string]: google.maps.marker.AdvancedMarkerElement }>({});
  const clustererRef = useRef<MarkerClusterer | null>(null);

  useEffect(() => {
    if (!map) return;
    if (!clustererRef.current) {
      clustererRef.current = new MarkerClusterer({ map });
    }
  }, [map]);

  useEffect(() => {
    if(clustererRef.current) {
        clustererRef.current.clearMarkers();
        const markers = Object.values(markersRef.current);
        if(markers.length > 0) {
            clustererRef.current.addMarkers(markers);
        }
    }
  }, [lawyers]);

  const selectedLawyer = lawyers.find((l) => l.id === selectedLawyerId);

  return (
    <Map
      mapId="legalfind-map"
      style={{ width: "100%", height: "100%" }}
      defaultCenter={{ lat: 28.6139, lng: 77.209 }}
      defaultZoom={11}
      gestureHandling={"greedy"}
      disableDefaultUI={true}
    >
      {lawyers.map((lawyer) => (
        <AdvancedMarker
          key={lawyer.id}
          position={lawyer.location}
          onClick={() => onMarkerClick(lawyer.id)}
          ref={(marker) => {
            if (marker) {
              markersRef.current[lawyer.id] = marker;
            } else {
              delete markersRef.current[lawyer.id];
            }
          }}
        >
          <MapPin
            isPremium={lawyer.premium}
            isVerified={lawyer.verified}
            isSelected={lawyer.id === selectedLawyerId}
          />
        </AdvancedMarker>
      ))}

      {selectedLawyer && (
        <InfoWindow
          position={selectedLawyer.location}
          onCloseClick={() => onMarkerClick(null)}
          minWidth={250}
        >
          <MapInfoWindow lawyer={selectedLawyer} />
        </InfoWindow>
      )}
    </Map>
  );
}
