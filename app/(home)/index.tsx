import { supabase } from '@/utils/supabase';
import { useClerk, useUser } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { UserData } from '../../utils/storage';

export default function Index() {
  const { isSignedIn, isLoaded, user } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  useEffect(() => {
    if (isLoaded && !isSignedIn) {
      router.replace('/auth');
    } else if (isLoaded && isSignedIn) {
      loadData();
    }
  }, [isLoaded, isSignedIn]);

  const loadData = async () => {
    
    if (!user) return;

    // get user data from supabase
    const { data: userData } = await supabase
      .from('users')
      .select('*, user_stats(*)')
      .eq('clerk_user_id', user.id)
      .single();

    if (userData && userData.user_stats) {
      setUserData({
        isPremium: userData.is_premium,
        currentStreak: userData.user_stats.current_streak,
        totalSessions: userData.user_stats.total_sessions,
        totalMinutes: userData.user_stats.total_minutes,
        longestStreak: userData.user_stats.longest_streak || 0,
        lastSessionDate: userData.user_stats.last_session_date || new Date().toISOString(),
        freeSessionsThisWeek: 0,
        weekStartDate: new Date().toISOString(),
        sessions: [],
      });
      setHasCompletedOnboarding(userData.user_stats.total_sessions > 0);
    }
  };

  if (!isLoaded) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>loading...</Text>
      </View>
    );
  }

  if (!isSignedIn) {
    return null;
  }

  const handleStart = () => {
    if (hasCompletedOnboarding) {
      router.push('/session');
    } else {
      router.push('/onboarding');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>blank</Text>
          <TouchableOpacity 
            style={styles.logoutButton}
            onPress={async () => {
              await signOut();
              router.replace('/(auth)/sign-up');
            }}
          >
            <Text style={styles.logoutText}>logout</Text>
          </TouchableOpacity>
        </View>
        
        <Text style={styles.subtitle}>
          {hasCompletedOnboarding
            ? 'ready for nothing?'
            : 'intentional boredom'}
        </Text>

        {hasCompletedOnboarding && userData && (
          <View style={styles.stats}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{userData.currentStreak}</Text>
              <Text style={styles.statLabel}>day streak</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{userData.totalSessions}</Text>
              <Text style={styles.statLabel}>sessions</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>{userData.totalMinutes}</Text>
              <Text style={styles.statLabel}>minutes</Text>
            </View>
          </View>
        )}

        <TouchableOpacity style={styles.button} onPress={handleStart}>
          <Text style={styles.buttonText}>
            {hasCompletedOnboarding ? 'start session' : 'begin'}
          </Text>
        </TouchableOpacity>

        {hasCompletedOnboarding && (
          <>
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => router.push('/stats')}
            >
              <Text style={styles.secondaryButtonText}>view stats</Text>
            </TouchableOpacity>

            {!userData?.isPremium && (
              <TouchableOpacity
                style={styles.linkButton}
                onPress={() => router.push('/paywall')}
              >
                <Text style={styles.linkButtonText}>upgrade to premium</Text>
              </TouchableOpacity>
            )}
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    width: '100%',
    maxWidth: 400,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  loadingText: {
    color: '#666',
    fontSize: 16,
    letterSpacing: 1,
  },
  title: {
    fontSize: 64,
    fontWeight: '200',
    color: '#fff',
    marginBottom: 8,
    letterSpacing: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 48,
    letterSpacing: 2,
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginBottom: 48,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 20,
    paddingHorizontal: 12,
    borderRadius: 16,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 28,
    fontWeight: '300',
    color: '#fff',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 10,
    color: '#666',
    textTransform: 'uppercase',
    letterSpacing: 1,
    textAlign: 'center',
  },
  button: {
    width: '100%',
    backgroundColor: '#fff',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  buttonText: {
    color: '#000',
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  secondaryButton: {
    width: '100%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  secondaryButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  linkButton: {
    paddingVertical: 12,
  },
  linkButtonText: {
    color: '#666',
    fontSize: 14,
    letterSpacing: 1,
  },
  header: {
  width: '100%',
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: 8,
  },
  logoutButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
  },
  logoutText: {
    color: '#666',
    fontSize: 12,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
});