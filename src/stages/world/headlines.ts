/**
 * What the news says when a headline hits a market: two boosts and two
 * freezes per market, by gig id. The rules decide which market and which
 * kind; the view picks the line.
 */
export interface HeadlineLines {
  boost: readonly string[];
  freeze: readonly string[];
}

export const HEADLINES: Readonly<Record<string, HeadlineLines>> = {
  "north-america": {
    boost: ["Senator asks your chatbot to write the AI bill. It does.", "Wall Street learns your name, mispronounces it bullishly"],
    freeze: ["Congress holds a hearing. Nobody knows what a model is", "FTC asks what you do with the data. You ask what data"],
  },
  "europe": {
    boost: ["Brussels fines you, then buys an enterprise licence", "Your cookie banner wins a design award"],
    freeze: ["New regulation drops: 900 pages, 3 of them about you", "Every user clicks 'Reject all' at once"],
  },
  "asia-pacific": {
    boost: ["Your mascot goes viral, sells out as a plush", "A super-app adds you as a mini-app inside a mini-app"],
    freeze: ["A local rival ships your roadmap, faster and cheaper", "Great Firewall upgrades, your app is now a rumour"],
  },
  "south-asia": {
    boost: ["Cricket star endorses you between overs", "A billion people forward your app on family groups"],
    freeze: ["Data must stay in country; your servers are in Iceland", "Monsoon of support tickets, all in 22 languages"],
  },
  "latin-america": {
    boost: ["Your app gets its own telenovela", "Fintech unicorns discover you, pay in exposure and pesos"],
    freeze: ["Currency devalues overnight; your prices are now a joke", "Central bank asks what a 'token' is, freezes it to be safe"],
  },
  "middle-east-africa": {
    boost: ["Sovereign fund buys a stake 'for the vibes'", "Mobile money users adopt you faster than your servers can count"],
    freeze: ["Desert data centre overheats, demands a pay rise", "Regulator wants an office, a licence and a local co-founder"],
  },
  "oceania": {
    boost: ["Your logo appears on a cricket bat, then a sheep", "Users love you, though everything else there bites"],
    freeze: ["Undersea cable chewed by a shark with opinions", "Government passes a law against your algorithm, by name"],
  },
};

/** The line for a headline: the `n`th of its market's lines of that kind (wrapping). */
export function headlineText(gigId: string, kind: "boost" | "freeze", n: number): string {
  const lines = HEADLINES[gigId]?.[kind];
  if (!lines || lines.length === 0) return kind === "boost" ? "Markets love you this week" : "Regulators noticed you this week";
  return lines[((n % lines.length) + lines.length) % lines.length]!;
}
