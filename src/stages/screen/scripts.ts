/**
 * What the Claude window shows while a microtask is worked: the prompt the
 * character types and the answer Claude writes back, line by line. Each gig
 * has a few exchanges that take turns, so the window does not repeat itself
 * every two seconds. Pure data and text arithmetic: no game state.
 */

export interface Exchange {
  prompt: string;
  /** The answer, one entry per line. A line starting with "`" is shown as code. */
  answer: string[];
}

const SCRIPTS: Record<string, Exchange[]> = {
  pdf: [
    {
      prompt: "summarise this 84-page PDF. client says nobody on the team has read it",
      answer: ["Here's the gist, in three bullets:", "- The report recommends doing more.", "- Page 41 contradicts page 12.", "- Nobody will read this summary either."],
    },
    {
      prompt: "tl;dr this whitepaper on synergy-driven AI pls",
      answer: ["In short: AI will change everything.", "It does not say how, or when.", "Key takeaway: there is a webinar on Thursday."],
    },
    {
      prompt: "summarise the meeting notes. make it sound like decisions were made",
      answer: ["Decisions made:", "1. Circle back next week.", "2. Take it offline.", "3. Align on the alignment."],
    },
  ],
  email: [
    {
      prompt: "rewrite this so I sound busy but available",
      answer: ["Hi Dana,", "Slammed this week, but I made time for you.", "Let's sync Thursday. I'll move things around.", "Best, Sent from my phone (I am on the sofa)"],
    },
    {
      prompt: "make \"no\" sound like \"yes, later\"",
      answer: ["Love this idea!", "Let's revisit when bandwidth frees up in Q3.", "Genuinely excited to explore it then :)"],
    },
    {
      prompt: "client asks why it's late. it's late because I slept",
      answer: ["Thanks so much for your patience!", "We took extra time to get this exactly right.", "Quality is our number one priority.", "It ships today. Probably."],
    },
  ],
  formula: [
    {
      prompt: "why does =SUM(B2:B9) say #REF! ???",
      answer: ["Column B was deleted, so the range broke.", "`=SUM(C2:C9)", "Also: stop deleting columns at 3 AM."],
    },
    {
      prompt: "vlookup gives #N/A on every row. help",
      answer: ["The IDs have trailing spaces.", "`=VLOOKUP(TRIM(A2), Data!A:D, 4, FALSE)", "Fixed 1,204 rows. You're welcome."],
    },
    {
      prompt: "make the total turn green when we hit target",
      answer: ["Conditional format, custom formula:", "`=$F$12>=Target", "Fill: green. Morale: up 12%."],
    },
  ],
  products: [
    {
      prompt: "20 descriptions for scented candles. client wants premium",
      answer: ["NOCTURNE: cedar, smoke and quiet ambition.", "MONDAY: smells like a fresh start. Again.", "EQUITY: vests over four burns.", "...17 more, all just as premium."],
    },
    {
      prompt: "descriptions for office chairs. make them sound expensive",
      answer: ["THE FOUNDER: lumbar support for big decisions.", "THE PIVOT: swivels 360, like your strategy.", "THE RUNWAY: lasts longer than yours."],
    },
    {
      prompt: "describe these socks like they change lives",
      answer: ["STRIDE: engineered for people who walk.", "ANKLE: premium coverage where it counts.", "Mindful cotton. Ethically vague."],
    },
  ],
  landing: [
    {
      prompt: "landing page for an AI app that does... something. launch is tomorrow",
      answer: ["`<h1>Work smarter. Not harder. Not at all.</h1>", "`<button>Join the waitlist</button>", "`<p>Trusted by teams at Company.</p>", "Deployed. Waitlist: 3 (your mum, twice)."],
    },
    {
      prompt: "landing page for my friend's uber for houseplants",
      answer: ["`<h1>Your ficus, on demand.</h1>", "`<ol><li>Plant</li><li>???</li><li>Bloom</li></ol>", "`<button>Get early access</button>", "Lighthouse score: 98. Plants: 0."],
    },
    {
      prompt: "make the hero section pop but keep it minimal",
      answer: ["`<h1 class=\"pop minimal\">Less.</h1>", "Added 40px of whitespace and one gradient.", "It now pops. Minimally."],
    },
  ],
};

const FALLBACK: Exchange[] = [{ prompt: "help me with this task", answer: ["On it.", "Done. That will be one microtask."] }];

/** What clients say when a microtask is delivered. */
export const CLIENT_REPLIES = [
  "Perfect, but can it be shorter? And longer?",
  "5 stars. Will ghost you next week.",
  "Did you use AI for this?",
  "Love it. Can you do the next one for exposure?",
  "Great work! Sending payment in 30-60 business days.",
  "Can you make it pop more?",
  "Thanks!! My boss thinks I did it.",
  "This is exactly what I asked for. Not what I wanted, though.",
  "Platform fee: 20%. Vibes fee: priceless.",
];

/** The exchange for the n-th time a gig is worked, taking turns. */
export function exchangeFor(gigId: string, n: number): Exchange {
  const list = SCRIPTS[gigId] ?? FALLBACK;
  return list[((n % list.length) + list.length) % list.length]!;
}

/** Share of a gig's progress spent typing the prompt; then a beat of thinking, then the answer. */
export const TYPE_END = 0.2;
export const THINK_END = 0.3;

export type Phase = "typing" | "thinking" | "answering";

export interface ChatFrame {
  phase: Phase;
  /** The part of the prompt typed so far (all of it once sent). */
  typedPrompt: string;
  /** The answer lines written so far; the last one may be partial. */
  lines: string[];
}

/** What the chat shows at a given gig progress (0 to 1). */
export function chatFrame(exchange: Exchange, progress: number): ChatFrame {
  const p = Math.min(Math.max(progress, 0), 1);
  if (p < TYPE_END) {
    const chars = Math.floor((exchange.prompt.length * p) / TYPE_END);
    return { phase: "typing", typedPrompt: exchange.prompt.slice(0, chars), lines: [] };
  }
  if (p < THINK_END) return { phase: "thinking", typedPrompt: exchange.prompt, lines: [] };
  const total = exchange.answer.reduce((sum, line) => sum + line.length, 0);
  let chars = Math.ceil((total * (p - THINK_END)) / (1 - THINK_END));
  const lines: string[] = [];
  for (const line of exchange.answer) {
    if (chars <= 0) break;
    lines.push(line.slice(0, chars));
    chars -= line.length;
  }
  return { phase: "answering", typedPrompt: exchange.prompt, lines };
}
