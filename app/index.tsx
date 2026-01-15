import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getUserData, UserData } from '../utils/storage';

export default function Index() {
  const router = useRouter();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const data = await getUserData();
    setUserData(data);
    setHasCompletedOnboarding(data.totalSessions > 0);
  };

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
        <Text style={styles.title}>blank</Text>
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
    ...Platform.select({
      web: {
        boxShadow: '0 4px 24px rgba(0, 0, 0, 0.2)',
        backdropFilter: 'blur(10px)',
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
    ...Platform.select({
      web: {
        boxShadow: '0 8px 32px rgba(255, 255, 255, 0.1)',
      },
      default: {
        shadowColor: '#fff',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 16,
      },
    }),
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
    ...Platform.select({
      web: {
        boxShadow: '0 4px 24px rgba(0, 0, 0, 0.2)',
        backdropFilter: 'blur(10px)',
      },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 12,
      },
    }),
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
});