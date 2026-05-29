import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Info, ChevronDown } from "lucide-react";

const newsItems = [
  {
    title: "Tech hiring surges in Q1",
    time: "2d ago",
    readers: "5,683 readers",
  },
  {
    title: "Remote work trends reshape offices",
    time: "3d ago",
    readers: "3,241 readers",
  },
  {
    title: "AI skills top employer wish lists",
    time: "4d ago",
    readers: "8,102 readers",
  },
];

export function FeedRightSidebar() {
  return (
    <aside className="hidden space-y-2 lg:block">
      <Card className="linkedin-card">
        <CardHeader className="flex flex-row items-center justify-between px-4 py-3">
          <h2 className="text-sm font-semibold">LinkedIn News</h2>
          <Info className="size-4 text-muted-foreground" aria-hidden />
        </CardHeader>
        <CardContent className="px-0 pb-2">
          <ul>
            {newsItems.map((item, i) => (
              <li key={item.title}>
                <div className="px-4 py-2">
                  <p className="text-sm font-semibold leading-snug text-foreground">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {item.time} · {item.readers}
                  </p>
                </div>
                {i < newsItems.length - 1 && <Separator />}
              </li>
            ))}
          </ul>
          <button
            type="button"
            disabled
            title="Coming soon"
            className="flex w-full cursor-not-allowed items-center gap-1 px-4 py-2 text-sm font-semibold text-muted-foreground opacity-70"
          >
            Show more <ChevronDown className="size-4" />
          </button>
        </CardContent>
      </Card>

      <Card className="linkedin-card p-4">
        <p className="text-sm font-semibold">Puzzles by LinkedIn</p>
        <p className="mt-2 text-xs text-muted-foreground">Coming soon</p>
      </Card>
    </aside>
  );
}
