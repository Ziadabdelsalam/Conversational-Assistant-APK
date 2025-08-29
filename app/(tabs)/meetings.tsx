import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { Calendar, Clock, Users, MapPin, Plus } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface Meeting {
  id: string;
  title: string;
  date: string;
  time: string;
  participants: string[];
  location?: string;
  status: 'upcoming' | 'completed' | 'cancelled';
}

export default function MeetingsScreen() {
  const [meetings] = useState<Meeting[]>([
    {
      id: '1',
      title: 'Project Sync',
      date: '2025-08-29',
      time: '15:00',
      participants: ['sara@example.com'],
      location: 'Conference Room A',
      status: 'upcoming',
    },
    {
      id: '2',
      title: 'Weekly Standup',
      date: '2025-08-30',
      time: '09:00',
      participants: ['team@example.com', 'manager@example.com'],
      status: 'upcoming',
    },
    {
      id: '3',
      title: 'Client Review',
      date: '2025-08-27',
      time: '14:00',
      participants: ['client@example.com', 'john@example.com'],
      status: 'completed',
    },
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return '#10b981';
      case 'completed':
        return '#6b7280';
      case 'cancelled':
        return '#ef4444';
      default:
        return '#8b5cf6';
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#1f2937', '#111827']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Meetings</Text>
          <TouchableOpacity style={styles.addButton}>
            <Plus size={24} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {meetings.map((meeting) => (
          <TouchableOpacity key={meeting.id} style={styles.meetingCard}>
            <View style={styles.meetingHeader}>
              <Text style={styles.meetingTitle}>{meeting.title}</Text>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(meeting.status) }]}>
                <Text style={styles.statusText}>{meeting.status}</Text>
              </View>
            </View>

            <View style={styles.meetingDetail}>
              <Calendar size={16} color="#9ca3af" />
              <Text style={styles.detailText}>{formatDate(meeting.date)}</Text>
            </View>

            <View style={styles.meetingDetail}>
              <Clock size={16} color="#9ca3af" />
              <Text style={styles.detailText}>{meeting.time}</Text>
            </View>

            <View style={styles.meetingDetail}>
              <Users size={16} color="#9ca3af" />
              <Text style={styles.detailText}>
                {meeting.participants.length} participant{meeting.participants.length !== 1 ? 's' : ''}
              </Text>
            </View>

            {meeting.location && (
              <View style={styles.meetingDetail}>
                <MapPin size={16} color="#9ca3af" />
                <Text style={styles.detailText}>{meeting.location}</Text>
              </View>
            )}

            <View style={styles.participantsList}>
              {meeting.participants.map((participant, index) => (
                <Text key={index} style={styles.participantText}>
                  {participant}
                </Text>
              ))}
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
  addButton: {
    backgroundColor: '#8b5cf6',
    borderRadius: 20,
    padding: 8,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  meetingCard: {
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#374151',
  },
  meetingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  meetingTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  meetingDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailText: {
    color: '#d1d5db',
    fontSize: 14,
    marginLeft: 8,
  },
  participantsList: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#374151',
  },
  participantText: {
    color: '#9ca3af',
    fontSize: 12,
    marginBottom: 2,
  },
});