"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { specializationsList, experienceLevels } from '@/lib/data';
import { MapPin, Loader2 } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useToast } from "@/hooks/use-toast";


interface LawyerFiltersProps {
  onFilterChange: (filters: any) => void;
  onLocationUpdate: (coords: { lat: number; lng: number }) => void;
}

export default function LawyerFilters({ onFilterChange, onLocationUpdate }: LawyerFiltersProps) {
  const [filters, setFilters] = useState({
    specializations: [] as string[],
    experience: 'all',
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
      experience: 'all',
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


  return (
    <div className="space-y-6">
      <Accordion type="multiple" collapsible defaultValue={['location', 'specialization']} className="w-full space-y-4">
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
            <Button variant="outline" className="w-full" onClick={handleUseMyLocation} disabled={isLocating}>
              {isLocating ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <MapPin className="mr-2 h-4 w-4" />
              )}
              {isLocating ? 'Locating...' : 'Use My Location'}
            </Button>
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

        <div className="space-y-2 pt-4">
            <h3 className="text-lg font-semibold font-headline">Experience</h3>
            <Select
            value={filters.experience}
            onValueChange={(value) => setFilters(prev => ({ ...prev, experience: value }))}
            >
            <SelectTrigger>
                <SelectValue placeholder="Experience Level" />
            </SelectTrigger>
            <SelectContent>
                {experienceLevels.map((level) => (
                <SelectItem key={level.value} value={level.value}>
                    {level.label}
                </SelectItem>
                ))}
            </SelectContent>
            </Select>
        </div>
        
        <AccordionItem value="status" className="border-b-0">
            <AccordionTrigger className="text-lg font-semibold font-headline py-0">Status</AccordionTrigger>
            <AccordionContent className="pt-4 space-y-2">
                <div className="flex items-center space-x-2">
                <Checkbox
                    id="verified"
                    checked={filters.verified}
                    onCheckedChange={(checked) => setFilters(prev => ({ ...prev, verified: !!checked }))}
                />
                <Label htmlFor="verified">Verified Lawyers Only</Label>
                </div>
                <div className="flex items-center space-x-2">
                <Checkbox
                    id="premium"
                    checked={filters.premium}
                    onCheckedChange={(checked) => setFilters(prev => ({ ...prev, premium: !!checked }))}
                />
                <Label htmlFor="premium">Premium Members</Label>
                </div>
            </AccordionContent>
        </AccordionItem>

      </Accordion>

      <div className="flex gap-2 pt-4">
        <Button onClick={() => onFilterChange(filters)} className="w-full">Apply Filters</Button>
        <Button variant="outline" onClick={handleClearFilters} className="w-full">Clear Filters</Button>
      </div>
    </div>
  );
}
