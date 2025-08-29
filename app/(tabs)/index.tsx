import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Send, Bot, User, Calendar, Mail, MessageSquare, CircleCheck as CheckCircle, Circle as XCircle, Wifi, WifiOff } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ConversationService } from '@/services/ConversationService';

interface Message {
  id: string;
  text: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
  intent?: string;
  extractedData?: any;
}

interface ConversationContext {
  detectedIntent: string;
  conversationState: string;
  extractedInformation: any;
  lastAction: any;
}

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [context, setContext] = useState<ConversationContext>({
    detectedIntent: '',
    conversationState: 'listening',
    extractedInformation: {},
    lastAction: {},
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const scrollViewRef = useRef<ScrollView>(null);
  const conversationService = ConversationService.getInstance();

  useEffect(() => {
    // Initialize conversation service
    const initializeService = async () => {
      try {
        console.log('ChatScreen: Initializing conversation service');
        console.log('ChatScreen: Current platform:', Platform.OS);
        console.log('ChatScreen: App is running in:', __DEV__ ? 'development' : 'production', 'mode');
        
        const isHealthy = await conversationService.checkHealth();
        console.log('ChatScreen: Health check result:', isHealthy);
        setIsConnected(isHealthy);
        
        // Set up event handlers regardless of connection status
        conversationService.onMessagesUpdate(setMessages);
        conversationService.onContextUpdate(setContext);
        
        // Load initial messages (works offline)
        setMessages(conversationService.getMessages());
        setContext(conversationService.getCurrentContext());
        
      } catch (error) {
        console.error('ChatScreen: Failed to initialize conversation service:', error);
        setIsConnected(false);
        // Still set up handlers for offline mode
        conversationService.onMessagesUpdate(setMessages);
        conversationService.onContextUpdate(setContext);
        setMessages(conversationService.getMessages());
        setContext(conversationService.getCurrentContext());
      }
    };

    initializeService();
  }, []);

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    if (!isConnected) {
      console.log('ChatScreen: Attempting to send message while disconnected');
      Alert.alert(
        'Connection Error', 
        'Unable to connect to the server. Please check:\n\n1. Your internet connection\n2. Server settings in the Settings tab\n3. Server status at your Hugging Face Space',
        [
          { text: 'OK' },
          { 
            text: 'Test Connection', 
            onPress: async () => {
              const healthy = await conversationService.checkHealth();
              setIsConnected(healthy);
              Alert.alert('Connection Test', healthy ? 'Connection successful!' : 'Connection failed. Please check server settings.');
            }
          }
        ]
      );
      return;
    }

    setIsLoading(true);
    const messageText = inputText;
    setInputText('');

    try {
      console.log('ChatScreen: Sending message:', messageText);
      await conversationService.sendMessage(messageText);
      console.log('ChatScreen: Message sent successfully');
    } catch (error) {
      console.error('ChatScreen: Failed to send message:', error);
      Alert.alert('Error', `Failed to send message: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = async () => {
    try {
      await conversationService.clearConversation();
      setSuggestions([]);
    } catch (error) {
      console.error('Failed to clear chat:', error);
      Alert.alert('Error', 'Failed to clear conversation. Please try again.');
    }
  };

  const getIntentColor = (intent: string) => {
    switch (intent) {
      case 'schedule_meeting':
        return '#10b981';
      case 'send_email':
        return '#3b82f6';
      default:
        return '#8b5cf6';
    }
  };

  useEffect(() => {
    scrollViewRef.current?.scrollToEnd({ animated: true });
  }, [messages]);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      
      <LinearGradient
        colors={['#1f2937', '#111827']}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Conversational Assistant</Text>
          <View style={styles.connectionStatus}>
            {isConnected ? (
              <Wifi size={20} color="#10b981" />
            ) : (
              <WifiOff size={20} color="#ef4444" />
            )}
          </View>
        </View>
        <Text style={styles.headerSubtitle}>I can help you:</Text>
        
        <View style={styles.capabilitiesContainer}>
          <View style={styles.capability}>
            <Calendar size={16} color="#10b981" />
            <Text style={styles.capabilityText}>Schedule meetings - Just tell me when and with whom</Text>
          </View>
          <View style={styles.capability}>
            <Mail size={16} color="#3b82f6" />
            <Text style={styles.capabilityText}>Send emails - Tell me the recipient and message</Text>
          </View>
          <View style={styles.capability}>
            <MessageSquare size={16} color="#8b5cf6" />
            <Text style={styles.capabilityText}>Chat - I'm here for general conversation too!</Text>
          </View>
        </View>

        <Text style={styles.examplesTitle}>Try saying things like:</Text>
        <View style={styles.examplesContainer}>
          <Text style={styles.exampleText}>"Book a meeting with Sara tomorrow at 3pm"</Text>
          <Text style={styles.exampleText}>"Send an email to john@example.com about the project update"</Text>
        </View>
      </LinearGradient>

      <View style={styles.mainContent}>
        <View style={styles.chatContainer}>
          <ScrollView
            ref={scrollViewRef}
            style={styles.messagesContainer}
            showsVerticalScrollIndicator={false}
          >
            {messages.map((message) => (
              <View
                key={message.id}
                style={[
                  styles.messageContainer,
                  message.sender === 'user' ? styles.userMessage : styles.assistantMessage
                ]}
              >
                <View style={styles.messageHeader}>
                  {message.sender === 'user' ? (
                    <User size={20} color="#8b5cf6" />
                  ) : (
                    <Bot size={20} color="#10b981" />
                  )}
                  {message.intent && (
                    <View style={[styles.intentBadge, { backgroundColor: getIntentColor(message.intent) }]}>
                      <Text style={styles.intentText}>{message.intent.replace('_', ' ')}</Text>
                    </View>
                  )}
                </View>
                <Text style={styles.messageText}>{message.text}</Text>
                <Text style={styles.messageTime}>
                  {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            ))}
            
          </ScrollView>

          <KeyboardAvoidingView 
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.inputContainer}
          >
            <View style={styles.inputRow}>
              <TextInput
                style={styles.textInput}
                value={inputText}
                onChangeText={setInputText}
                placeholder="Book a meeting with Sara tomorrow at 3pm or 'Send an email to john@example.com'"
                placeholderTextColor="#9ca3af"
                multiline
                onSubmitEditing={sendMessage}
                editable={!isLoading && isConnected}
              />
              <TouchableOpacity 
                style={[styles.sendButton, (!isConnected || isLoading) && styles.sendButtonDisabled]} 
                onPress={sendMessage}
                disabled={!isConnected || isLoading}
              >
                <Send size={20} color="#ffffff" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.clearButton} onPress={clearChat}>
                <Text style={styles.clearButtonText}>Clear Chat</Text>
              </TouchableOpacity>
              <Text style={styles.sessionInfo}>
                Session: {conversationService.getSessionId().slice(-8)}
              </Text>
            </View>
          </KeyboardAvoidingView>
        </View>

        <View style={styles.contextPanel}>
          <View style={styles.contextSection}>
            <Text style={styles.contextTitle}>📱 Current Context</Text>
            
            <View style={styles.contextItem}>
              <Text style={styles.contextLabel}>Detected Intent</Text>
              <View style={[styles.intentBadge, { backgroundColor: getIntentColor(context.detectedIntent) }]}>
                <Text style={styles.intentText}>{context.detectedIntent}</Text>
              </View>
            </View>

            <View style={styles.contextItem}>
              <Text style={styles.contextLabel}>Conversation State</Text>
              <View style={[styles.stateBadge, { backgroundColor: context.conversationState === 'completed' ? '#10b981' : '#f59e0b' }]}>
                <Text style={styles.stateText}>{context.conversationState}</Text>
              </View>
            </View>
          </View>

          <View style={styles.contextSection}>
            <Text style={styles.contextTitle}>ℹ️ Extracted Information</Text>
            <ScrollView style={styles.jsonContainer}>
              <Text style={styles.jsonText}>
                {JSON.stringify(context.extractedInformation, null, 2)}
              </Text>
            </ScrollView>
          </View>

          <View style={styles.contextSection}>
            <Text style={styles.contextTitle}>📄 Last Action</Text>
            <ScrollView style={styles.jsonContainer}>
              <Text style={styles.jsonText}>
                {JSON.stringify(context.lastAction, null, 2)}
              </Text>
            </ScrollView>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  header: {
    padding: 20,
    paddingTop: 10,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  connectionStatus: {
    padding: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#e5e7eb',
    marginBottom: 16,
  },
  capabilitiesContainer: {
    marginBottom: 16,
  },
  capability: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  capabilityText: {
    color: '#d1d5db',
    marginLeft: 8,
    fontSize: 14,
  },
  examplesTitle: {
    fontSize: 14,
    color: '#e5e7eb',
    marginBottom: 8,
    fontWeight: '600',
  },
  examplesContainer: {
    paddingLeft: 8,
  },
  exampleText: {
    color: '#9ca3af',
    fontSize: 12,
    fontStyle: 'italic',
    marginBottom: 4,
  },
  mainContent: {
    flex: 1,
    flexDirection: 'row',
  },
  chatContainer: {
    flex: 2,
    backgroundColor: '#1f2937',
  },
  messagesContainer: {
    flex: 1,
    padding: 16,
  },
  messageContainer: {
    marginBottom: 16,
    maxWidth: '85%',
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#8b5cf6',
    borderRadius: 18,
    borderBottomRightRadius: 4,
    padding: 12,
  },
  assistantMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#374151',
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    padding: 12,
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  messageText: {
    color: '#ffffff',
    fontSize: 16,
    lineHeight: 22,
  },
  messageTime: {
    color: '#9ca3af',
    fontSize: 12,
    marginTop: 4,
  },
  intentBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginLeft: 8,
  },
  intentText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '600',
  },
  inputContainer: {
    borderTopWidth: 1,
    borderTopColor: '#374151',
    backgroundColor: '#1f2937',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 16,
  },
  textInput: {
    flex: 1,
    backgroundColor: '#374151',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
    color: '#ffffff',
    fontSize: 16,
    maxHeight: 100,
    marginRight: 12,
  },
  sendButton: {
    backgroundColor: '#8b5cf6',
    borderRadius: 24,
    padding: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#6b7280',
    opacity: 0.5,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  clearButton: {
    backgroundColor: '#374151',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  clearButtonText: {
    color: '#9ca3af',
    fontSize: 12,
  },
  sessionInfo: {
    color: '#6b7280',
    fontSize: 10,
  },
  contextPanel: {
    flex: 1,
    backgroundColor: '#111827',
    borderLeftWidth: 1,
    borderLeftColor: '#374151',
    padding: 16,
  },
  contextSection: {
    marginBottom: 24,
  },
  contextTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  contextItem: {
    marginBottom: 12,
  },
  contextLabel: {
    color: '#9ca3af',
    fontSize: 12,
    marginBottom: 4,
  },
  stateBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  stateText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  jsonContainer: {
    backgroundColor: '#1f2937',
    borderRadius: 8,
    padding: 12,
    maxHeight: 150,
  },
  jsonText: {
    color: '#e5e7eb',
    fontSize: 10,
    fontFamily: 'monospace',
  },
});