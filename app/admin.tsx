import AsyncStorage from '@react-native-async-storage/async-storage';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getUserData, saveUserData, UserData } from '../utils/storage';

export default function Admin() {
  const router = useRouter();
  const [userData, setUserData] = useState<UserData | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await getUserData();
    setUserData(data);
  };

  const togglePremium = async () => {
    if (!userData) return;
    
    const newData = { ...userData, isPremium: !userData.isPremium };
    await saveUserData(newData);
    setUserData(newData);
  };

  const resetData = async () => {
    await AsyncStorage.clear();
    router.replace('/');
  };

  const addFakeSessions = async () => {
    if (!userData) return;

    const newData = { ...userData };
    newData.totalSessions = 50;
    newData.totalMinutes = 800;
    newData.currentStreak = 12;
    newData.longestStreak = 25;
    
    await saveUserData(newData);
    setUserData(newData);
  };

  const resetWeeklyLimit = async () => {
    if (!userData) return;
    
    const newData = { ...userData };
    newData.freeSessionsThisWeek = 0;
    newData.weekStartDate = new Date().toISOString();
    
    await saveUserData(newData);
    setUserData(newData);
  };

  if (!userData) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.replace('/')}>
          <Text style={styles.backButtonText}>← back to app</Text>
        </TouchableOpacity>

        <Text style={styles.title}>admin panel</Text>
        <Text style={styles.subtitle}>testing controls</Text>

        <View style={styles.statusCard}>
          <Text style={styles.statusLabel}>current status</Text>
          <Text style={styles.statusValue}>
            {userData.isPremium ? 'premium user' : 'free user'}
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>user controls</Text>
          
          <TouchableOpacity 
            style={[styles.adminButton, userData.isPremium && styles.adminButtonActive]} 
            onPress={togglePremium}
          >
            <Text style={styles.adminButtonText}>
              {userData.isPremium ? 'remove premium' : 'add premium'}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.adminButton} onPress={addFakeSessions}>
            <Text style={styles.adminButtonText}>add fake stats</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.adminButton} onPress={resetWeeklyLimit}>
            <Text style={styles.adminButtonText}>reset weekly limit</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>current data</Text>
          
          <View style={styles.dataCard}>
            <Text style={styles.dataLabel}>premium status</Text>
            <Text style={styles.dataValue}>{userData.isPremium ? 'yes' : 'no'}</Text>
          </View>

          <View style={styles.dataCard}>
            <Text style={styles.dataLabel}>total sessions</Text>
            <Text style={styles.dataValue}>{userData.totalSessions}</Text>
          </View>

          <View style={styles.dataCard}>
            <Text style={styles.dataLabel}>current streak</Text>
            <Text style={styles.dataValue}>{userData.currentStreak} days</Text>
          </View>

          <View style={styles.dataCard}>
            <Text style={styles.dataLabel}>free sessions used this week</Text>
            <Text style={styles.dataValue}>{userData.freeSessionsThisWeek} / 3</Text>
          </View>
        </View>

        <View style={styles.dangerZone}>
          <Text style={styles.dangerTitle}>danger zone</Text>
          <TouchableOpacity style={styles.dangerButton} onPress={resetData}>
            <Text style={styles.dangerButtonText}>reset all data</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  scrollContent: {
    paddingVertical: 48,
  },
  content: {
    width: '100%',
    maxWidth: 400,
    paddingHorizontal: 24,
    alignSelf: 'center',
  },
  backButton: {
    marginBottom: 32,
  },
  backButtonText: {
    color: '#666',
    fontSize: 16,
    letterSpacing: 1,
  },
  title: {
    fontSize: 32,
    fontWeight: '300',
    color: '#fff',
    marginBottom: 8,
    letterSpacing: 2,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 32,
    letterSpacing: 1,
  },
  statusCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 20,
    borderRadius: 16,
    marginBottom: 32,
    alignItems: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 24px rgba(0, 0, 0, 0.2)',
        backdropFilter: 'blur(10px)',
      } as any,
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
    }),
  },
  statusLabel: {
    fontSize: 12,
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  statusValue: {
    fontSize: 24,
    color: '#fff',
    fontWeight: '300',
    letterSpacing: 1,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 14,
    color: '#999',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
  },
  adminButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 24px rgba(0, 0, 0, 0.2)',
        backdropFilter: 'blur(10px)',
      } as any,
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
    }),
  },
  adminButtonActive: {
    backgroundColor: 'rgba(76, 217, 100, 0.15)',
  },
  adminButtonText: {
    color: '#fff',
    fontSize: 14,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  dataCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(10px)',
      } as any,
      default: {},
    }),
  },
  dataLabel: {
    fontSize: 14,
    color: '#999',
    letterSpacing: 0.5,
  },
  dataValue: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  dangerZone: {
    marginTop: 16,
    paddingTop: 32,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  dangerTitle: {
    fontSize: 14,
    color: '#FF3B30',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 16,
  },
  dangerButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.15)',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(255, 59, 48, 0.2)',
        backdropFilter: 'blur(10px)',
      } as any,
      default: {
        shadowColor: '#FF3B30',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
      },
    }),
  },
  dangerButtonText: {
    color: '#FF3B30',
    fontSize: 14,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  loadingText: {
    color: '#666',
    fontSize: 16,
    letterSpacing: 1,
  },
});