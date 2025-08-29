import { Message, ConversationContext } from '@/types/conversation';

export interface ChatRequest {
  message: string;
  session_id: string;
}

export interface ChatResponse {
  response: string;
  intent: string;
  entities: Record<string, any>;
  state: string;
  action_result?: Record<string, any>;
  requires_confirmation: boolean;
  suggestions: string[];
}

export interface SessionInfo {
  session_id: string;
  created_at: string;
  message_count: number;
  last_intent?: string;
  state: string;
}

export interface ActionConfirmation {
  session_id: string;
  confirmed: boolean;
}

export class ApiClient {
  private static instance: ApiClient;
  private baseUrl: string;
  private sessionId: string;

  public static getInstance(): ApiClient {
    if (!ApiClient.instance) {
      ApiClient.instance = new ApiClient();
    }
    return ApiClient.instance;
  }

  constructor() {
    // Default to Hugging Face Space URL
    this.baseUrl = 'https://ZiadAhmed-conversational-assistant-api.hf.space';
    this.sessionId = this.generateSessionId();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  async sendMessage(message: string): Promise<ChatResponse> {
    try {
      console.log('ApiClient: Sending message to:', `${this.baseUrl}/chat`);
      console.log('ApiClient: Full URL being used:', this.baseUrl);
      console.log('ApiClient: Network connectivity test starting...');
      console.log('ApiClient: Request payload:', {
        message,
        session_id: this.sessionId,
      });

      // Add a timeout to the fetch request
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      const response = await fetch(`${this.baseUrl}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        signal: controller.signal,
        body: JSON.stringify({
          message,
          session_id: this.sessionId,
        } as ChatRequest),
      });

      clearTimeout(timeoutId);
      console.log('ApiClient: Response status:', response.status);
      console.log('ApiClient: Response headers:', Object.fromEntries(response.headers.entries()));

      if (!response.ok) {
        const errorText = await response.text();
        console.error('ApiClient: Server error response:', errorText);
        throw new Error(`HTTP ${response.status}: ${response.statusText}${errorText ? ` - ${errorText}` : ''}`);
      }

      const result = await response.json();
      console.log('ApiClient: Successful response:', result);
      return result;
    } catch (error: any) {
      console.error('ApiClient: Failed to send message:', error);
      
      // More detailed error logging
      if (error.name === 'AbortError') {
        console.error('ApiClient: Request timed out after 30 seconds');
        throw new Error('Request timed out. Please check your internet connection and server status.');
      } else if (error.message?.includes('Network request failed')) {
        console.error('ApiClient: Network request failed - possible connectivity issue');
        throw new Error('Network request failed. Please check your internet connection.');
      } else if (error.message?.includes('CORS')) {
        console.error('ApiClient: CORS error detected');
        throw new Error('CORS error. Please check server configuration.');
      }
      
      throw error;
    }
  }

  async getSessionInfo(): Promise<SessionInfo> {
    try {
      const response = await fetch(`${this.baseUrl}/session/${this.sessionId}`);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Failed to get session info:', error);
      throw error;
    }
  }

  async clearSession(): Promise<void> {
    try {
      const response = await fetch(`${this.baseUrl}/session/${this.sessionId}/clear`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      // Generate new session ID after clearing
      this.sessionId = this.generateSessionId();
    } catch (error) {
      console.error('Failed to clear session:', error);
      throw error;
    }
  }

  async healthCheck(): Promise<any> {
    try {
      console.log('ApiClient: Starting health check to:', `${this.baseUrl}/health`);
      console.log('ApiClient: Testing basic connectivity first...');
      
      // Add timeout for health check
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 second timeout for health check
      
      const response = await fetch(`${this.baseUrl}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      console.log('ApiClient: Health check response status:', response.status);
      console.log('ApiClient: Health check response headers:', Object.fromEntries(response.headers.entries()));
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('ApiClient: Health check failed with error:', errorText);
        throw new Error(`HTTP ${response.status}: ${response.statusText} - ${errorText}`);
      }

      const result = await response.json();
      console.log('ApiClient: Health check successful:', result);
      return result;
    } catch (error: any) {
      console.error('ApiClient: Health check failed with error:', error);
      
      // More specific error handling
      if (error.name === 'AbortError') {
        console.error('ApiClient: Health check timed out after 15 seconds');
        return null;
      } else if (error.message?.includes('Network request failed')) {
        console.error('ApiClient: Network connectivity issue during health check');
        return null;
      } else if (error.message?.includes('TypeError: Network request failed')) {
        console.error('ApiClient: Complete network failure - device may not have internet access');
        return null;
      } else {
        console.error('ApiClient: Health check failed with error:', error.message || error);
        return null;
      }
    }
  }

  getSessionId(): string {
    return this.sessionId;
  }

  setBaseUrl(url: string): void {
    this.baseUrl = url;
  }
}