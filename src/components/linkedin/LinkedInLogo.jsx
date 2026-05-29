import Link from "next/link";
import { cn } from "@/lib/utils";

export function LinkedInLogo({ href = "/", className, asLink = true }) {
  const content = (
    <span
      className={cn("text-2xl font-bold text-primary", className)}
      aria-hidden={!asLink}
    >
      in
    </span>
  );

  if (!asLink) {
    return content;
  }

  return (
    <Link href={href} className="shrink-0" aria-label="LinkedIn home">
      {content}
    </Link>
  );
}
