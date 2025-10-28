"use client";

import React, { useState, useMemo, useEffect, useRef } from 'react';
import { lawyers as allLawyers } from '@/lib/data';
import type { Lawyer } from '@/lib/types';
import Header from '@/components/header';
import LawyerFilters from '@/components/lawyer-filters';
import LawyerList from '@/components/lawyer-list';
import LawyerMapContainer from '@/components/map/lawyer-map-container';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { List, Map } from 'lucide-react';
import { useMediaQuery } from '@/hooks/use-media-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ViewMode = 'list' | 'map';

export default function Home() {
  const [filters, setFilters] = useState<any>({
    specializations: [],
    verified: false,
    premium: false,
  });
  const [selectedLawyerId, setSelectedLawyerId] = useState<number | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([28.6139, 77.209]); // Default to Delhi
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [isClient, setIsClient] = useState(false);

  const isDesktop = useMediaQuery('(min-width: 768px)');
  
  useEffect(() => {
    setIsClient(true);
    // Attempt to get user's location on initial load
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setMapCenter([latitude, longitude]);
        setUserLocation([latitude, longitude]);
      },
      () => {
        // Fallback to default if permission is denied or fails
        console.log("Failed to get user location, defaulting to Delhi.");
        setMapCenter([28.6139, 77.209]);
      },
      { timeout: 5000 }
    );
  }, []);

  const filteredLawyers = useMemo(() => {
    return allLawyers.filter((lawyer) => {
      if (filters.verified && !lawyer.verified) return false;
      if (filters.premium && !lawyer.premium) return false;
      if (
        filters.specializations.length > 0 &&
        !filters.specializations.some((spec: string) =>
          lawyer.specializations.includes(spec)
        )
      ) {
        return false;
      }
      return true;
    });
  }, [filters]);
  
  useEffect(() => {
    if (!isDesktop && selectedLawyerId !== null) {
      setViewMode('map');
    }
  }, [selectedLawyerId, isDesktop]);

  const handleMouseOverLawyer = (lawyerId: number | null) => {
    setSelectedLawyerId(lawyerId);
  };
  
  const handleLocationUpdate = (coords: { lat: number; lng: number }) => {
    setMapCenter([coords.lat, coords.lng]);
    setUserLocation([coords.lat, coords.lng]);
    if(!isDesktop) {
        setViewMode('map');
    }
  };

  const activeTab = isDesktop ? 'listAndMap' : viewMode;

  return (
    <div className="flex flex-col h-screen bg-background font-body overflow-hidden">
      <Header />
      <main className="flex-1 flex flex-row overflow-hidden">
        <aside className="w-full md:w-[400px] border-r flex flex-col h-full bg-card">
          <div className="p-4 flex-shrink-0">
             <h2 className="text-2xl font-bold font-headline text-primary">Find a Lawyer</h2>
             <p className="text-sm text-muted-foreground mt-1">
                Filter by location, specialization, and more.
             </p>
          </div>
          <Separator />
          <div className="flex-1 overflow-y-auto">
            <LawyerFilters 
              onFilterChange={setFilters} 
              onLocationUpdate={handleLocationUpdate}
            />
          </div>
        </aside>

        <div className="flex-1 flex flex-col overflow-hidden">
            {isDesktop ? (
                <div className="flex-1 grid grid-cols-2 overflow-hidden">
                     <section className="flex flex-col h-full overflow-hidden">
                        <div className="p-4 border-b flex-shrink-0">
                            <h3 className="font-semibold">{filteredLawyers.length} Lawyers Found</h3>
                        </div>
                        <div className="flex-1 overflow-y-auto">
                           <LawyerList
                                lawyers={filteredLawyers}
                                onMouseOverLawyer={handleMouseOverLawyer}
                                userLocation={userLocation}
                            />
                        </div>
                    </section>
                    <section className="overflow-hidden relative border-l">
                        <LawyerMapContainer
                            lawyers={filteredLawyers}
                            selectedLawyerId={selectedLawyerId}
                            onMarkerClick={setSelectedLawyerId}
                            center={mapCenter}
                            userLocation={userLocation}
                            isMapViewVisible={true}
                        />
                    </section>
                </div>
            ) : (
                <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as ViewMode)} className="flex-1 flex flex-col overflow-hidden">
                    <TabsList className="m-2">
                        <TabsTrigger value="list" className="w-full">
                            <List className="mr-2 h-4 w-4" />
                            List ({filteredLawyers.length})
                        </TabsTrigger>
                        <TabsTrigger value="map" className="w-full">
                             <Map className="mr-2 h-4 w-4" />
                            Map
                        </TabsTrigger>
                    </TabsList>
                    <TabsContent value="list" className="flex-1 overflow-y-auto focus-visible:ring-0">
                        <LawyerList
                            lawyers={filteredLawyers}
                            onMouseOverLawyer={handleMouseOverLawyer}
                            userLocation={userLocation}
                        />
                    </TabsContent>
                    <TabsContent value="map" className="flex-1 overflow-hidden focus-visible:ring-0">
                         <LawyerMapContainer
                            lawyers={filteredLawyers}
                            selectedLawyerId={selectedLawyerId}
                            onMarkerClick={setSelectedLawyerId}
                            center={mapCenter}
                            userLocation={userLocation}
                            isMapViewVisible={viewMode === 'map'}
                        />
                    </TabsContent>
                </Tabs>
            )}
        </div>
      </main>
    </div>
  );
}
