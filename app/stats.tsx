import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getUserData, UserData } from '../utils/storage';

export default function Stats() {
  const router = useRouter();
  const [userData, setUserData] = useState<UserData | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await getUserData();
    setUserData(data);
  };

  if (!userData) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>loading...</Text>
      </View>
    );
  }

  const recentSessions = userData.sessions.slice(-7).reverse();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.push('/')}>
          <Text style={styles.backButtonText}>← back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>your stats</Text>

        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statValue}>{userData.currentStreak}</Text>
            <Text style={styles.statLabel}>current streak</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statValue}>{userData.longestStreak}</Text>
            <Text style={styles.statLabel}>longest streak</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statValue}>{userData.totalSessions}</Text>
            <Text style={styles.statLabel}>total sessions</Text>
          </View>

          <View style={styles.statCard}>
            <Text style={styles.statValue}>{userData.totalMinutes}</Text>
            <Text style={styles.statLabel}>total minutes</Text>
          </View>
        </View>

        {!userData.isPremium && (
          <View style={styles.freeUsageCard}>
            <Text style={styles.freeUsageLabel}>free sessions this week</Text>
            <Text style={styles.freeUsageValue}>{userData.freeSessionsThisWeek} / 3</Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>recent sessions</Text>

        {recentSessions.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>no sessions yet</Text>
          </View>
        ) : (
          <View style={styles.sessionsList}>
            {recentSessions.map((session) => (
              <View key={session.id} style={styles.sessionCard}>
                <View style={styles.sessionHeader}>
                  <Text style={styles.sessionDate}>{session.date}</Text>
                  <Text style={styles.sessionDuration}>
                    {Math.floor(session.duration / 60)} min
                  </Text>
                </View>
                {session.note && (
                  <Text style={styles.sessionNote}>{session.note}</Text>
                )}
              </View>
            ))}
          </View>
        )}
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
    marginBottom: 32,
    letterSpacing: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 32,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 24px rgba(0, 0, 0, 0.2)',
        backdropFilter: 'blur(10px)', // Only on web
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
    }),
  },
  statValue: {
    fontSize: 32,
    fontWeight: '300',
    color: '#fff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 1,
    textAlign: 'center',
  },
  freeUsageCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 24px rgba(0, 0, 0, 0.2)',
        backdropFilter: 'blur(10px)', // Only on web
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
    }),
  },
  freeUsageLabel: {
    fontSize: 14,
    color: '#999',
    letterSpacing: 1,
  },
  freeUsageValue: {
    fontSize: 18,
    color: '#fff',
    fontWeight: '500',
  },
  sectionTitle: {
    fontSize: 16,
    color: '#999',
    marginBottom: 16,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  sessionsList: {
    gap: 12,
  },
  sessionCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    padding: 16,
    borderRadius: 16,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 24px rgba(0, 0, 0, 0.2)',
        backdropFilter: 'blur(10px)', // Only on web
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
    }),
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sessionDate: {
    fontSize: 14,
    color: '#999',
    letterSpacing: 0.5,
  },
  sessionDuration: {
    fontSize: 14,
    color: '#fff',
    fontWeight: '500',
  },
  sessionNote: {
    fontSize: 14,
    color: '#666',
    marginTop: 8,
    lineHeight: 20,
  },
  emptyState: {
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
    padding: 32,
    borderRadius: 16,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 14,
    color: '#666',
    letterSpacing: 1,
  },
  loadingText: {
    color: '#666',
    fontSize: 16,
    letterSpacing: 1,
  },
});