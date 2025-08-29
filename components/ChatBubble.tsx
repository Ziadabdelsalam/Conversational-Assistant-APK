import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Bot, User } from 'lucide-react-native';

interface ChatBubbleProps {
  message: string;
  sender: 'user' | 'assistant';
  timestamp: Date;
  intent?: string;
}

export default function ChatBubble({ message, sender, timestamp, intent }: ChatBubbleProps) {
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

  return (
    <View
      style={[
        styles.container,
        sender === 'user' ? styles.userContainer : styles.assistantContainer
      ]}
    >
      <View style={styles.header}>
        {sender === 'user' ? (
          <User size={20} color="#8b5cf6" />
        ) : (
          <Bot size={20} color="#10b981" />
        )}
        {intent && (
          <View style={[styles.intentBadge, { backgroundColor: getIntentColor(intent) }]}>
            <Text style={styles.intentText}>{intent.replace('_', ' ')}</Text>
          </View>
        )}
      </View>
      
      <Text style={styles.messageText}>{message}</Text>
      
      <Text style={styles.timestamp}>
        {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    maxWidth: '85%',
    borderRadius: 18,
    padding: 12,
  },
  userContainer: {
    alignSelf: 'flex-end',
    backgroundColor: '#8b5cf6',
    borderBottomRightRadius: 4,
  },
  assistantContainer: {
    alignSelf: 'flex-start',
    backgroundColor: '#374151',
    borderBottomLeftRadius: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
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
  messageText: {
    color: '#ffffff',
    fontSize: 16,
    lineHeight: 22,
  },
  timestamp: {
    color: '#9ca3af',
    fontSize: 12,
    marginTop: 4,
  },
});