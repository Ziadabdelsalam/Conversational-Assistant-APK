import { ApiClient, ChatResponse } from './ApiClient';
import { WebSocketClient } from './WebSocketClient';
import { Message, ConversationContext } from '@/types/conversation';

export class ConversationService {
  private static instance: ConversationService;
  private apiClient: ApiClient;
  private wsClient: WebSocketClient;
  private messages: Message[] = [];
  private currentContext: ConversationContext;
  private messageHandlers: ((messages: Message[]) => void)[] = [];
  private contextHandlers: ((context: ConversationContext) => void)[] = [];

  public static getInstance(): ConversationService {
    if (!ConversationService.instance) {
      ConversationService.instance = new ConversationService();
    }
    return ConversationService.instance;
  }

  constructor() {
    this.apiClient = ApiClient.getInstance();
    this.wsClient = WebSocketClient.getInstance();
    this.currentContext = {
      detectedIntent: '',
      conversationState: 'listening',
      extractedInformation: {},
      lastAction: {},
    };

    // Initialize with welcome message
    this.messages = [
      {
        id: '1',
        text: "Hi there! How's your day going?",
        sender: 'assistant',
        timestamp: new Date(),
      }
    ];

    // Set up WebSocket message handler
    this.wsClient.onMessage((data: ChatResponse) => {
      this.handleChatResponse(data, '');
    });
  }

  async sendMessage(text: string): Promise<void> {
    if (!text.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text,
      sender: 'user',
      timestamp: new Date(),
    };

    this.messages = [...this.messages, userMessage];
    this.notifyMessageHandlers();

    try {
      // Send to backend
      console.log('ConversationService: Sending message to backend');
      const response = await this.apiClient.sendMessage(text);
      console.log('ConversationService: Received response from backend');
      this.handleChatResponse(response, text);
    } catch (error) {
      console.error('ConversationService: Failed to send message:', error);
      
      // Add error message
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: `I'm having trouble connecting to the server: ${error instanceof Error ? error.message : 'Unknown error'}. Please check the server configuration in Settings.`,
        sender: 'assistant',
        timestamp: new Date(),
      };

      this.messages = [...this.messages, errorMessage];
      this.notifyMessageHandlers();
    }
  }

  private handleChatResponse(response: ChatResponse, originalMessage: string): void {
    // Create assistant message
    const assistantMessage: Message = {
      id: (Date.now() + 1).toString(),
      text: response.response,
      sender: 'assistant',
      timestamp: new Date(),
      intent: response.intent,
      extractedData: response.entities,
    };

    this.messages = [...this.messages, assistantMessage];

    // Update context
    this.currentContext = {
      detectedIntent: response.intent,
      conversationState: response.state,
      extractedInformation: response.entities,
      lastAction: response.action_result || response.pending_action || {},
    };

    this.notifyMessageHandlers();
    this.notifyContextHandlers();
  }

  async clearConversation(): Promise<void> {
    try {
      await this.apiClient.clearSession();
      this.messages = [
        {
          id: '1',
          text: "Hi there! How's your day going?",
          sender: 'assistant',
          timestamp: new Date(),
        }
      ];
      this.currentContext = {
        detectedIntent: '',
        conversationState: 'listening',
        extractedInformation: {},
        lastAction: {},
      };

      this.notifyMessageHandlers();
      this.notifyContextHandlers();
    } catch (error) {
      console.error('Failed to clear conversation:', error);
    }
  }

  async getSessionInfo(): Promise<any> {
    try {
      return await this.apiClient.getSessionInfo();
    } catch (error) {
      console.error('Failed to get session info:', error);
      return null;
    }
  }

  async checkHealth(): Promise<boolean> {
    try {
      console.log('ConversationService: Starting health check');
      const result = await this.apiClient.healthCheck();
      const isHealthy = result !== null;
      console.log('ConversationService: Health check result:', isHealthy);
      return isHealthy;
    } catch (error) {
      console.error('ConversationService: Health check failed:', error);
      return false;
    }
  }

  // Event handlers
  onMessagesUpdate(handler: (messages: Message[]) => void): void {
    this.messageHandlers.push(handler);
  }

  onContextUpdate(handler: (context: ConversationContext) => void): void {
    this.contextHandlers.push(handler);
  }

  private notifyMessageHandlers(): void {
    this.messageHandlers.forEach(handler => handler(this.messages));
  }

  private notifyContextHandlers(): void {
    this.contextHandlers.forEach(handler => handler(this.currentContext));
  }

  // Getters
  getMessages(): Message[] {
    return this.messages;
  }

  getCurrentContext(): ConversationContext {
    return this.currentContext;
  }

  getSessionId(): string {
    return this.apiClient.getSessionId();
  }

  // Configuration
  setServerUrl(url: string): void {
    this.apiClient.setBaseUrl(url);
    this.wsClient.setBaseUrl(url.replace('http', 'ws'));
  }
}