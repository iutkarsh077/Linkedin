"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function LogoutButton({ size = "default", className }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    router.push("/");
    router.refresh();
  }

  return (
    <Button
      variant="linkedinOutline"
      size={size === "sm" ? "sm" : "default"}
      onClick={handleLogout}
      className={cn("min-h-9 font-semibold", className)}
    >
      Sign out
    </Button>
  );
}
