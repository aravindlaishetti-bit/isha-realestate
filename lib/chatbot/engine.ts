import { BRAND } from "@/lib/constants";
import { DEFAULT_WHATSAPP_HREF } from "@/lib/whatsapp";
import type {
  ChatAction,
  ChatProvider,
  ChatReply,
  ChatResponse,
  ChatState,
} from "./types";

export const CHAT_SUGGESTIONS = [
  "Available land",
  "Buy land",
  "Sell land",
  "Site visit",
  "Clear title",
  "Contact",
] as const;

export const CONTACT_ACTIONS: ChatAction[] = [
  {
    kind: "call",
    label: "Call Now",
    href: BRAND.phoneHref,
  },
  {
    kind: "whatsapp",
    label: "WhatsApp",
    href: DEFAULT_WHATSAPP_HREF,
  },
];

export function getGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return "Good Morning!";
  if (hour >= 12 && hour < 17) return "Good Afternoon!";
  return "Good Evening!";
}

export function getInitialBotMessages(date: Date = new Date()): ChatReply[] {
  return [
    {
      text: `${getGreeting(date)} Welcome to ${BRAND.name}.`,
    },
    {
      text: "I'm your virtual assistant. How may I help you?",
      suggestions: [...CHAT_SUGGESTIONS],
    },
  ];
}

type Intent =
  | "buy"
  | "sell"
  | "site-visit"
  | "clear-title"
  | "contact"
  | "whatsapp"
  | "available"
  | "location"
  | "size"
  | "budget"
  | "greeting"
  | "thanks"
  | "unknown";

const STRONG_INTENT_PATTERNS: Array<[Intent, RegExp]> = [
  ["site-visit", /\b(site\s*visit|site\s*inspection|book\s*a\s*visit|schedule\s*a\s*visit|visit\s*(a|the)?\s*(site|property|land|plot)|see\s*the\s*(land|site|property))\b/i],
  ["clear-title", /\b(clear\s*title|title\s*deed|title|documents?|documentation|pattadar|encumbrance|legal\s*(verification|advice|check)|deed|land\s*records?|land\s*papers?)\b/i],
  ["sell", /\b(sell|selling|seller|list\s*my\s*land|sale\s*of\s*my\s*land)\b/i],
  ["buy", /\b(buy|buying|purchase|purchasing|looking\s*to\s*buy|want\s*to\s*buy)\b/i],
  ["whatsapp", /\b(whatsapp|wa\.me)\b/i],
  ["contact", /\b(contact|phone|call|number|reach\s*(you|us)|email|address|talk\s*to\s*(a|the)\s*(person|team|human)|located)\b/i],
  ["greeting", /^\s*(hi|hello|hey|namaste|namaskar|good\s*(morning|afternoon|evening))\b/i],
  ["thanks", /\b(thank\s*you|thanks|appreciate\s*it|bye|goodbye)\b/i],
];

const SOFT_INTENT_PATTERNS: Array<[Intent, RegExp]> = [
  ["available", /\b(available|availability|listings?|current\s*options|what\s*(properties|plots|lands?|do\s*you\s*have)|do\s*you\s*have\s*(any|plots|land))\b/i],
  ["location", /\b(location|locations|area|mandal|district|where\s*(are|is|should)|connectivity|surroundings|hyderabad|telangana|warangal|chevella)\b/i],
  ["size", /\b(sizes?|sq\.?\s*ft|sq\.?\s*yards?|acres?|guntas?|plot\s*sizes?|land\s*sizes?|how\s*much\s*land)\b/i],
  ["budget", /\b(budget|price|pricing|cost|rates?|how\s*much|lakh|crore|rupees|₹)\b/i],
];

const SIZE_PATTERN = /\b\d[\d,.]*\s*(sq\.?\s*(ft|feet|yards?|yds?)|acres?|ac\.?|guntas?|gts?|cents?|sqm|sq\.?\s*m)\b/i;
const BUDGET_PATTERN = /(\b\d[\d,.]*\s*(lakh|lakhs|lac|lacs|crore|crores|cr|k|rs\.?|inr|₹)\b)|(₹\s*\d)/i;

