import Link from 'next/link';
import Image from 'next/image';
import type { Lawyer } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, ShieldCheck, Briefcase, Navigation } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { calculateDistance } from '@/lib/utils';
import { cn } from '@/lib/utils';

interface LawyerCardProps {
  lawyer: Lawyer;
  userLocation: [number, number] | null;
}

export default function LawyerCard({ lawyer, userLocation }: LawyerCardProps) {
  const image = PlaceHolderImages.find(p => p.id === `lawyer-${lawyer.id}`);
  const avatarUrl = image ? image.imageUrl : lawyer.avatarUrl;
  
  const distance = userLocation ? calculateDistance(userLocation[0], userLocation[1], lawyer.location.lat, lawyer.location.lng) : null;

  const handleGetDirections = () => {
    if (userLocation) {
      const url = `https://www.google.com/maps/dir/?api=1&origin=${userLocation[0]},${userLocation[1]}&destination=${lawyer.location.lat},${lawyer.location.lng}`;
      window.open(url, '_blank');
    }
  };


  return (
    <div className="bg-card p-4 rounded-lg border transition-all duration-300 hover:shadow-md hover:border-primary/50">
      <div className="flex items-start gap-4">
        <Avatar className="h-16 w-16 border-2 border-primary/10">
          <AvatarImage src={avatarUrl} alt={lawyer.name} data-ai-hint="person portrait" />
          <AvatarFallback>{lawyer.name.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <div className="flex justify-between items-start">
            <Link href={`/lawyers/${lawyer.id}`} className="group">
              <h3 className="text-lg font-bold font-headline text-primary group-hover:underline">
                {lawyer.name}
              </h3>
            </Link>
            <div className="flex items-center gap-2">
              {lawyer.premium && (
                <Badge className="bg-premium text-premium-foreground hover:bg-premium/80">
                  <Star className="h-3 w-3 mr-1" />
                  Premium
                </Badge>
              )}
              {lawyer.verified && (
                <Badge className="bg-success text-success-foreground hover:bg-success/80">
                  <ShieldCheck className="h-3 w-3 mr-1" />
                  Verified
                </Badge>
              )}
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
            {lawyer.specializations.join(', ')}
          </p>
          <div className="flex items-center gap-4 text-sm text-muted-foreground mt-3">
            <div className="flex items-center gap-1.5">
              <Briefcase className="h-4 w-4 text-primary" />
              <span>{lawyer.experience} years experience</span>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 flex gap-2">
        <Button asChild className="w-full" variant="outline">
          <Link href={`/lawyers/${lawyer.id}`}>View Profile</Link>
        </Button>
        {userLocation && distance !== null ? (
            <>
                <div className={cn(
                    "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
                    "border border-input bg-background h-10 px-4 py-2"
                )}>
                    <Navigation className="h-4 w-4" />
                    {distance.toFixed(1)} km
                </div>
                <Button className="flex-grow bg-accent hover:bg-accent/90 text-accent-foreground" onClick={handleGetDirections}>
                    Get Directions
                </Button>
            </>
        ) : (
          <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">Book Consultation</Button>
        )}
      </div>
    </div>
  );
}
