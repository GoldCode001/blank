import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function Onboarding() {
  const router = useRouter();
  const [step, setStep] = useState(0);

  const screens = [
    {
      title: 'welcome to blank',
      description: 'in a world that demands your attention 24/7, doing nothing is the ultimate luxury.',
    },
    {
      title: 'how it works',
      description: 'choose your session length. stare at a blank screen. no distractions. no content. just you and your thoughts.',
    },
    {
      title: 'build your practice',
      description: 'track streaks, sessions, and total time spent in intentional boredom. make doing nothing a habit.',
    },
    {
      title: 'free vs premium',
      description: 'free: 5-minute sessions, 3 per week.\npremium: unlimited sessions up to 60 minutes, session notes, advanced stats.',
    },
  ];

  const handleNext = () => {
    if (step < screens.length - 1) {
      setStep(step + 1);
    } else {
      router.replace('/session');
    }
  };

  const handleSkip = () => {
    router.replace('/session');
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
      <View style={styles.content}>
        <View style={styles.dots}>
          {screens.map((_, index) => (
            <View
              key={index}
              style={[styles.dot, index === step && styles.dotActive]}
            />
          ))}
        </View>

        <Text style={styles.title}>{screens[step].title}</Text>
        <Text style={styles.description}>{screens[step].description}</Text>

        <View style={styles.buttons}>
          <TouchableOpacity style={styles.button} onPress={handleNext}>
            <Text style={styles.buttonText}>
              {step === screens.length - 1 ? 'get started' : 'next'}
            </Text>
          </TouchableOpacity>

          {step < screens.length - 1 && (
            <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
              <Text style={styles.skipButtonText}>skip</Text>
            </TouchableOpacity>
          )}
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
    flexGrow: 1,
    justifyContent: 'center',
    paddingVertical: 48,
  },
  content: {
    width: '100%',
    maxWidth: 400,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
  dots: {
    flexDirection: 'row',
    marginBottom: 48,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#333',
  },
  dotActive: {
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 32,
    fontWeight: '300',
    color: '#fff',
    marginBottom: 16,
    textAlign: 'center',
    letterSpacing: 2,
  },
  description: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 64,
  },
  buttons: {
    width: '100%',
  },
  button: {
    width: '100%',
    backgroundColor: '#fff',
    paddingVertical: 18,
    borderRadius: 8,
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
  skipButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  skipButtonText: {
    color: '#666',
    fontSize: 14,
    letterSpacing: 1,
  },
});