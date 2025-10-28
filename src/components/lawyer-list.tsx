import type { Lawyer } from '@/lib/types';
import LawyerCard from './lawyer-card';

interface LawyerListProps {
  lawyers: Lawyer[];
  onMouseOverLawyer: (id: number | null) => void;
  userLocation: [number, number] | null;
}

export default function LawyerList({ lawyers, onMouseOverLawyer, userLocation }: LawyerListProps) {
  return (
    <div className="p-4 space-y-4">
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
        <div className="text-center text-muted-foreground py-10">
          <p>No lawyers found.</p>
          <p className="text-sm">Try adjusting your filters.</p>
        </div>
      )}
    </div>
  );
}
