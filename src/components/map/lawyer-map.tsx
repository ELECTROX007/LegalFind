"use client";

import React, { useEffect, useRef } from "react";
import L from 'leaflet';
import 'leaflet.markercluster';
import type { Lawyer } from "@/lib/types";
import { renderToStaticMarkup } from 'react-dom/server';
import MapPin from "./map-pin";
import MapInfoWindow from "./map-infowindow";

interface LawyerMapProps {
  lawyers: Lawyer[];
  selectedLawyerId: number | null;
  onMarkerClick: (id: number | null) => void;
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

export default function LawyerMap({
  lawyers,
  selectedLawyerId,
  onMarkerClick,
}: LawyerMapProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<L.Map | null>(null);
  const clusterGroup = useRef<L.MarkerClusterGroup | null>(null);
  const popupRef = useRef<L.Popup | null>(null);

  useEffect(() => {
    if (mapRef.current && !mapInstance.current) {
      // Initialize map only once
      const map = L.map(mapRef.current, {
        center: [28.6139, 77.209],
        zoom: 11,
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
    
    return () => {
      // Cleanup on component unmount
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  useEffect(() => {
    // Handle lawyer markers
    const group = clusterGroup.current;
    if (group) {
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

    // Remove existing popup if any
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
        
        map.flyTo([selectedLawyer.location.lat, selectedLawyer.location.lng], map.getZoom(), {
          animate: true,
          duration: 0.5
        });

    }
  }, [selectedLawyerId, lawyers, onMarkerClick]);


  return <div ref={mapRef} style={{ height: "100%", width: "100%", zIndex: 0 }} />;
}
