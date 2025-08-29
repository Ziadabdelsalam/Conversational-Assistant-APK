import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { Settings as SettingsIcon, Bell, Shield, Smartphone, Database, Key, CircleHelp as HelpCircle, LogOut, ChevronRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import ServerConfig from '@/components/ServerConfig';

export default function SettingsScreen() {
  const [notifications, setNotifications] = useState(true);
  const [autoScheduling, setAutoScheduling] = useState(true);
  const [dataCollection, setDataCollection] = useState(false);
  const [serverConnected, setServerConnected] = useState(false);

  const SettingItem = ({ 
    icon, 
    title, 
    subtitle, 
    action, 
    showChevron = true 
  }: {
    icon: React.ReactNode;
    title: string;
    subtitle?: string;
    action?: React.ReactNode;
    showChevron?: boolean;
  }) => (
    <TouchableOpacity style={styles.settingItem}>
      <View style={styles.settingIcon}>{icon}</View>
      <View style={styles.settingContent}>
        <Text style={styles.settingTitle}>{title}</Text>
        {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
      </View>
      {action || (showChevron && <ChevronRight size={20} color="#6b7280" />)}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={['#1f2937', '#111827']}
        style={styles.header}
      >
        <Text style={styles.headerTitle}>Settings</Text>
        <Text style={styles.headerSubtitle}>Customize your assistant experience</Text>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <ServerConfig onConnectionChange={setServerConnected} />

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Notifications</Text>
          <SettingItem
            icon={<Bell size={20} color="#8b5cf6" />}
            title="Push Notifications"
            subtitle="Get notified about scheduled meetings and email updates"
            action={
              <Switch
                value={notifications}
                onValueChange={setNotifications}
                trackColor={{ false: '#374151', true: '#8b5cf6' }}
                thumbColor={notifications ? '#ffffff' : '#9ca3af'}
              />
            }
            showChevron={false}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Assistant Behavior</Text>
          <SettingItem
            icon={<Smartphone size={20} color="#10b981" />}
            title="Auto-scheduling"
            subtitle="Allow the assistant to automatically schedule meetings"
            action={
              <Switch
                value={autoScheduling}
                onValueChange={setAutoScheduling}
                trackColor={{ false: '#374151', true: '#10b981' }}
                thumbColor={autoScheduling ? '#ffffff' : '#9ca3af'}
              />
            }
            showChevron={false}
          />
          
          <SettingItem
            icon={<Key size={20} color="#f59e0b" />}
            title="API Integrations"
            subtitle="Manage connected services and API keys"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Privacy & Security</Text>
          <SettingItem
            icon={<Shield size={20} color="#ef4444" />}
            title="Privacy Settings"
            subtitle="Control what data is collected and stored"
          />
          
          <SettingItem
            icon={<Database size={20} color="#6b7280" />}
            title="Data Collection"
            subtitle="Help improve the assistant with anonymous usage data"
            action={
              <Switch
                value={dataCollection}
                onValueChange={setDataCollection}
                trackColor={{ false: '#374151', true: '#6b7280' }}
                thumbColor={dataCollection ? '#ffffff' : '#9ca3af'}
              />
            }
            showChevron={false}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <SettingItem
            icon={<HelpCircle size={20} color="#3b82f6" />}
            title="Help & Documentation"
            subtitle="Learn how to use all features effectively"
          />
        </View>

        <View style={styles.section}>
          <TouchableOpacity style={styles.logoutButton}>
            <LogOut size={20} color="#ef4444" />
            <Text style={styles.logoutText}>Sign Out</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.versionText}>Version 1.0.0 • Build 2025.01.15</Text>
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
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 16,
    color: '#e5e7eb',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#374151',
  },
  settingIcon: {
    marginRight: 16,
  },
  settingContent: {
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  settingSubtitle: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 2,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  logoutText: {
    color: '#ef4444',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  versionText: {
    textAlign: 'center',
    color: '#6b7280',
    fontSize: 12,
    marginTop: 20,
    marginBottom: 20,
  },
});