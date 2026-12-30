export type ChatStage =
  | "idle"
  | "available_area"
  | "location_area"
  | "size_value"
  | "budget_value"
  | "buy_location"
  | "buy_type"
  | "buy_size_budget"
  | "sell_name"
  | "sell_location"
  | "sell_type"
  | "sell_size"
  | "visit_property"
  | "visit_date";

export interface ChatState {
  stage: ChatStage;
  /** Only information the visitor explicitly provided. Never invented. */
  data: Record<string, string>;
}

export interface ChatAction {
  kind: "call" | "whatsapp";
  label: string;
  href: string;
}

export interface ChatReply {
  text: string;
  actions?: ChatAction[];
  suggestions?: string[];
}

export interface ChatMessage extends ChatReply {
  id: string;
  sender: "bot" | "user";
}

export interface ChatResponse {
  reply: ChatReply;
  state: ChatState;
}

/**
 * Future AI integration point.
 * Replace the local rule-based engine with an implementation of this interface
 * (e.g. a server-side API route that calls an AI provider) without changing the UI.
 * Never place secret API keys in frontend code.
 */
export interface ChatProvider {
  respond(input: string, state: ChatState): Promise<ChatResponse> | ChatResponse;
}
