import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface Match {
    matchType: MatchType;
    status: MatchStatus;
    venue: string;
    homeTeam: string;
    date: Time;
    winner?: string;
    homeScore?: string;
    awayTeam: string;
    awayScore?: string;
}
export interface NewsItem {
    source: string;
    publishedDate: Time;
    headline: string;
    summary: string;
}
export enum MatchStatus {
    upcoming = "upcoming",
    live = "live",
    recent = "recent"
}
export enum MatchType {
    odi = "odi",
    t20 = "t20",
    test = "test"
}
export interface backendInterface {
    getAllMatches(): Promise<Array<Match>>;
    getAllNewsItems(): Promise<Array<NewsItem>>;
    getLiveMatches(): Promise<Array<Match>>;
    getMatchesByDate(date: Time): Promise<Array<Match>>;
    getMatchesByTeam(team: string): Promise<Array<Match>>;
    getMatchesByType(matchType: MatchType): Promise<Array<Match>>;
    getMatchesByVenue(venue: string): Promise<Array<Match>>;
    getRecentNews(limit: bigint): Promise<Array<NewsItem>>;
    getRecentResults(): Promise<Array<Match>>;
    getUpcomingMatches(): Promise<Array<Match>>;
}
