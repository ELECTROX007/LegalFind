
"use client";

import React, { useEffect, useRef } from "react";
import L from 'leaflet';
import 'leaflet.markercluster';
import type { Lawyer } from "@/lib/types";
import { renderToStaticMarkup } from 'react-dom/server';
import MapPin from "./map-pin";
import MapInfoWindow from "./map-infowindow";
import { User } from "lucide-react";

interface LawyerMapProps {
  lawyers: Lawyer[];
  selectedLawyerId: number | null;
  onMarkerClick: (id: number | null) => void;
  center: [number, number];
  userLocation: [number, number] | null;
  isMapViewVisible?: boolean;
}

const createCustomIcon = (lawyer: Lawyer, isSelected: boolean) => {
    const pinHtml = renderToStaticMarkup(
        <MapPin
            isPremium={lawyer.premium}
            isVerified={lawyer.verified}
            isSelected={isSelected}
        />
    );

    return L.divIcon({
        html: pinHtml,
        className: 'bg-transparent border-none',
        iconSize: [32, 40],
        iconAnchor: [16, 40],
        popupAnchor: [0, -40]
    });
};

const createUserLocationIcon = () => {
    const pinHtml = renderToStaticMarkup(
      <div className="relative w-8 h-10" style={{ color: 'hsl(217, 89%, 61%)' }}>
        <svg viewBox="0 0 32 40" fill="currentColor" className="drop-shadow-lg">
          <path d="M16 0C7.163 0 0 7.163 0 16c0 6.642 7.162 17.065 14.774 23.476a1.5 1.5 0 002.452 0C24.838 33.065 32 22.642 32 16 32 7.163 24.837 0 16 0z" />
        </svg>
        <div className="absolute top-[7px] left-1/2 -translate-x-1/2">
          <User className="h-5 w-5 text-white" />
        </div>
      </div>
    );
    return L.divIcon({
        html: pinHtml,
        className: 'bg-transparent border-none',
        iconSize: [32, 40],
        iconAnchor: [16, 40],
    });
}

export default function LawyerMap({
  lawyers,
  selectedLawyerId,
  onMarkerClick,
  center,
  userLocation,
  isMapViewVisible,
}: LawyerMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const clusterGroup = useRef<L.MarkerClusterGroup | null>(null);
  const popupRef = useRef<L.Popup | null>(null);
  const userMarkerRef = useRef<L.Marker | null>(null);

  useEffect(() => {
    if (mapRef.current && !mapInstance.current) {
      const map = L.map(mapRef.current, {
        center: center,
        zoom: 12,
        scrollWheelZoom: true,
      });
      mapInstance.current = map;

      L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        }
      ).addTo(map);

      clusterGroup.current = L.markerClusterGroup();
      map.addLayer(clusterGroup.current);
    }
    
    // Invalidate size on re-renders to ensure it fills the container
    const map = mapInstance.current;
    if (map) {
      const timer = setTimeout(() => map.invalidateSize(), 300); // Debounce resize
      return () => clearTimeout(timer);
    }

  });

  useEffect(() => {
    if (mapInstance.current && center && isFinite(center[0]) && isFinite(center[1])) {
        const isUserLocation = userLocation && center[0] === userLocation[0] && center[1] === userLocation[1];
        const targetZoom = isUserLocation ? 14 : 12;
        mapInstance.current.flyTo(center, targetZoom, {
            animate: true,
            duration: 1.5
        });
    }
  }, [center, userLocation]);

  useEffect(() => {
    if (mapInstance.current && isMapViewVisible) {
      const timer = setTimeout(() => mapInstance.current?.invalidateSize(), 300);
      return () => clearTimeout(timer);
    }
  }, [isMapViewVisible]);


  useEffect(() => {
    const group = clusterGroup.current;
    if (group && mapInstance.current) {
        group.clearLayers();
        lawyers.forEach((lawyer) => {
            const marker = L.marker([lawyer.location.lat, lawyer.location.lng], {
              icon: createCustomIcon(lawyer, lawyer.id === selectedLawyerId),
            });
            marker.on('click', () => {
              onMarkerClick(lawyer.id);
            });
            group.addLayer(marker);
        });
    }
  }, [lawyers, selectedLawyerId, onMarkerClick]);

  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;

    if (popupRef.current) {
        map.removeLayer(popupRef.current);
        popupRef.current = null;
    }
    
    const selectedLawyer = lawyers.find((l) => l.id === selectedLawyerId);

    if (selectedLawyer) {
        const popupContent = renderToStaticMarkup(<MapInfoWindow lawyer={selectedLawyer} />);
        const popup = L.popup({ autoClose: false, closeOnClick: false, closeButton: true })
            .setLatLng([selectedLawyer.location.lat, selectedLawyer.location.lng])
            .setContent(popupContent)
            .on('remove', () => {
                onMarkerClick(null);
            });
        
        popup.openOn(map);
        popupRef.current = popup;
        
        map.flyTo([selectedLawyer.location.lat, selectedLawyer.location.lng], map.getZoom() < 14 ? 14 : map.getZoom(), {
          animate: true,
          duration: 0.5
        });

    }
  }, [selectedLawyerId, lawyers, onMarkerClick]);

  useEffect(() => {
    const map = mapInstance.current;
    if (!map) return;

    // Remove existing user marker
    if (userMarkerRef.current) {
      map.removeLayer(userMarkerRef.current);
      userMarkerRef.current = null;
    }

    if (userLocation) {
      const marker = L.marker(userLocation, {
        icon: createUserLocationIcon(),
        zIndexOffset: 1000 // Ensure user marker is on top
      }).addTo(map);
      userMarkerRef.current = marker;
    }
  }, [userLocation]);


  return <div ref={mapRef} style={{ height: "100%", width: "100%", zIndex: 0 }} />;
}
