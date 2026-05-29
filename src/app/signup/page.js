import { redirect } from "next/navigation";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { SignupForm } from "@/components/auth/SignupForm";
import { getUserFromCookies } from "@/lib/session";

export const metadata = {
  title: "Join | LinkedIn",
};

export default async function SignupPage() {
  const user = await getUserFromCookies();
  if (user) {
    redirect("/");
  }

  return (
    <AuthLayout
      title="Make the most of your professional life"
      subtitle="Join millions of professionals on LinkedIn"
    >
      <SignupForm />
    </AuthLayout>
  );
}
