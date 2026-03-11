import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Calendar,
  CalendarDays,
  Clock,
  MapPin,
  Newspaper,
  Radio,
} from "lucide-react";
import type { Match, NewsItem } from "./backend.d";
import { MatchStatus, MatchType } from "./backend.d";
import {
  useAllMatches,
  useAllNews,
  useUpcomingMatches,
} from "./hooks/useQueries";

const queryClient = new QueryClient();

const SKELETON_KEYS = ["a", "b", "c", "d", "e", "f"];

function formatDate(time: bigint): string {
  const ms = Number(time / BigInt(1_000_000));
  const d = new Date(ms);
  return d.toLocaleDateString("en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function timeAgo(time: bigint): string {
  const ms = Number(time / BigInt(1_000_000));
  const diff = Date.now() - ms;
  const mins = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);
  if (mins < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}

function matchTypeBadge(type: MatchType) {
  const labels: Record<MatchType, string> = {
    [MatchType.t20]: "T20",
    [MatchType.odi]: "ODI",
    [MatchType.test]: "TEST",
  };
  const styles: Record<MatchType, string> = {
    [MatchType.t20]: "bg-blue-100 text-blue-700 border-blue-200",
    [MatchType.odi]: "bg-amber-100 text-amber-700 border-amber-200",
    [MatchType.test]: "bg-purple-100 text-purple-700 border-purple-200",
  };
  return (
    <span
      className={`text-xs font-semibold px-2 py-0.5 rounded border ${styles[type]}`}
    >
      {labels[type]}
    </span>
  );
}

function MatchCard({ match, index }: { match: Match; index: number }) {
  const isLive = match.status === MatchStatus.live;
  const isRecent = match.status === MatchStatus.recent;

  return (
    <div
      data-ocid={`match.card.${index}`}
      className="bg-card border border-border rounded-lg p-4 hover:shadow-xs transition-shadow"
    >
      <div className="flex items-center justify-between mb-3">
        {matchTypeBadge(match.matchType)}
        {isLive && (
          <span className="flex items-center gap-1 text-xs font-bold text-red-600">
            <Radio className="w-3 h-3 animate-pulse" />
            LIVE
          </span>
        )}
        {isRecent && (
          <span className="text-xs font-semibold text-primary">Result</span>
        )}
      </div>

      <div className="space-y-2 mb-3">
        <div className="flex items-center justify-between">
          <span className="font-semibold text-foreground text-sm">
            {match.homeTeam}
          </span>
          {match.homeScore ? (
            <span className="font-bold text-foreground text-sm font-display">
              {match.homeScore}
            </span>
          ) : (
            <span className="text-muted-foreground text-sm">Yet to bat</span>
          )}
        </div>
        <div className="flex items-center justify-between">
          <span className="font-semibold text-foreground text-sm">
            {match.awayTeam}
          </span>
          {match.awayScore ? (
            <span className="font-bold text-foreground text-sm font-display">
              {match.awayScore}
            </span>
          ) : (
            <span className="text-muted-foreground text-sm">Yet to bat</span>
          )}
        </div>
      </div>

      {match.winner && (
        <div className="text-xs text-primary font-medium mb-2">
          {match.winner} won
        </div>
      )}

      <Separator className="my-2" />

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <MapPin className="w-3 h-3" />
          {match.venue}
        </span>
        <span className="flex items-center gap-1">
          <Calendar className="w-3 h-3" />
          {formatDate(match.date)}
        </span>
      </div>
    </div>
  );
}

function MatchCardSkeleton({ id }: { id: string }) {
  return (
    <div
      key={id}
      className="bg-card border border-border rounded-lg p-4 space-y-3"
    >
      <div className="flex justify-between">
        <Skeleton className="h-5 w-12" />
        <Skeleton className="h-5 w-10" />
      </div>
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-px w-full" />
      <Skeleton className="h-4 w-3/4" />
    </div>
  );
}

function ScoresTab() {
  const { data: allMatches, isLoading } = useAllMatches();
  const liveMatches =
    allMatches?.filter((m) => m.status === MatchStatus.live) ?? [];
  const recentMatches =
    allMatches?.filter((m) => m.status === MatchStatus.recent) ?? [];

  if (isLoading) {
    return (
      <div
        data-ocid="scores.loading_state"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {SKELETON_KEYS.map((k) => (
          <MatchCardSkeleton key={k} id={k} />
        ))}
      </div>
    );
  }

  const allVisible = [...liveMatches, ...recentMatches];

  if (allVisible.length === 0) {
    return (
      <div
        data-ocid="scores.empty_state"
        className="text-center py-16 text-muted-foreground"
      >
        <Radio className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <p className="text-sm">No live or recent matches at the moment.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {liveMatches.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-red-600 uppercase tracking-wide mb-3 flex items-center gap-2">
            <Radio className="w-4 h-4 animate-pulse" /> Live Now
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {liveMatches.map((m, i) => (
              <MatchCard
                key={`${m.homeTeam}-${m.awayTeam}-live`}
                match={m}
                index={i + 1}
              />
            ))}
          </div>
        </section>
      )}
      {recentMatches.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-3">
            Recent Results
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recentMatches.map((m, i) => (
              <MatchCard
                key={`${m.homeTeam}-${m.awayTeam}-recent`}
                match={m}
                index={liveMatches.length + i + 1}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ScheduleTab() {
  const { data: upcoming, isLoading } = useUpcomingMatches();

  if (isLoading) {
    return (
      <div data-ocid="schedule.loading_state" className="space-y-3">
        {SKELETON_KEYS.slice(0, 5).map((k) => (
          <div
            key={k}
            className="flex gap-4 p-4 border border-border rounded-lg"
          >
            <Skeleton className="h-10 w-16" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!upcoming || upcoming.length === 0) {
    return (
      <div
        data-ocid="schedule.empty_state"
        className="text-center py-16 text-muted-foreground"
      >
        <CalendarDays className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <p className="text-sm">No upcoming matches scheduled.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {upcoming.map((match, i) => {
        const matchDate = new Date(Number(match.date / BigInt(1_000_000)));
        return (
          <div
            key={`${match.homeTeam}-${match.awayTeam}-${String(match.date)}`}
            data-ocid={`schedule.row.${i + 1}`}
            className="flex flex-col sm:flex-row sm:items-center gap-3 p-4 bg-card border border-border rounded-lg hover:border-primary/30 transition-colors"
          >
            <div className="flex-shrink-0 text-center bg-secondary rounded-lg px-3 py-2 min-w-[70px]">
              <div className="text-xs text-muted-foreground">
                {matchDate.toLocaleDateString("en-US", { month: "short" })}
              </div>
              <div className="text-xl font-bold font-display text-foreground leading-tight">
                {matchDate.getDate()}
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                {matchTypeBadge(match.matchType)}
              </div>
              <p className="font-semibold text-foreground text-sm">
                {match.homeTeam}{" "}
                <span className="text-muted-foreground font-normal">vs</span>{" "}
                {match.awayTeam}
              </p>
              <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                <MapPin className="w-3 h-3" />
                {match.venue}
              </p>
            </div>
            <div className="flex-shrink-0 text-xs text-muted-foreground flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {matchDate.toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function NewsCard({ item, index }: { item: NewsItem; index: number }) {
  return (
    <article
      data-ocid={`news.item.${index}`}
      className="py-4 border-b border-border last:border-0"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-foreground text-sm leading-snug mb-1 font-display">
            {item.headline}
          </h3>
          <p className="text-sm text-muted-foreground leading-relaxed mb-2 line-clamp-2">
            {item.summary}
          </p>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <span className="font-medium text-primary">{item.source}</span>
            <span>{timeAgo(item.publishedDate)}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

function NewsTab() {
  const { data: news, isLoading } = useAllNews();

  if (isLoading) {
    return (
      <div data-ocid="news.loading_state" className="space-y-4">
        {SKELETON_KEYS.map((k) => (
          <div key={k} className="py-4 border-b border-border space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-1/3" />
          </div>
        ))}
      </div>
    );
  }

  if (!news || news.length === 0) {
    return (
      <div
        data-ocid="news.empty_state"
        className="text-center py-16 text-muted-foreground"
      >
        <Newspaper className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <p className="text-sm">No news available right now.</p>
      </div>
    );
  }

  return (
    <div>
      {news.map((item, i) => (
        <NewsCard
          key={`${item.source}-${String(item.publishedDate)}`}
          item={item}
          index={i + 1}
        />
      ))}
    </div>
  );
}

function CricketApp() {
  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Top bar */}
      <div className="bg-primary h-1" />

      {/* Header */}
      <header className="border-b border-border bg-background sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold font-display text-foreground tracking-tight">
              🏏 Cricket Daily
            </h1>
            <p className="text-xs text-muted-foreground mt-0.5">{today}</p>
          </div>
          <Badge
            variant="outline"
            className="text-xs border-primary/30 text-primary hidden sm:flex"
          >
            Updated live
          </Badge>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-6">
        <Tabs defaultValue="scores">
          <TabsList className="mb-6 w-full sm:w-auto bg-secondary border border-border">
            <TabsTrigger
              value="scores"
              data-ocid="scores.tab"
              className="flex items-center gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Radio className="w-3.5 h-3.5" />
              Live & Recent
            </TabsTrigger>
            <TabsTrigger
              value="schedule"
              data-ocid="schedule.tab"
              className="flex items-center gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <CalendarDays className="w-3.5 h-3.5" />
              Schedule
            </TabsTrigger>
            <TabsTrigger
              value="news"
              data-ocid="news.tab"
              className="flex items-center gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
            >
              <Newspaper className="w-3.5 h-3.5" />
              News
            </TabsTrigger>
          </TabsList>

          <TabsContent value="scores">
            <ScoresTab />
          </TabsContent>
          <TabsContent value="schedule">
            <ScheduleTab />
          </TabsContent>
          <TabsContent value="news">
            <NewsTab />
          </TabsContent>
        </Tabs>
      </main>

      {/* Footer */}
      <footer className="border-t border-border mt-auto">
        <div className="max-w-4xl mx-auto px-4 py-4 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Cricket Daily. Built with ❤️ using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary hover:underline"
          >
            caffeine.ai
          </a>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CricketApp />
    </QueryClientProvider>
  );
}
