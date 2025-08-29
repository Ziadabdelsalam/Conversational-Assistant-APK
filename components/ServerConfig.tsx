import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { Server, CircleCheck as CheckCircle, Circle as XCircle } from 'lucide-react-native';
import { ConversationService } from '@/services/ConversationService';

interface ServerConfigProps {
  onConnectionChange?: (connected: boolean) => void;
}

export default function ServerConfig({ onConnectionChange }: ServerConfigProps) {
  const [serverUrl, setServerUrl] = useState('https://ZiadAhmed-conversational-assistant-api.hf.space');
  const [isConnected, setIsConnected] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const conversationService = ConversationService.getInstance();

  useEffect(() => {
    checkConnection();
  }, []);

  const checkConnection = async () => {
    setIsChecking(true);
    try {
      console.log('ServerConfig: Testing connection to:', serverUrl);
      console.log('ServerConfig: Device network test starting...');
      
      // First, test basic internet connectivity
      try {
        console.log('ServerConfig: Testing basic internet connectivity...');
        const testResponse = await fetch('https://httpbin.org/get', {
          method: 'GET',
          headers: { 'Accept': 'application/json' },
        });
        console.log('ServerConfig: Basic internet test result:', testResponse.ok);
        if (!testResponse.ok) {
          console.warn('ServerConfig: Basic internet connectivity test failed');
        }
      } catch (internetError) {
        console.error('ServerConfig: No internet connectivity detected:', internetError);
        setIsConnected(false);
        onConnectionChange?.(false);
        setIsChecking(false);
        return;
      }
      
      conversationService.setServerUrl(serverUrl);
      const healthy = await conversationService.checkHealth();
      console.log('ServerConfig: Connection test result:', healthy);
      setIsConnected(healthy);
      onConnectionChange?.(healthy);
      
      if (!healthy) {
        console.warn('ServerConfig: Server connection failed despite internet connectivity');
        console.log('ServerConfig: This suggests a server-specific issue (CORS, server down, etc.)');
      }
    } catch (error) {
      console.error('ServerConfig: Connection test failed:', error);
      setIsConnected(false);
      onConnectionChange?.(false);
    } finally {
      setIsChecking(false);
    }
  };

  const updateServerUrl = () => {
    if (!serverUrl.trim()) {
      Alert.alert('Error', 'Please enter a valid server URL');
      return;
    }
    checkConnection();
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Server size={20} color="#8b5cf6" />
        <Text style={styles.title}>Server Configuration</Text>
      </View>
      
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={serverUrl}
          onChangeText={setServerUrl}
          placeholder="Enter FastAPI server URL"
          placeholderTextColor="#9ca3af"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity 
          style={styles.testButton} 
          onPress={updateServerUrl}
          disabled={isChecking}
        >
          <Text style={styles.testButtonText}>
            {isChecking ? 'Testing...' : 'Test'}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statusContainer}>
        <View style={styles.statusIndicator}>
          {isConnected ? (
            <CheckCircle size={16} color="#10b981" />
          ) : (
            <XCircle size={16} color="#ef4444" />
          )}
          <Text style={[styles.statusText, { color: isConnected ? '#10b981' : '#ef4444' }]}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </Text>
        </View>
      </View>

      <Text style={styles.helpText}>
        The app is configured to connect to your Hugging Face Space. 
        For local development, change the URL to http://localhost:8000.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 16,
    margin: 16,
    borderWidth: 1,
    borderColor: '#374151',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  input: {
    flex: 1,
    backgroundColor: '#374151',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: '#ffffff',
    fontSize: 14,
    marginRight: 8,
  },
  testButton: {
    backgroundColor: '#8b5cf6',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  testButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  statusContainer: {
    marginBottom: 12,
  },
  statusIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 8,
  },
  helpText: {
    color: '#9ca3af',
    fontSize: 12,
    lineHeight: 16,
  },
});