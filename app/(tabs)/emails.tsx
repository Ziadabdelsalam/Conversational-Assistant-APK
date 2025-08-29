import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { Mail, Send, Clock, CircleCheck as CheckCircle, CircleAlert as AlertCircle, Plus } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface Email {
  id: string;
  subject: string;
  recipient: string;
  preview: string;
  timestamp: Date;
  status: 'sent' | 'draft' | 'failed';
}

export default function EmailsScreen() {
  const [emails] = useState<Email[]>([
    {
      id: '1',
      subject: 'Project Update',
      recipient: 'john@example.com',
      preview: "Hi John, I wanted to provide you with an update on the current project status. We've made significant progress...",
      timestamp: new Date('2025-01-15T14:30:00'),
      status: 'sent',
    },
    {
      id: '2',
      subject: 'Meeting Follow-up',
      recipient: 'sara@example.com',
      preview: "Thank you for attending today's meeting. As discussed, here are the action items and next steps...",
      timestamp: new Date('2025-01-15T16:45:00'),
      status: 'sent',
    },
    {
      id: '3',
      subject: 'Weekly Report Draft',
      recipient: 'manager@example.com',
      preview: "This week's accomplishments include the completion of the user authentication module...",
      timestamp: new Date('2025-01-15T17:00:00'),
      status: 'draft',
    },
  ]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <CheckCircle size={16} color="#10b981" />;
      case 'draft':
        return <Clock size={16} color="#f59e0b" />;
      case 'failed':
        return <AlertCircle size={16} color="#ef4444" />;
      default:
        return <Mail size={16} color="#6b7280" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent':
        return '#10b981';
      case 'draft':
        return '#f59e0b';
      case 'failed':
        return '#ef4444';
      default:
        return '#6b7280';
    }
  };

  const formatTimestamp = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) {
      return `${minutes}m ago`;
    } else if (hours < 24) {
      return `${hours}h ago`;
    } else {
      return `${days}d ago`;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#1f2937', '#111827']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Email Management</Text>
          <TouchableOpacity style={styles.composeButton}>
            <Plus size={24} color="#ffffff" />
          </TouchableOpacity>
        </View>
        <Text style={styles.headerSubtitle}>Manage your automated emails and drafts</Text>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>12</Text>
            <Text style={styles.statLabel}>Sent Today</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>3</Text>
            <Text style={styles.statLabel}>Drafts</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>0</Text>
            <Text style={styles.statLabel}>Failed</Text>
          </View>
        </View>

        <View style={styles.emailsHeader}>
          <Text style={styles.sectionTitle}>Recent Emails</Text>
        </View>

        {emails.map((email) => (
          <TouchableOpacity key={email.id} style={styles.emailCard}>
            <View style={styles.emailHeader}>
              <View style={styles.emailInfo}>
                <Text style={styles.emailSubject}>{email.subject}</Text>
                <Text style={styles.emailRecipient}>To: {email.recipient}</Text>
              </View>
              <View style={styles.emailStatus}>
                {getStatusIcon(email.status)}
                <Text style={[styles.statusText, { color: getStatusColor(email.status) }]}>
                  {email.status}
                </Text>
              </View>
            </View>

            <Text style={styles.emailPreview} numberOfLines={2}>
              {email.preview}
            </Text>

            <View style={styles.emailFooter}>
              <Text style={styles.emailTime}>{formatTimestamp(email.timestamp)}</Text>
              {email.status === 'draft' && (
                <TouchableOpacity style={styles.actionButton}>
                  <Send size={14} color="#8b5cf6" />
                  <Text style={styles.actionText}>Send</Text>
                </TouchableOpacity>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#111827',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  headerContent: {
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
  headerSubtitle: {
    fontSize: 16,
    color: '#e5e7eb',
  },
  composeButton: {
    backgroundColor: '#8b5cf6',
    borderRadius: 20,
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  statCard: {
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 16,
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#374151',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  statLabel: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
  emailsHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
  },
  emailCard: {
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#374151',
  },
  emailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  emailInfo: {
    flex: 1,
  },
  emailSubject: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 4,
  },
  emailRecipient: {
    fontSize: 14,
    color: '#9ca3af',
  },
  emailStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  emailPreview: {
    fontSize: 14,
    color: '#d1d5db',
    lineHeight: 20,
    marginBottom: 12,
  },
  emailFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emailTime: {
    fontSize: 12,
    color: '#6b7280',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#8b5cf6',
  },
  actionText: {
    color: '#8b5cf6',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
});