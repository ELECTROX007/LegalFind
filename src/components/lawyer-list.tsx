import type { Lawyer } from '@/lib/types';
import LawyerCard from './lawyer-card';

interface LawyerListProps {
  lawyers: Lawyer[];
  onMouseOverLawyer: (id: number | null) => void;
  userLocation: [number, number] | null;
}

export default function LawyerList({ lawyers, onMouseOverLawyer, userLocation }: LawyerListProps) {
  return (
    <div className="p-4 space-y-4 bg-background">
      {lawyers.length > 0 ? (
        lawyers.map((lawyer) => (
          <div
            key={lawyer.id}
            onMouseEnter={() => onMouseOverLawyer(lawyer.id)}
            onMouseLeave={() => onMouseOverLawyer(null)}
          >
            <LawyerCard lawyer={lawyer} userLocation={userLocation} />
          </div>
        ))
      ) : (
        <div className="text-center text-muted-foreground py-10 h-full flex flex-col items-center justify-center">
          <p className="font-semibold">No lawyers found.</p>
          <p className="text-sm mt-1">Try adjusting your filters for a wider search.</p>
        </div>
      )}
    </div>
  );
}
