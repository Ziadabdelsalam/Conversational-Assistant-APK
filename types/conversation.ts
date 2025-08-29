export interface Message {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
  intent?: string;
  extractedData?: any;
}

export interface ConversationContext {
  detectedIntent: string;
  conversationState: 'listening' | 'in_progress' | 'completed';
  extractedInformation: any;
  lastAction: any;
}

export interface Meeting {
  id: string;
  title: string;
  date: string;
  time: string;
  participants: string[];
  location?: string;
  status: 'upcoming' | 'completed' | 'cancelled';
}

export interface Email {
  id: string;
  subject: string;
  recipient: string;
  content: string;
  timestamp: Date;
  status: 'sent' | 'draft' | 'failed';
}

export interface ApiConfig {
  name: string;
  baseUrl: string;
  apiKey: string;
  enabled: boolean;
}

export interface ChatResponse {
  response: string;
  intent: string;
  entities: Record<string, any>;
  state: string;
  requires_confirmation: boolean;
  awaiting_confirmation: boolean;
  pending_action?: Record<string, any>;
  action_result?: Record<string, any>;
  suggestions: string[];
  history: Array<Record<string, any>>;
}