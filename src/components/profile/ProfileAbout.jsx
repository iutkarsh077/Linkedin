import { Card, CardContent, CardHeader } from "@/components/ui/card";

export function ProfileAbout({ profile }) {
  return (
    <Card className="linkedin-card">
      <CardHeader className="pb-2">
        <h2 className="text-lg font-semibold">About</h2>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        {profile.headline && (
          <div>
            <p className="font-semibold text-foreground">Headline</p>
            <p className="text-muted-foreground">{profile.headline}</p>
          </div>
        )}
        {profile.company && (
          <div>
            <p className="font-semibold text-foreground">Company</p>
            <p className="text-muted-foreground">{profile.company}</p>
          </div>
        )}
        {profile.location && (
          <div>
            <p className="font-semibold text-foreground">Location</p>
            <p className="text-muted-foreground">{profile.location}</p>
          </div>
        )}
        {profile.memberSince && (
          <div>
            <p className="font-semibold text-foreground">Member since</p>
            <p className="text-muted-foreground">
              {new Date(profile.memberSince).toLocaleDateString("en-US", {
                month: "long",
                year: "numeric",
              })}
            </p>
          </div>
        )}
        {!profile.headline && !profile.company && !profile.location && (
          <p className="text-muted-foreground">
            {profile.isOwnProfile
              ? "Add a headline and location to stand out."
              : "No additional information yet."}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