function matchIntent(text: string, inActiveStage: boolean): Intent {
  for (const [intent, pattern] of STRONG_INTENT_PATTERNS) {
    if (pattern.test(text)) return intent;
  }

  // Inside a form-like conversation, short replies such as "Chevella" or
  // "Residential plots" are answers to the current question, not new intents.
  if (inActiveStage) {
    const looksLikeQuestion =
      text.includes("?") ||
      /^(what|which|where|how|do\s+you|can\s+you|is\s+there|are\s+there|i\s+want\s+to\s+know)\b/i.test(text);
    if (!looksLikeQuestion) return "unknown";
  }

  for (const [intent, pattern] of SOFT_INTENT_PATTERNS) {
    if (pattern.test(text)) return intent;
  }
  return "unknown";
}

function withContact(text: string, suggestions?: string[]): ChatReply {
  return { text, actions: CONTACT_ACTIONS, suggestions };
}

function askContact(lead?: string): ChatReply {
  const prefix = lead ? `${lead} ` : "";
  return withContact(
    `${prefix}Please contact our team at ${BRAND.phone} or chat on WhatsApp for detailed information.`,
    ["Contact", "Site visit"]
  );
}

function startBuy(): ChatReply {
  return {
    text: "Sure! Which area or mandal are you interested in?",
    suggestions: ["Hyderabad", "Telangana", "Contact"],
  };
}

function startSell(): ChatReply {
  return { text: "Sure! May I know your name?" };
}

function startSiteVisit(): ChatReply {
  return {
    text: "Which property or location would you like to visit?",
    suggestions: ["Hyderabad", "Contact"],
  };
}

