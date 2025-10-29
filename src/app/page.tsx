"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { lawyers as allLawyers } from '@/lib/data';
import type { Lawyer } from '@/lib/types';
import Header from '@/components/header';
import LawyerFilters from '@/components/lawyer-filters';
import LawyerList from '@/components/lawyer-list';
import LawyerMapContainer from '@/components/map/lawyer-map-container';
import { Button } from '@/components/ui/button';
import { List, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { useMediaQuery } from '@/hooks/use-media-query';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from '@/lib/utils';


type ViewMode = 'list' | 'map';

const COLLAPSED_WIDTH = 56; // In pixels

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

  const isDesktop = useMediaQuery('(min-width: 768px)');
  
  const layoutRef = useRef<HTMLDivElement>(null);
  const leftPanelRef = useRef<HTMLDivElement>(null);
  
  const [leftPanelWidth, setLeftPanelWidth] = useState(350);
  const [rightPanelWidth, setRightPanelWidth] = useState(400);

  const [isLeftPanelCollapsed, setIsLeftPanelCollapsed] = useState(false);
  const [isRightPanelCollapsed, setIsRightPanelCollapsed] = useState(false);
  
  const [preCollapseLeftWidth, setPreCollapseLeftWidth] = useState(leftPanelWidth);
  const [preCollapseRightWidth, setPreCollapseRightWidth] = useState(rightPanelWidth);

  const [activeResizer, setActiveResizer] = useState<'left' | 'right' | null>(null);

  const startResizing = useCallback((resizer: 'left' | 'right') => (e: React.MouseEvent) => {
    e.preventDefault();
    setActiveResizer(resizer);
    document.body.classList.add('resizing');
  }, []);

  const stopResizing = useCallback(() => {
    setActiveResizer(null);
    document.body.classList.remove('resizing');
  }, []);

  const onResize = useCallback((e: MouseEvent) => {
    if (!activeResizer || !layoutRef.current) return;

    const layoutRect = layoutRef.current.getBoundingClientRect();
    const minPanelWidth = 280;

    if (activeResizer === 'left') {
        let newLeftWidth = e.clientX - layoutRect.left;
        if (newLeftWidth < minPanelWidth / 2) {
          setIsLeftPanelCollapsed(true);
          setLeftPanelWidth(COLLAPSED_WIDTH);
          stopResizing();
          return;
        }
        if (newLeftWidth < minPanelWidth) newLeftWidth = minPanelWidth;
        
        setIsLeftPanelCollapsed(false);
        setLeftPanelWidth(newLeftWidth);

    } else if (activeResizer === 'right') {
      let newRightWidth = e.clientX - layoutRect.left - leftPanelWidth;
      
      if(newRightWidth < minPanelWidth / 2) {
        setIsRightPanelCollapsed(true);
        setRightPanelWidth(COLLAPSED_WIDTH);
        stopResizing();
        return;
      }
      if (newRightWidth < minPanelWidth) newRightWidth = minPanelWidth;

      setIsRightPanelCollapsed(false);
      setRightPanelWidth(newRightWidth);
    }
  }, [activeResizer, leftPanelWidth, stopResizing]);


  const toggleLeftPanel = () => {
    setIsLeftPanelCollapsed(prevState => {
        const nextState = !prevState;
        if (nextState) { // collapsing
            setPreCollapseLeftWidth(leftPanelWidth);
            setLeftPanelWidth(COLLAPSED_WIDTH);
        } else { // expanding
            setLeftPanelWidth(preCollapseLeftWidth > 280 ? preCollapseLeftWidth : 350);
        }
        return nextState;
    });
  };
  
  const toggleRightPanel = () => {
      setIsRightPanelCollapsed(prevState => {
          const nextState = !prevState;
          if (nextState) { // collapsing
              setPreCollapseRightWidth(rightPanelWidth);
              setRightPanelWidth(COLLAPSED_WIDTH);
          } else { // expanding
              setRightPanelWidth(preCollapseRightWidth > 280 ? preCollapseRightWidth : 400);
          }
          return nextState;
      });
  };

  useEffect(() => {
    window.addEventListener('mousemove', onResize);
    window.addEventListener('mouseup', stopResizing);
    return () => {
      window.removeEventListener('mousemove', onResize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [onResize, stopResizing]);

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

  return (
    <div className="flex flex-col h-screen bg-background font-body overflow-hidden">
      <Header />
      <main ref={layoutRef} className="flex-1 flex flex-row overflow-hidden">
        {isDesktop ? (
          <>
            <aside 
              ref={leftPanelRef}
              className="flex flex-col h-full bg-card border-r transition-all duration-300 ease-in-out"
              style={{ width: `${leftPanelWidth}px`, flexShrink: 0 }}
            >
              <div className="flex-1 flex flex-col overflow-y-auto">
                <LawyerFilters 
                  onFilterChange={setFilters} 
                  onLocationUpdate={handleLocationUpdate}
                  isCollapsed={isLeftPanelCollapsed}
                />
              </div>
            </aside>
            <div
              className="w-2 cursor-col-resize bg-border/50 hover:bg-primary/20 transition-colors relative"
              onMouseDown={startResizing('left')}
            >
              <Button 
                onClick={toggleLeftPanel}
                variant="ghost"
                size="icon"
                className="absolute top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-background hover:bg-accent border shadow-md z-10"
                style={{left: '-15px'}}
              >
                {isLeftPanelCollapsed ? <ChevronsRight className="h-4 w-4" /> : <ChevronsLeft className="h-4 w-4" />}
              </Button>
            </div>
            
            <aside
                className="flex flex-col h-full overflow-hidden bg-background border-r transition-all duration-300 ease-in-out"
                style={{ width: `${rightPanelWidth}px`, flexShrink: 0 }}
            >
                <div className={cn("p-4 border-b flex-shrink-0 bg-card", isRightPanelCollapsed && "p-2 flex items-center justify-center")}>
                  <h3 className={cn("font-semibold", isRightPanelCollapsed && "hidden")}>{filteredLawyers.length} Lawyers Found</h3>
                  {isRightPanelCollapsed && <List className="h-5 w-5" />}
                </div>
                <div className="flex-1 overflow-y-auto">
                    {!isRightPanelCollapsed && <LawyerList
                        lawyers={filteredLawyers}
                        onMouseOverLawyer={handleMouseOverLawyer}
                        userLocation={userLocation}
                    />}
                </div>
            </aside>
            
             <div
              className="w-2 cursor-col-resize bg-border/50 hover:bg-primary/20 transition-colors relative"
              onMouseDown={startResizing('right')}
            >
               <Button 
                onClick={toggleRightPanel}
                variant="ghost"
                size="icon"
                className="absolute top-1/2 -translate-y-1/2 h-8 w-8 rounded-full bg-background hover:bg-accent border shadow-md z-10"
                style={{left: '-15px'}}
              >
                {isRightPanelCollapsed ? <ChevronsLeft className="h-4 w-4" /> : <ChevronsRight className="h-4 w-4" />}
              </Button>
            </div>

            <div className="flex-1 flex flex-col overflow-hidden border">
                <LawyerMapContainer
                    lawyers={filteredLawyers}
                    selectedLawyerId={selectedLawyerId}
                    onMarkerClick={setSelectedLawyerId}
                    center={mapCenter}
                    userLocation={userLocation}
                    isMapViewVisible={true}
                />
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
                         <List className="mr-2 h-4 w-4" />
                        Map
                    </TabsTrigger>
                </TabsList>
                <TabsContent value="list" className="flex-1 flex flex-col overflow-hidden m-0 focus-visible:ring-0">
                  <div className="overflow-y-auto p-2">
                    <LawyerFilters 
                      onFilterChange={setFilters} 
                      onLocationUpdate={handleLocationUpdate}
                      isCollapsed={false}
                    />
                  </div>
                  <div className="flex-1 overflow-y-auto">
                    <LawyerList
                        lawyers={filteredLawyers}
                        onMouseOverLawyer={handleMouseOverLawyer}
                        userLocation={userLocation}
                    />
                  </div>
                </TabsContent>
                <TabsContent value="map" className="flex-1 overflow-hidden focus-visible:ring-0 m-0 relative">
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
