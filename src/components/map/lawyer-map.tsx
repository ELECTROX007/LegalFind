"use client";

import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from 'leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import type { Lawyer } from "@/lib/types";
import { useEffect } from "react";
import MapPin from "./map-pin";
import MapInfoWindow from "./map-infowindow";
import { renderToStaticMarkup } from 'react-dom/server';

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

const MapUpdater = ({ selectedLawyerId, lawyers }: { selectedLawyerId: number | null, lawyers: Lawyer[] }) => {
  const map = useMap();
  useEffect(() => {
    if (selectedLawyerId) {
      const lawyer = lawyers.find(l => l.id === selectedLawyerId);
      if (lawyer) {
        map.flyTo([lawyer.location.lat, lawyer.location.lng], map.getZoom(), {
          animate: true,
          duration: 0.5
        });
      }
    }
  }, [selectedLawyerId, lawyers, map]);

  return null;
}


export default function LawyerMap({
  lawyers,
  selectedLawyerId,
  onMarkerClick,
}: LawyerMapProps) {

  const selectedLawyer = lawyers.find((l) => l.id === selectedLawyerId);

  return (
    <MapContainer
      center={[28.6139, 77.209]}
      zoom={11}
      scrollWheelZoom={true}
      style={{ height: "100%", width: "100%", zIndex: 0 }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MarkerClusterGroup chunkedLoading>
          {lawyers.map((lawyer) => (
            <Marker
              key={lawyer.id}
              position={[lawyer.location.lat, lawyer.location.lng]}
              icon={createCustomIcon(lawyer, lawyer.id === selectedLawyerId)}
              eventHandlers={{
                click: () => {
                  onMarkerClick(lawyer.id);
                },
              }}
            />
          ))}
      </MarkerClusterGroup>
      
      {selectedLawyer && (
          <Popup position={[selectedLawyer.location.lat, selectedLawyer.location.lng]} autoClose={false} closeOnClick={false} onClose={() => onMarkerClick(null)}>
                <MapInfoWindow lawyer={selectedLawyer} />
          </Popup>
      )}

      <MapUpdater selectedLawyerId={selectedLawyerId} lawyers={lawyers} />
    </MapContainer>
  );
}