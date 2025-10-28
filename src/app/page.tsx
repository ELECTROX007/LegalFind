"use client";

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { lawyers as allLawyers } from '@/lib/data';
import type { Lawyer } from '@/lib/types';
import Header from '@/components/header';
import LawyerFilters from '@/components/lawyer-filters';
import LawyerList from '@/components/lawyer-list';
import LawyerMapContainer from '@/components/map/lawyer-map-container';
import { Separator } from '@/components/ui/separator';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Search, List, Map } from 'lucide-react';
import { useMediaQuery } from '@/hooks/use-media-query';

type ViewMode = 'list' | 'map';

export default function Home() {
  const [filters, setFilters] = useState<any>({
    specializations: [],
    experience: 'all',
    verified: false,
    premium: false,
  });
  const [selectedLawyerId, setSelectedLawyerId] = useState<number | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>([28.6139, 77.209]); // Default to Delhi
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('list');

  const isDesktop = useMediaQuery('(min-width: 768px)');
  
  const [sidebarWidth, setSidebarWidth] = useState(400);
  const isResizing = useRef(false);
  const sidebarRef = useRef<HTMLDivElement>(null);


  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    isResizing.current = true;
    document.body.style.cursor = 'col-resize';
  };

  const handleMouseUp = useCallback(() => {
    if (isResizing.current) {
        isResizing.current = false;
        document.body.style.cursor = 'default';
    }
  }, []);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (isResizing.current && sidebarRef.current) {
      const newWidth = e.clientX - sidebarRef.current.getBoundingClientRect().left;
      const constrainedWidth = Math.max(320, Math.min(newWidth, window.innerWidth - 320));
      setSidebarWidth(constrainedWidth);
    }
  }, []);
  
  useEffect(() => {
    if (isDesktop && sidebarWidth === 400) { // Only set default on initial desktop view
        setSidebarWidth(window.innerWidth / 2.5);
    }
  }, [isDesktop]);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);


  const filteredLawyers = useMemo(() => {
    return allLawyers.filter((lawyer) => {
      if (filters.verified && !lawyer.verified) return false;
      if (filters.premium && !lawyer.premium) return false;
      if (
        filters.experience !== 'all' &&
        lawyer.experience < parseInt(filters.experience.split('+')[0], 10)
      ) {
        // This is a simplified logic. e.g. 6-10 should be handled as a range.
        const exp = filters.experience.split('-').map(Number);
        if(exp.length > 1) {
            if (lawyer.experience < exp[0] || lawyer.experience > exp[1]) return false;
        } else {
             if (lawyer.experience < parseInt(filters.experience, 10)) return false;
        }
      }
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
    <div className="flex flex-col h-screen bg-background font-body">
      <Header />
      <main className="flex-1 flex flex-col">
        <section className="bg-card border-b py-8 px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold font-headline text-primary">
            Find Your Legal Advocate
          </h1>
          <p className="text-muted-foreground mt-3 max-w-2xl mx-auto">
            Your trusted platform to connect with verified legal professionals across India.
          </p>
          <div className="max-w-xl mx-auto mt-6">
            <div className="relative">
              <Input
                placeholder="Search by court, city, or practice area..."
                className="pl-10 h-12 text-base"
              />
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Button className="absolute right-1 top-1/2 -translate-y-1/2 h-10">
                Search
              </Button>
            </div>
          </div>
        </section>

        <div 
          className="flex-1 grid overflow-hidden"
          style={{ gridTemplateColumns: isDesktop ? `${sidebarWidth}px 1fr` : '1fr' }}
        >
          <aside ref={sidebarRef} className={ `border-r flex-col h-full bg-card relative ${isDesktop || viewMode === 'list' ? 'flex' : 'hidden'}` }>
            <div className="p-4">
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
            {isDesktop && (
                <div
                className="w-[8px] cursor-col-resize bg-transparent hover:bg-primary/20 transition-colors absolute top-0 right-0 h-full resizer"
                onMouseDown={handleMouseDown}
                />
            )}
          </aside>
          
          <section className={ `overflow-hidden relative ${isDesktop || viewMode === 'map' ? 'block' : 'hidden'}` }>
             <div className="w-full h-full">
                <LawyerMapContainer
                  lawyers={filteredLawyers}
                  selectedLawyerId={selectedLawyerId}
                  onMarkerClick={setSelectedLawyerId}
                  center={mapCenter}
                  userLocation={userLocation}
                  isMapViewVisible={isDesktop || viewMode === 'map'}
                />
              </div>
          </section>
        </div>
        
        {!isDesktop && (
            <div className="fixed bottom-4 right-4 z-[1000] flex flex-col gap-2">
                <Button 
                    size="icon" 
                    className="rounded-full h-14 w-14 shadow-lg"
                    onClick={() => setViewMode(viewMode === 'list' ? 'map' : 'list')}
                >
                    {viewMode === 'list' ? <Map /> : <List />}
                </Button>
            </div>
        )}
      </main>
    </div>
  );
}

    