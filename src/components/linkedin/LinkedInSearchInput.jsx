import { forwardRef } from "react";
import { Search } from "lucide-react";
import { cn } from "@/lib/utils";

export const LinkedInSearchInput = forwardRef(function LinkedInSearchInput(
  { className, ...props },
  ref
) {
  return (
    <div className="relative w-full">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden
      />
      <input
        ref={ref}
        type="search"
        className={cn("linkedin-input", className)}
        {...props}
      />
    </div>
  );
});
