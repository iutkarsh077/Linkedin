import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { LoginForm } from "@/components/auth/LoginForm";
import { getUserFromCookies } from "@/lib/session";

export const metadata = {
  title: "Sign in | LinkedIn",
};

export default async function LoginPage() {
  const user = await getUserFromCookies();
  if (user) {
    redirect("/");
  }

  return (
    <AuthLayout title="Sign in" subtitle="Stay updated on your professional world">
      <LoginForm />
    </AuthLayout>
  );
}
