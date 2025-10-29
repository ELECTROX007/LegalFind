"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { lawyers as allLawyers } from '@/lib/data';
import type { Lawyer } from '@/lib/types';
import Header from '@/components/header';
import LawyerFilters from '@/components/lawyer-filters';
import LawyerList from '@/components/lawyer-list';
import LawyerMapContainer from '@/components/map/lawyer-map-container';
import { Separator } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { List, Map, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { useMediaQuery } from '@/hooks/use-media-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from '@/lib/utils';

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

  // Resizable panel logic
  const sidebarRef = useRef<HTMLDivElement>(null);
  const [isResizing, setIsResizing] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(400);
  const [isCollapsed, setIsCollapsed] = useState(false);
  const preCollapseWidthRef = useRef(sidebarWidth);


  const startResizing = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    setIsResizing(true);
    document.body.classList.add('resizing');
  }, []);

  const stopResizing = useCallback(() => {
    setIsResizing(false);
    document.body.classList.remove('resizing');
  }, []);

  const resize = useCallback((e: MouseEvent) => {
    if (isResizing && sidebarRef.current) {
        let newWidth = e.clientX;
        if (isCollapsed) {
            setIsCollapsed(false);
        }
        if (newWidth < 320) newWidth = 320;
        if (newWidth > 600) newWidth = 600;
        setSidebarWidth(newWidth);
    }
  }, [isResizing, isCollapsed]);

  const toggleCollapse = () => {
    setIsCollapsed(prevState => {
        if (!prevState) {
            preCollapseWidthRef.current = sidebarWidth;
            setSidebarWidth(0);
        } else {
            setSidebarWidth(preCollapseWidthRef.current);
        }
        return !prevState;
    });
  };

  useEffect(() => {
    window.addEventListener('mousemove', resize);
    window.addEventListener('mouseup', stopResizing);
    return () => {
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [resize, stopResizing]);
  
  useEffect(() => {
    setIsClient(true);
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
  
  const effectiveSidebarWidth = isCollapsed ? 0 : sidebarWidth;

  return (
    <div className="flex flex-col h-screen bg-background font-body overflow-hidden">
      <Header />
      <main className="flex-1 flex flex-row overflow-hidden">
        {isDesktop ? (
          <>
            <aside 
              ref={sidebarRef}
              className="flex flex-col h-full bg-card border-r transition-all duration-300 ease-in-out"
              style={{ width: `${effectiveSidebarWidth}px`, minWidth: `${effectiveSidebarWidth}px` }}
            >
              <div className={cn("flex flex-col h-full", isCollapsed && "hidden")}>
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
              </div>
            </aside>
            <div
              className="w-2 cursor-col-resize bg-border/50 hover:bg-primary/20 transition-colors relative"
              onMouseDown={startResizing}
            >
              <Button 
                onClick={toggleCollapse}
                variant="ghost"
                size="icon"
                className="absolute top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-background hover:bg-accent border shadow-md"
                style={{left: '-15px'}}
              >
                {isCollapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
              </Button>
            </div>
            <div className="flex-1 flex flex-col overflow-hidden">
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
            </div>
          </>
        ) : (
          <div className="w-full flex flex-col overflow-hidden">
            <div className="p-4 flex-shrink-0 border-b">
               <h2 className="text-2xl font-bold font-headline text-primary">Find a Lawyer</h2>
               <p className="text-sm text-muted-foreground mt-1">
                  Filter by location, specialization, and more.
               </p>
            </div>
            <Tabs value={viewMode} onValueChange={(value) => setViewMode(value as ViewMode)} className="flex-1 flex flex-col overflow-hidden">
                <TabsList className="m-2">
                    <TabsTrigger value="list" className="w-full">
                        <List className="mr-2 h-4 w-4" />
                        Lawyers ({filteredLawyers.length})
                    </TabsTrigger>
                    <TabsTrigger value="map" className="w-full">
                         <Map className="mr-2 h-4 w-4" />
                        Map
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="list" className="flex-1 flex flex-col overflow-hidden m-0 focus-visible:ring-0">
                  <div className="overflow-y-auto p-2">
                    <LawyerFilters 
                      onFilterChange={setFilters} 
                      onLocationUpdate={handleLocationUpdate}
                    />
                  </div>
                  <Separator />
                  <div className="flex-1 overflow-y-auto">
                    <LawyerList
                        lawyers={filteredLawyers}
                        onMouseOverLawyer={handleMouseOverLawyer}
                        userLocation={userLocation}
                    />
                  </div>
                </TabsContent>
                <TabsContent value="map" className="flex-1 overflow-hidden focus-visible:ring-0 m-0">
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
          </div>
        )}
      </main>
    </div>
  );
}
