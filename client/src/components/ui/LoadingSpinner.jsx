// src/components/ui/LoadingSpinner.tsx
import { cn } from "@/lib/utils";

const LoadingSpinner = ({ className, fullScreen = false }) => {
  return (
    <div
      className={cn(
        "flex items-center justify-center",
        fullScreen ? "h-screen w-screen" : "h-full w-full",
        className,
      )}
    >
      <div className="h-12 w-12 animate-spin rounded-full border-t-2 border-b-2 border-primary"></div>
    </div>
  );
};

export default LoadingSpinner;
