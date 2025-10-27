"use client";

import React, { useState, useEffect } from 'react';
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
import { MapPin } from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

interface LawyerFiltersProps {
  onFilterChange: (filters: any) => void;
}

export default function LawyerFilters({ onFilterChange }: LawyerFiltersProps) {
  const [filters, setFilters] = useState({
    specializations: [] as string[],
    experience: 'all',
    verified: false,
    premium: false,
  });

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

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <h3 className="text-lg font-semibold font-headline">Location</h3>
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
        <Button variant="outline" className="w-full">
          <MapPin className="mr-2 h-4 w-4" /> Use My Location
        </Button>
      </div>

       <Accordion type="single" collapsible defaultValue="item-1" className="w-full">
        <AccordionItem value="item-1">
          <AccordionTrigger className="text-lg font-semibold font-headline">Specialization</AccordionTrigger>
          <AccordionContent>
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
      </Accordion>

      <div className="space-y-2">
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

      <div className="space-y-2">
        <h3 className="text-lg font-semibold font-headline">Status</h3>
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
      </div>
      
      <div className="flex gap-2">
        <Button onClick={() => onFilterChange(filters)} className="w-full">Apply Filters</Button>
        <Button variant="outline" onClick={handleClearFilters} className="w-full">Clear Filters</Button>
      </div>
    </div>
  );
}
