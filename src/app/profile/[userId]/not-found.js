import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LinkedInLogo } from "@/components/linkedin/LinkedInLogo";

export default function ProfileNotFound() {
  return (
    <div className="linkedin-page flex min-h-full flex-col items-center justify-center px-4 py-12 text-center">
      <LinkedInLogo className="mb-8" />
      <h1 className="text-2xl font-semibold text-foreground">Profile not found</h1>
      <p className="mt-2 max-w-sm text-muted-foreground">
        This member does not exist or the link is invalid.
      </p>
      <Button asChild variant="linkedin" className="mt-6 min-h-11">
        <Link href="/">Back to home</Link>
      </Button>
    </div>
  );
}
