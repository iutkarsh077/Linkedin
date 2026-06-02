import { redirect } from "next/navigation";
import { getUserFromCookies } from "@/lib/session";

export const metadata = {
  title: "Profile | Linkedev",
};

export default async function ProfileIndexPage() {
  const user = await getUserFromCookies();

  if (!user) {
    redirect("/login");
  }

  redirect(`/profile/${user.id}`);
}
