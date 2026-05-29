import { cn } from "@/lib/utils";

export function PageShell({ children, className }) {
  return (
    <div className={cn("linkedin-page", className)}>
      <div className="mx-auto w-full max-w-[1128px] px-4 sm:px-6">{children}</div>
    </div>
  );
}
