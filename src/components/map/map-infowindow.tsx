import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Lawyer } from "@/lib/types";
import { ShieldCheck, Star } from "lucide-react";
import { PlaceHolderImages } from "@/lib/placeholder-images";

interface MapInfoWindowProps {
  lawyer: Lawyer;
}

export default function MapInfoWindow({ lawyer }: MapInfoWindowProps) {
  const image = PlaceHolderImages.find(p => p.id === `lawyer-${lawyer.id}`);
  const avatarUrl = image ? image.imageUrl : lawyer.avatarUrl;

  return (
    <div className="p-1 font-body text-foreground w-60">
        <div className="flex items-center gap-3">
             <Avatar className="h-12 w-12">
                <AvatarImage src={avatarUrl} alt={lawyer.name} data-ai-hint="person portrait" />
                <AvatarFallback>{lawyer.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
                <h3 className="font-bold font-headline text-base text-primary">{lawyer.name}</h3>
                <p className="text-xs text-muted-foreground line-clamp-1">{lawyer.specializations.join(", ")}</p>
            </div>
        </div>
        <div className="flex items-center gap-2 mt-2">
              {lawyer.premium && (
                <Badge variant="outline" className="border-premium text-premium">
                  <Star className="h-3 w-3 mr-1" />
                  Premium
                </Badge>
              )}
              {lawyer.verified && (
                <Badge variant="outline" className="border-success text-success">
                  <ShieldCheck className="h-3 w-3 mr-1" />
                  Verified
                </Badge>
              )}
        </div>
        <Button asChild size="sm" className="w-full mt-3">
            <Link href={`/lawyers/${lawyer.id}`}>View Profile</Link>
        </Button>
    </div>
  );
}
