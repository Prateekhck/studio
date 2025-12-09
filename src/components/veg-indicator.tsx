import { cn } from "@/lib/utils";

interface VegIndicatorProps {
  isVeg: boolean;
  className?: string;
}

export default function VegIndicator({ isVeg, className }: VegIndicatorProps) {
  return (
    <div
      className={cn(
        "h-4 w-4 rounded-full border-2 border-white shadow-md",
        isVeg ? "bg-accent" : "bg-destructive",
        className
      )}
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
    />
  );
}
