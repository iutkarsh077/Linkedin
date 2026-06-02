import Link from "next/link";
import { cn } from "@/lib/utils";

export function LinkedInLogo({ href = "/", className, asLink = true }) {
  const content = (
    <span
      className={cn("text-lg font-bold tracking-tight text-primary sm:text-xl", className)}
      aria-hidden={!asLink}
    >
      Linkedev
    </span>
  );

  if (!asLink) {
    return content;
  }

  return (
    <Link href={href} className="shrink-0" aria-label="Linkedev home">
      {content}
    </Link>
  );
}