function nextReply(input: string, state: ChatState): ChatResponse {
  const text = input.trim();
  const inActiveStage = state.stage !== "idle";
  const intent = matchIntent(text, inActiveStage);
  const data = { ...state.data };

  // Explicit strong intents and questions always switch topics.
  if (intent === "greeting") {
    return {
      reply: {
        text: `${getGreeting()} Welcome to ${BRAND.name}! I'm your virtual assistant. How may I help you?`,
        suggestions: [...CHAT_SUGGESTIONS],
      },
      state: { stage: "idle", data },
    };
  }

  if (intent === "buy") {
    return { reply: startBuy(), state: { stage: "buy_location", data: {} } };
  }

  if (intent === "sell") {
    return { reply: startSell(), state: { stage: "sell_name", data: {} } };
  }

  if (intent === "site-visit") {
    return { reply: startSiteVisit(), state: { stage: "visit_property", data: {} } };
  }

  if (intent === "clear-title") {
    return {
      reply: {
        text: `Document guidance and enquiries are available. Please have final legal verification completed by a qualified property lawyer. We do not guarantee clear titles or legal approvals. For document enquiries, call ${BRAND.phone}.`,
        actions: CONTACT_ACTIONS,
        suggestions: ["Contact", "Available land"],
      },
      state: { stage: "idle", data: {} },
    };
  }

  if (intent === "whatsapp") {
    return {
      reply: {
        text: `You can chat with our team on WhatsApp. We can share available details and answer your questions there.`,
        actions: CONTACT_ACTIONS,
        suggestions: ["Available land", "Contact"],
      },
      state: { stage: "idle", data: {} },
    };
  }

  if (intent === "contact") {
    return {
      reply: {
        text: `You can reach ${BRAND.name} at ${BRAND.phone}. We are based in ${BRAND.location}.`,
        actions: CONTACT_ACTIONS,
        suggestions: ["Buy land", "Site visit"],
      },
      state: { stage: "idle", data: {} },
    };
  }

  if (intent === "thanks") {
    return {
      reply: withContact(
        `You're welcome! For detailed information and assistance, please call ${BRAND.phone} or contact us through WhatsApp.`
      ),
      state: { stage: "idle", data: {} },
    };
  }

  // Stage-aware answers (no new topic intent detected).
  switch (state.stage) {
    case "available_area":
      return {
        reply: askContact("Thank you!"),
        state: { stage: "idle", data: { ...data, area: text } },
      };
    case "location_area":
      return {
        reply: askContact("Thank you! We can share location and area information on enquiry."),
        state: { stage: "idle", data: { ...data, area: text } },
      };
    case "size_value":
      return {
        reply: askContact("Thank you!"),
        state: { stage: "idle", data: { ...data, size: text } },
      };
    case "budget_value":
      return {
        reply: askContact("Thank you!"),
        state: { stage: "idle", data: { ...data, budget: text } },
      };
    case "buy_location":
      return {
        reply: {
          text: "Thank you! What type of land are you looking for?",
          suggestions: ["Residential plots", "Agricultural land", "Contact"],
        },
        state: { stage: "buy_type", data: { ...data, location: text } },
      };
    case "buy_type":
      return {
        reply: {
          text: "What is your approximate budget and required size?",
        },
        state: { stage: "buy_size_budget", data: { ...data, landType: text } },
      };
    case "buy_size_budget":
      return {
        reply: {
          text: `Thank you! For availability, pricing and detailed property information, please contact our team at ${BRAND.phone}.`,
          actions: CONTACT_ACTIONS,
          suggestions: ["Site visit", "Clear title", "Contact"],
        },
        state: {
          stage: "idle",
          data: { ...data, budgetAndSize: text },
        },
      };
    case "sell_name":
      return {
        reply: {
          text: "Thank you! Which area or mandal is your land located in?",
        },
        state: { stage: "sell_location", data: { ...data, sellerName: text } },
      };
    case "sell_location":
      return {
        reply: {
          text: "What type of land are you selling?",
          suggestions: ["Residential plots", "Agricultural land"],
        },
        state: { stage: "sell_type", data: { ...data, location: text } },
      };
    case "sell_type":
      return {
        reply: {
          text: "What is the approximate size of your land?",
        },
        state: { stage: "sell_size", data: { ...data, landType: text } },
      };
    case "sell_size":
      return {
        reply: {
          text: `Thank you! To discuss selling your land, please call ${BRAND.phone} or contact us through WhatsApp.`,
          actions: CONTACT_ACTIONS,
          suggestions: ["Contact"],
        },
        state: { stage: "idle", data: { ...data, size: text } },
      };
    case "visit_property":
      return {
        reply: {
          text: "What is your preferred visit date?",
          suggestions: ["This weekend", "Next week"],
        },
        state: { stage: "visit_date", data: { ...data, propertyOrLocation: text } },
      };
    case "visit_date":
      return {
        reply: {
          text: `Thank you! To confirm your site visit, please call ${BRAND.phone} or contact us on WhatsApp.`,
          actions: CONTACT_ACTIONS,
          suggestions: ["Contact"],
        },
        state: { stage: "idle", data: { ...data, preferredDate: text } },
      };
    default:
      break;
  }

  // Idle soft intents.
  if (intent === "available") {
    return {
      reply: {
        text: "Which area or mandal are you interested in?",
        suggestions: ["Hyderabad", "Telangana", "Contact"],
      },
      state: { stage: "available_area", data: {} },
    };
  }

  if (intent === "location") {
    const isBusinessLocation = /\b(where\s*(are|is)\s*(you|your)|your\s*(office|location)|where\s*are\s*you\s*located)\b/i.test(text);
    return {
      reply: {
        text: isBusinessLocation
          ? `${BRAND.name} is based in ${BRAND.location}. Which preferred district, area or mandal are you looking for?`
          : "Which preferred district, area or mandal are you looking for?",
        suggestions: ["Hyderabad", "Warangal", "Contact"],
      },
      state: { stage: "location_area", data: {} },
    };
  }

  if (intent === "size") {
    if (SIZE_PATTERN.test(text)) {
      return {
        reply: askContact("Thank you! For available options matching your required size, our team can help."),
        state: { stage: "idle", data: { size: text } },
      };
    }
    return {
      reply: {
        text: "What is your required land size or plot size?",
        suggestions: ["200 sq yards", "1 acre", "Contact"],
      },
      state: { stage: "size_value", data: {} },
    };
  }

  if (intent === "budget") {
    if (BUDGET_PATTERN.test(text)) {
      return {
        reply: askContact("Thank you! For available options within your approximate budget, our team can help."),
        state: { stage: "idle", data: { budget: text } },
      };
    }
    return {
      reply: {
        text: "What is your approximate budget?",
        suggestions: ["Contact", "Available land"],
      },
      state: { stage: "budget_value", data: {} },
    };
  }

  // Fallback (exact polite response required).
  return {
    reply: {
      text: `Thank you for contacting ${BRAND.name}. For detailed information and assistance, please call ${BRAND.phone} or contact us through WhatsApp.`,
      actions: CONTACT_ACTIONS,
      suggestions: [...CHAT_SUGGESTIONS],
    },
    state: { stage: "idle", data: {} },
  };
}

/** Local FAQ / rule-based provider. Swappable for a server-backed AI provider later. */
export const localChatProvider: ChatProvider = {
  respond: nextReply,
};

export { nextReply as getBotResponse };
