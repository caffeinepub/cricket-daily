import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Time "mo:core/Time";
import Text "mo:core/Text";

actor {
  // Type Definitions
  type MatchType = {
    #test;
    #odi;
    #t20;
  };

  type MatchStatus = {
    #live;
    #recent;
    #upcoming;
  };

  type Match = {
    homeTeam : Text;
    awayTeam : Text;
    homeScore : ?Text;
    awayScore : ?Text;
    matchType : MatchType;
    venue : Text;
    date : Time.Time;
    status : MatchStatus;
    winner : ?Text;
  };

  type NewsItem = {
    headline : Text;
    summary : Text;
    source : Text;
    publishedDate : Time.Time;
  };

  // Seed Data
  var matches : [Match] = [
    {
      homeTeam = "India";
      awayTeam = "Australia";
      homeScore = ?"345/7";
      awayScore = ?"275";
      matchType = #odi;
      venue = "Wankhede Stadium, Mumbai";
      date = 1_761_153_599_000_000;
      status = #recent;
      winner = ?"India";
    },
    {
      homeTeam = "England";
      awayTeam = "Pakistan";
      homeScore = ?"-";
      awayScore = ?"-";
      matchType = #test;
      venue = "Lord's, London";
      date = 1_761_161_999_000_000;
      status = #upcoming;
      winner = null;
    },
    {
      homeTeam = "South Africa";
      awayTeam = "New Zealand";
      homeScore = ?"180/4";
      awayScore = ?"179/8";
      matchType = #t20;
      venue = "Newlands, Cape Town";
      date = 1_761_158_399_000_000;
      status = #live;
      winner = null;
    },
    {
      homeTeam = "Bangladesh";
      awayTeam = "West Indies";
      homeScore = ?"212";
      awayScore = ?"213/6";
      matchType = #odi;
      venue = "Sher-e-Bangla National Stadium, Dhaka";
      date = 1_761_110_399_000_000;
      status = #recent;
      winner = ?"West Indies";
    },
    {
      homeTeam = "Sri Lanka";
      awayTeam = "Afghanistan";
      homeScore = ?"-";
      awayScore = ?"-";
      matchType = #t20;
      venue = "R Premadasa Stadium, Colombo";
      date = 1_761_177_999_000_000;
      status = #upcoming;
      winner = null;
    },
    {
      homeTeam = "India";
      awayTeam = "England";
      homeScore = ?"320/9";
      awayScore = ?"311";
      matchType = #odi;
      venue = "Eden Gardens, Kolkata";
      date = 1_761_099_199_000_000;
      status = #recent;
      winner = ?"India";
    },
    {
      homeTeam = "Australia";
      awayTeam = "South Africa";
      homeScore = ?"-";
      awayScore = ?"-";
      matchType = #odi;
      venue = "Melbourne Cricket Ground, Melbourne";
      date = 1_761_187_999_000_000;
      status = #upcoming;
      winner = null;
    },
    {
      homeTeam = "Pakistan";
      awayTeam = "India";
      homeScore = ?"480";
      awayScore = ?"322";
      matchType = #test;
      venue = "National Stadium, Karachi";
      date = 1_761_089_199_000_000;
      status = #recent;
      winner = ?"Pakistan";
    },
    {
      homeTeam = "England";
      awayTeam = "Sri Lanka";
      homeScore = ?"155/3";
      awayScore = ?"154";
      matchType = #t20;
      venue = "The Oval, London";
      date = 1_761_196_399_000_000;
      status = #live;
      winner = null;
    },
    {
      homeTeam = "West Indies";
      awayTeam = "Bangladesh";
      homeScore = ?"298";
      awayScore = ?"270";
      matchType = #odi;
      venue = "Kensington Oval, Bridgetown";
      date = 1_761_083_299_000_000;
      status = #recent;
      winner = ?"West Indies";
    },
  ];

  var news : [NewsItem] = [
    {
      headline = "India Clinches Thrilling ODI Series Against Australia";
      summary = "India secured a dramatic victory in the final ODI to win the series 3-2 against Australia.";
      source = "ESPN Cricinfo";
      publishedDate = 1_761_158_399_000_000;
    },
    {
      headline = "England Prepares for Test Series Against Pakistan";
      summary = "England gears up for a highly anticipated Test series on home soil against Pakistan.";
      source = "BBC Sport";
      publishedDate = 1_761_161_999_000_000;
    },
    {
      headline = "South Africa Dominates New Zealand in T20 Clash";
      summary = "South Africa continues its winning streak with a strong performance against New Zealand.";
      source = "Sky Sports";
      publishedDate = 1_761_158_399_000_000;
    },
    {
      headline = "Upcoming Series: Sri Lanka vs Afghanistan T20s";
      summary = "Cricket fans are eagerly awaiting the upcoming T20 series between Sri Lanka and Afghanistan.";
      source = "Cricbuzz";
      publishedDate = 1_761_177_999_000_000;
    },
    {
      headline = "Bangladesh Falls Short in ODI Against West Indies";
      summary = "West Indies emerged victorious in a closely contested ODI match against Bangladesh.";
      source = "The Hindu";
      publishedDate = 1_761_110_399_000_000;
    },
  ];

  // Query Functions
  public query ({ caller }) func getAllMatches() : async [Match] {
    matches;
  };

  public query ({ caller }) func getLiveMatches() : async [Match] {
    matches.values().toArray().filter(func(m) { m.status == #live });
  };

  public query ({ caller }) func getRecentResults() : async [Match] {
    matches.values().toArray().filter(func(m) { m.status == #recent });
  };

  public query ({ caller }) func getUpcomingMatches() : async [Match] {
    matches.values().toArray().filter(func(m) { m.status == #upcoming });
  };

  public query ({ caller }) func getAllNewsItems() : async [NewsItem] {
    news;
  };

  public query ({ caller }) func getMatchesByTeam(team : Text) : async [Match] {
    matches.values().toArray().filter(
      func(m) {
        m.homeTeam.contains(#text team) or m.awayTeam.contains(#text team);
      }
    );
  };

  public query ({ caller }) func getMatchesByVenue(venue : Text) : async [Match] {
    matches.values().toArray().filter(
      func(m) { m.venue.contains(#text venue) }
    );
  };

  public query ({ caller }) func getRecentNews(limit : Nat) : async [NewsItem] {
    let count = if (limit > news.size()) { news.size() } else { limit };
    news.sliceToArray(0, count);
  };

  public query ({ caller }) func getMatchesByType(matchType : MatchType) : async [Match] {
    matches.values().toArray().filter(
      func(m) { m.matchType == matchType }
    );
  };

  public query ({ caller }) func getMatchesByDate(date : Time.Time) : async [Match] {
    matches.values().toArray().filter(
      func(m) { m.date == date }
    );
  };
};
