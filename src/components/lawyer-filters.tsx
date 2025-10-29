"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Search, MapPin, Loader2, Star, ShieldCheck, CaseSensitive, Building, LocateFixed } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { specializationsList } from '@/lib/data';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";
import { cn } from '@/lib/utils';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Separator } from '@/components/ui/separator';


interface LawyerFiltersProps {
  onFilterChange: (filters: any) => void;
  onLocationUpdate: (coords: { lat: number; lng: number }) => void;
  isCollapsed: boolean;
}

export default function LawyerFilters({ onFilterChange, onLocationUpdate, isCollapsed }: LawyerFiltersProps) {
  const [filters, setFilters] = useState({
    specializations: [] as string[],
    verified: false,
    premium: false,
  });
  const [isLocating, setIsLocating] = useState(false);
  const { toast } = useToast();
  const watchIdRef = useRef<number | null>(null);

  useEffect(() => {
    onFilterChange(filters);
  }, [filters, onFilterChange]);

  const handleSpecializationChange = (spec: string, checked: boolean) => {
    setFilters((prev) => ({
      ...prev,
      specializations: checked
        ? [...prev.specializations, spec]
        : prev.specializations.filter((s) => s !== spec),
    }));
  };

  const handleClearFilters = () => {
    setFilters({
      specializations: [],
      verified: false,
      premium: false,
    });
  };

  const stopWatchingLocation = () => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsLocating(false);
  }

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      toast({
        variant: 'destructive',
        title: 'Geolocation not supported',
        description: 'Your browser does not support geolocation.',
      });
      return;
    }

    setIsLocating(true);
    
    const positionOptions: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 20000, 
      maximumAge: 0,
    };

    let locationFound = false;

    const successCallback = (position: GeolocationPosition) => {
      if (!locationFound) {
        locationFound = true;
        toast({
          title: 'Location Updated',
          description: 'Map centered to your current location.',
        });
      }
        const { latitude, longitude } = position.coords;
        onLocationUpdate({ lat: latitude, lng: longitude });
    };

    const errorCallback = (error: GeolocationPositionError) => {
        stopWatchingLocation();
        let description = 'Unable to retrieve your location. Please check browser permissions.';
        if (error.code === error.TIMEOUT) {
          description = 'Could not get your location in time. Your device may be unable to get a satellite fix.';
        } else if (error.code === error.PERMISSION_DENIED) {
            description = 'Location permission denied. Please enable it in your browser settings.';
        }
        
        toast({
          variant: 'destructive',
          title: 'Location Error',
          description: description,
        });
    };
    
    watchIdRef.current = navigator.geolocation.watchPosition(successCallback, errorCallback, positionOptions);

    // Stop watching after a timeout regardless of success
    setTimeout(() => {
        stopWatchingLocation();
        if (!locationFound) {
            errorCallback({ code: 3, message: 'Timeout expired', PERMISSION_DENIED: 1, POSITION_UNAVAILABLE: 2, TIMEOUT: 3 });
        }
    }, positionOptions.timeout);
  };

  const FilterIcon = ({icon: Icon, label}: {icon: React.ElementType, label: string}) => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon" className="w-full h-12 flex items-center justify-center">
            <Icon className="h-6 w-6" />
          </Button>
        </TooltipTrigger>
        <TooltipContent side="right"><p>{label}</p></TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )

  if (isCollapsed) {
    return (
        <div className="p-2 space-y-2">
            <FilterIcon icon={Search} label="Search"/>
            <Separator />
            <FilterIcon icon={MapPin} label="Location"/>
            <FilterIcon icon={CaseSensitive} label="Specialization"/>
            <FilterIcon icon={Star} label="Premium Status"/>
            <FilterIcon icon={ShieldCheck} label="Verified Status"/>
            <Separator />
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button variant="ghost" size="icon" className="w-full h-12" onClick={handleUseMyLocation} disabled={isLocating}>
                            {isLocating ? <Loader2 className="h-6 w-6 animate-spin" /> : <LocateFixed className="h-6 w-6" />}
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="right"><p>Use My Location</p></TooltipContent>
                </Tooltip>
            </TooltipProvider>
        </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
        <div className="p-4 flex-shrink-0">
            <h2 className="text-2xl font-bold font-headline text-primary">Find a Lawyer</h2>
            <p className="text-sm text-muted-foreground mt-1">Filter by location, specialization, and more.</p>
        </div>
        <Separator/>
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
            <div className="relative">
                <Input
                placeholder="Search by name, court, city..."
                className="pl-10 h-11 text-base"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            </div>

            <Accordion type="multiple" defaultValue={['location', 'specialization', 'status']} className="w-full space-y-2">
                <AccordionItem value="location" className="border-b-0">
                <AccordionTrigger className="text-lg font-semibold font-headline py-0">Location</AccordionTrigger>
                <AccordionContent className="pt-4 space-y-4">
                    <Select defaultValue="india">
                    <SelectTrigger><SelectValue placeholder="Country" /></SelectTrigger>
                    <SelectContent><SelectItem value="india">India</SelectItem></SelectContent>
                    </Select>
                    <Select>
                    <SelectTrigger><SelectValue placeholder="State" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="delhi">Delhi</SelectItem>
                        <SelectItem value="maharashtra">Maharashtra</SelectItem>
                        <SelectItem value="karnataka">Karnataka</SelectItem>
                    </SelectContent>
                    </Select>
                    <Select>
                    <SelectTrigger><SelectValue placeholder="City" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="new-delhi">New Delhi</SelectItem>
                        <SelectItem value="mumbai">Mumbai</SelectItem>
                        <SelectItem value="bengaluru">Bengaluru</SelectItem>
                    </SelectContent>
                    </Select>
                </AccordionContent>
                </AccordionItem>

                <AccordionItem value="specialization" className="border-b-0">
                <AccordionTrigger className="text-lg font-semibold font-headline py-0">Specialization</AccordionTrigger>
                <AccordionContent className="pt-4">
                    <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                        {specializationsList.map((spec) => (
                        <div key={spec} className="flex items-center space-x-2">
                            <Checkbox
                            id={spec}
                            checked={filters.specializations.includes(spec)}
                            onCheckedChange={(checked) => handleSpecializationChange(spec, !!checked)}
                            />
                            <Label htmlFor={spec} className="font-normal">{spec}</Label>
                        </div>
                        ))}
                    </div>
                </AccordionContent>
                </AccordionItem>
                
                <AccordionItem value="status" className="border-b-0">
                    <AccordionTrigger className="text-lg font-semibold font-headline py-0">Status</AccordionTrigger>
                    <AccordionContent className="pt-4 space-y-3">
                        <div className="flex items-center space-x-2">
                        <Checkbox
                            id="verified"
                            checked={filters.verified}
                            onCheckedChange={(checked) => setFilters(prev => ({ ...prev, verified: !!checked }))}
                        />
                        <Label htmlFor="verified" className="font-normal">Verified Lawyers Only</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                        <Checkbox
                            id="premium"
                            checked={filters.premium}
                            onCheckedChange={(checked) => setFilters(prev => ({ ...prev, premium: !!checked }))}
                        />
                        <Label htmlFor="premium" className="font-normal">Premium Members</Label>
                        </div>
                    </AccordionContent>
                </AccordionItem>

            </Accordion>
        </div>
        <div className="p-4 mt-auto border-t space-y-4">
            <Button variant="outline" className="w-full" onClick={handleUseMyLocation} disabled={isLocating}>
                {isLocating ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                    <LocateFixed className="mr-2 h-4 w-4" />
                )}
                {isLocating ? 'Locating...' : 'Use My Current Location'}
            </Button>
            <div className="flex gap-2">
                <Button onClick={() => onFilterChange(filters)} className="w-full">Apply Filters</Button>
                <Button variant="outline" onClick={handleClearFilters} className="w-full">Clear All</Button>
            </div>
        </div>
    </div>
  );
}
