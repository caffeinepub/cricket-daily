import { useQuery } from "@tanstack/react-query";
import type { Match, NewsItem } from "../backend.d";
import { useActor } from "./useActor";

export function useAllMatches() {
  const { actor, isFetching } = useActor();
  return useQuery<Match[]>({
    queryKey: ["allMatches"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllMatches();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpcomingMatches() {
  const { actor, isFetching } = useActor();
  return useQuery<Match[]>({
    queryKey: ["upcomingMatches"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUpcomingMatches();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllNews() {
  const { actor, isFetching } = useActor();
  return useQuery<NewsItem[]>({
    queryKey: ["allNews"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getRecentNews(BigInt(20));
    },
    enabled: !!actor && !isFetching,
  });
}
