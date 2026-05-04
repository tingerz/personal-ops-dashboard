import {
  addDays,
  addWeeks,
  nextMonday,
  nextFriday,
  startOfTomorrow,
  setHours,
} from "date-fns";

export type Category = "follow-up" | "task" | "reminder";
export type Priority = "high" | "medium" | "low";

interface ClassificationResult {
  title: string;
  category: Category;
  priority: Priority;
  suggestedDate: Date | null;
  contactName: string | null;
  source: "manual" | "email" | "meeting" | "calendar";
}

const FOLLOW_UP_PATTERNS = [
  /follow[- ]?up/i,
  /get back to/i,
  /check in with/i,
  /reach out/i,
  /ping\s/i,
  /respond to/i,
  /reply to/i,
  /waiting on/i,
  /heard back/i,
  /circle back/i,
  /touch base/i,
  /reconnect/i,
];

const REMINDER_PATTERNS = [
  /remind(er)?/i,
  /don'?t forget/i,
  /remember to/i,
  /make sure to/i,
  /note to self/i,
  /heads up/i,
];

const HIGH_PRIORITY_PATTERNS = [
  /urgent/i,
  /asap/i,
  /critical/i,
  /important/i,
  /deadline/i,
  /overdue/i,
  /eod\b/i,
  /end of day/i,
  /blocker/i,
  /emergency/i,
];

const LOW_PRIORITY_PATTERNS = [
  /when(ever)? you (get a chance|can|have time)/i,
  /no rush/i,
  /low priority/i,
  /nice to have/i,
  /eventually/i,
  /someday/i,
  /fyi/i,
];

const SOURCE_PATTERNS: { pattern: RegExp; source: ClassificationResult["source"] }[] = [
  { pattern: /\b(email|inbox|gmail|outlook|mail)\b/i, source: "email" },
  { pattern: /\b(meeting|call|zoom|standup|sync|1:1|retro)\b/i, source: "meeting" },
  { pattern: /\b(calendar|event|appointment|schedule)\b/i, source: "calendar" },
];

const CONTACT_PATTERN = /(?:with|from|to|for|@)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/g;

interface DateMatch {
  pattern: RegExp;
  resolver: () => Date;
}

const DATE_MATCHERS: DateMatch[] = [
  { pattern: /\btoday\b/i, resolver: () => setHours(new Date(), 17) },
  { pattern: /\btomorrow\b/i, resolver: () => startOfTomorrow() },
  { pattern: /\bnext week\b/i, resolver: () => nextMonday(new Date()) },
  { pattern: /\bthis week\b/i, resolver: () => nextFriday(new Date()) },
  { pattern: /\bnext monday\b/i, resolver: () => nextMonday(addWeeks(new Date(), 0)) },
  { pattern: /\bnext friday\b/i, resolver: () => nextFriday(addWeeks(new Date(), 0)) },
  { pattern: /\bin (\d+) days?\b/i, resolver: () => addDays(new Date(), 1) },
  { pattern: /\bend of week\b/i, resolver: () => nextFriday(new Date()) },
  { pattern: /\beod\b/i, resolver: () => setHours(new Date(), 17) },
  { pattern: /\basap\b/i, resolver: () => new Date() },
  { pattern: /\bbefore meeting\b/i, resolver: () => startOfTomorrow() },
];

function extractDaysCount(text: string): number | null {
  const match = text.match(/\bin (\d+) days?\b/i);
  return match ? parseInt(match[1], 10) : null;
}

function cleanTitle(text: string): string {
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^(remind me to|remember to|don't forget to|note to self:?)\s*/i, "");
  cleaned = cleaned.replace(/\s*(today|tomorrow|next week|this week|eod|asap|before meeting)\s*/gi, " ");
  cleaned = cleaned.trim();
  if (cleaned.length > 0) {
    cleaned = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }
  return cleaned;
}

export function classify(rawText: string): ClassificationResult {
  const text = rawText.trim();

  let category: Category = "task";
  if (FOLLOW_UP_PATTERNS.some((p) => p.test(text))) {
    category = "follow-up";
  } else if (REMINDER_PATTERNS.some((p) => p.test(text))) {
    category = "reminder";
  }

  let priority: Priority = "medium";
  if (HIGH_PRIORITY_PATTERNS.some((p) => p.test(text))) {
    priority = "high";
  } else if (LOW_PRIORITY_PATTERNS.some((p) => p.test(text))) {
    priority = "low";
  }

  let suggestedDate: Date | null = null;
  for (const matcher of DATE_MATCHERS) {
    if (matcher.pattern.test(text)) {
      if (matcher.pattern.source.includes("(\\d+)")) {
        const days = extractDaysCount(text);
        if (days) {
          suggestedDate = addDays(new Date(), days);
          break;
        }
      }
      suggestedDate = matcher.resolver();
      break;
    }
  }

  if (!suggestedDate) {
    if (category === "follow-up") {
      suggestedDate = addDays(new Date(), 2);
    } else if (priority === "high") {
      suggestedDate = startOfTomorrow();
    }
  }

  let source: ClassificationResult["source"] = "manual";
  for (const { pattern, source: s } of SOURCE_PATTERNS) {
    if (pattern.test(text)) {
      source = s;
      break;
    }
  }

  let contactName: string | null = null;
  const contactMatches = [...text.matchAll(CONTACT_PATTERN)];
  if (contactMatches.length > 0) {
    contactName = contactMatches[0][1];
  }

  const title = cleanTitle(text);

  return {
    title: title || text,
    category,
    priority,
    suggestedDate,
    contactName,
    source,
  };
}
