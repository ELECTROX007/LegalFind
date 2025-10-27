"use client";

import { MapContainer, TileLayer, Popup, useMap } from "react-leaflet";
import L from 'leaflet';
import 'leaflet.markercluster';
import type { Lawyer } from "@/lib/types";
import React, { useEffect, useRef } from "react";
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

const MarkerCluster = ({ lawyers, selectedLawyerId, onMarkerClick }: Omit<LawyerMapProps, 'center' | 'zoom'>) => {
  const map = useMap();
  const clusterGroupRef = useRef<L.MarkerClusterGroup | null>(null);

  useEffect(() => {
    if (!map) return;
    
    clusterGroupRef.current = L.markerClusterGroup();
    map.addLayer(clusterGroupRef.current);

    return () => {
      if (clusterGroupRef.current) {
        map.removeLayer(clusterGroupRef.current);
        clusterGroupRef.current = null;
      }
    };
  }, [map]);

  useEffect(() => {
    if (clusterGroupRef.current) {
      clusterGroupRef.current.clearLayers();
      lawyers.forEach((lawyer) => {
        const marker = L.marker([lawyer.location.lat, lawyer.location.lng], {
          icon: createCustomIcon(lawyer, lawyer.id === selectedLawyerId),
        });

        marker.on('click', () => {
          onMarkerClick(lawyer.id);
        });
        
        clusterGroupRef.current?.addLayer(marker);
      });
    }
  }, [lawyers, selectedLawyerId, onMarkerClick]);

  useEffect(() => {
      if(clusterGroupRef.current) {
          clusterGroupRef.current.eachLayer(layer => {
              if (layer instanceof L.Marker) {
                  const lawyer = lawyers.find(l => l.location.lat === layer.getLatLng().lat && l.location.lng === layer.getLatLng().lng);
                  if (lawyer) {
                      layer.setIcon(createCustomIcon(lawyer, lawyer.id === selectedLawyerId));
                  }
              }
          })
      }
  }, [selectedLawyerId, lawyers]);


  return null;
}


export default function LawyerMap({
  lawyers,
  selectedLawyerId,
  onMarkerClick,
}: Omit<LawyerMapProps, 'center' | 'zoom'>) {

  const selectedLawyer = lawyers.find((l) => l.id === selectedLawyerId);
  const mapRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const mapContainer = mapRef.current;
    
    return () => {
      if (mapContainer && (mapContainer as any)._leaflet_id) {
        const mapInstance = (mapContainer as any)._leaflet_map;
        if(mapInstance) {
          mapInstance.remove();
        }
      }
    };
  }, []);


  return (
    <div ref={mapRef} style={{ height: "100%", width: "100%" }}>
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
          <MarkerCluster 
            lawyers={lawyers}
            selectedLawyerId={selectedLawyerId}
            onMarkerClick={onMarkerClick}
          />
          
          {selectedLawyer && (
              <Popup position={[selectedLawyer.location.lat, selectedLawyer.location.lng]} autoClose={false} closeOnClick={false} onClose={() => onMarkerClick(null)}>
                    <MapInfoWindow lawyer={selectedLawyer} />
              </Popup>
          )}

          <MapUpdater selectedLawyerId={selectedLawyerId} lawyers={lawyers} />
        </MapContainer>
    </div>
  );
}
