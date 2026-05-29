import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export function UserAvatar({ user, className, size = "md" }) {
  const initials = user?.fullName
    ? user.fullName
        .split(" ")
        .map((n) => n[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";

  const sizeClass =
    size === "sm"
      ? "size-8"
      : size === "lg"
        ? "size-14"
        : size === "xl"
          ? "size-[152px]"
          : "size-12";

  return (
    <Avatar className={cn(sizeClass, className)}>
      {user?.avatarUrl && (
        <AvatarImage src={user.avatarUrl} alt={user.fullName || "User"} />
      )}
      <AvatarFallback className="bg-primary text-sm font-semibold text-primary-foreground">
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
