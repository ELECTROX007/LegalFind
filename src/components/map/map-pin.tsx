import { cn } from "@/lib/utils";
import { Scales } from "lucide-react";

interface MapPinProps {
  isPremium: boolean;
  isVerified: boolean;
  isSelected: boolean;
}

export default function MapPin({ isPremium, isVerified, isSelected }: MapPinProps) {
  const pinColor = isPremium
    ? "hsl(var(--premium))"
    : isVerified
    ? "hsl(var(--success))"
    : "hsl(var(--primary))";

  return (
    <div
      className={cn(
        "relative w-8 h-10 transition-transform duration-300 ease-out",
        isSelected ? "transform -translate-y-2 scale-125" : "transform-none"
      )}
      style={{ color: pinColor }}
    >
      <svg
        viewBox="0 0 32 40"
        fill="currentColor"
        className="drop-shadow-lg"
        style={{ filter: "drop-shadow(0 4px 6px rgba(0, 0, 0, 0.2))" }}
      >
        <path
          d="M16 0C7.163 0 0 7.163 0 16c0 6.642 7.162 17.065 14.774 23.476a1.5 1.5 0 002.452 0C24.838 33.065 32 22.642 32 16 32 7.163 24.837 0 16 0z"
        />
      </svg>
      <div className="absolute top-[7px] left-1/2 -translate-x-1/2">
        <Scales className="h-5 w-5 text-white" />
      </div>
    </div>
  );
}
