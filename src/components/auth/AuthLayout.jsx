import { LinkedInLogo } from "@/components/linkedin/LinkedInLogo";

export function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="linkedin-page">
      <div className="flex min-h-full flex-col lg:flex-row">
        <div className="flex flex-col justify-center bg-gradient-to-br from-primary to-[var(--linkedin-blue-hover)] px-6 py-8 text-primary-foreground sm:px-8 lg:w-1/2 lg:px-16 lg:py-16">
          <LinkedInLogo
            className="mb-6 text-3xl !text-white lg:mb-8"
            href="/"
          />
          <h1 className="text-xl font-semibold leading-snug sm:text-2xl lg:text-3xl">
            Welcome to your professional community
          </h1>
          <p className="mt-3 max-w-md text-sm text-primary-foreground/90 sm:mt-4 lg:text-base">
            Connect with people, grow your network, and find opportunities.
          </p>
        </div>

        <div className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6 lg:w-1/2 lg:px-16 lg:py-10">
          <div className="linkedin-card w-full max-w-[400px] p-6 shadow-md sm:p-8">
            <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-2 text-sm text-muted-foreground">{subtitle}</p>
            )}
            <div className="mt-6">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
