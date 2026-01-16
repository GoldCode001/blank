import { useSignUp } from '@clerk/clerk-expo';
import { Link, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Animated, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { supabase } from '../../utils/supabase';

export default function Auth() {
  const router = useRouter();
  const { signUp, setActive } = useSignUp();
  
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showWelcome, setShowWelcome] = useState(false);
  const [isNewUser, setIsNewUser] = useState(false);
  
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const confettiRef = useRef<any>(null);

  const steps = [
    {
      prompt: "what should we call you?",
      subtext: "we'd love to know your name",
      placeholder: "your name",
      value: name,
      onChange: setName,
      type: 'text',
    },
    {
      prompt: "what's your email?",
      subtext: "this helps us set your account up",
      placeholder: "email",
      value: email,
      onChange: setEmail,
      type: 'email',
    },
    {
      prompt: "create a secret key",
      subtext: "to protect your account, make it hard",
      placeholder: "password",
      value: password,
      onChange: setPassword,
      type: 'password',
    },
  ];

  const currentStep = steps[step];

  const animateTransition = (callback: () => void) => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: -50,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start(() => {
      callback();
      slideAnim.setValue(50);
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const handleNext = async () => {
    setError('');

    if (!currentStep.value.trim()) {
      setError('please fill this in');
      return;
    }

    if (step < steps.length - 1) {
      animateTransition(() => {
        setStep(step + 1);
      });
    } else {
      await handleSignUp();
    }
  };

  const handleSignUp = async () => {
    setLoading(true);
    setError('');

    try {
      console.log('Creating clerk user...');
      const result = await signUp!.create({
        firstName: name.split(' ')[0],
        lastName: name.split(' ').slice(1).join(' ') || undefined,
        emailAddress: email,
        password: password,
      });

      console.log('Clerk user created:', result.createdUserId);

      await setActive!({ session: result.createdSessionId });
      
      // check if user exists in supabase
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('clerk_user_id', result.createdUserId)
        .single();

      if (!existingUser) {
        // NEW USER - show welcome screen
        setIsNewUser(true);
        
        // create user in supabase
        console.log('Inserting to supabase...');
        const { data: insertData, error: supabaseError } = await supabase
          .from('users')
          .insert({
            clerk_user_id: result.createdUserId,
            email: email,
            first_name: name.split(' ')[0],
            is_premium: false,
          })
          .select()
          .single();

        if (supabaseError) {
          console.error('Supabase insert error:', supabaseError);
          setError('failed to save user data: ' + supabaseError.message);
          setLoading(false);
          return;
        }

        console.log('Supabase user created:', insertData);

        // create initial stats
        console.log('Creating user stats...');
        const { error: statsError } = await supabase
          .from('user_stats')
          .insert({
            user_id: insertData.id,
            current_streak: 0,
            total_sessions: 0,
            total_minutes: 0,
          });

        if (statsError) {
          console.error('Stats creation error:', statsError);
        }
        
        console.log('All done! Showing welcome screen...');
        animateTransition(() => {
          setShowWelcome(true);
          setTimeout(() => {
            confettiRef.current?.start();
          }, 100);
        });
      } else {
        // EXISTING USER - skip welcome, go straight to app
        console.log('Existing user, skipping welcome');
        // the auth layout will handle redirect automatically
      }
    } catch (err: any) {
      console.error('Signup error:', err);
      setError(err.errors?.[0]?.message || 'something went wrong');
      setLoading(false);
    }
  };

  const handleBack = () => {
    animateTransition(() => {
      setStep(step - 1);
    });
  };

  if (showWelcome && isNewUser) {
    return (
      <View style={styles.container}>
        <ConfettiCannon
          count={200}
          origin={{ x: -10, y: 0 }}
          autoStart={false}
          ref={confettiRef}
          fadeOut
        />
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          <Text style={styles.welcomeTitle}>welcome, {name.split(' ')[0]}</Text>
          <Text style={styles.welcomeSubtext}>let's get started</Text>
          
          <TouchableOpacity
            style={styles.continueButton}
            onPress={() => {
              // do nothing - layout will handle redirect
            }}
          >
            <Text style={styles.continueButtonText}>continue</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>blank</Text>
        
        <View style={styles.stepIndicator}>
          {steps.map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                i === step && styles.dotActive,
                i < step && styles.dotComplete,
              ]}
            />
          ))}
        </View>

        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          <Text style={styles.prompt}>{currentStep.prompt}</Text>
          <Text style={styles.subtext}>{currentStep.subtext}</Text>

          <TextInput
            style={styles.input}
            placeholder={currentStep.placeholder}
            placeholderTextColor="#666"
            value={currentStep.value}
            onChangeText={currentStep.onChange}
            keyboardType={currentStep.type === 'email' ? 'email-address' : 'default'}
            autoCapitalize={currentStep.type === 'email' ? 'none' : 'words'}
            secureTextEntry={currentStep.type === 'password'}
            autoFocus
          />

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity
            style={styles.button}
            onPress={handleNext}
            disabled={loading}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>
              {loading ? '...' : step === steps.length - 1 ? 'create account' : 'next'}
            </Text>
          </TouchableOpacity>

          {step > 0 && (
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleBack}
            >
              <Text style={styles.backButtonText}>← back</Text>
            </TouchableOpacity>
          )}

          <Link href="/(auth)/sign-in" asChild>
            <TouchableOpacity style={styles.linkButton}>
              <Text style={styles.linkText}>already have an account? sign in</Text>
            </TouchableOpacity>
          </Link>
        </Animated.View>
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
  },
  title: {
    fontSize: 64,
    fontWeight: '200',
    color: '#fff',
    marginBottom: 48,
    letterSpacing: 4,
    textAlign: 'center',
  },
  stepIndicator: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 48,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#333',
  },
  dotActive: {
    backgroundColor: '#fff',
    width: 24,
  },
  dotComplete: {
    backgroundColor: '#666',
  },
  prompt: {
    fontSize: 24,
    fontWeight: '300',
    color: '#fff',
    marginBottom: 8,
    letterSpacing: 1,
  },
  subtext: {
    fontSize: 14,
    color: '#666',
    marginBottom: 32,
    letterSpacing: 0.5,
  },
  input: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    color: '#fff',
    padding: 16,
    borderRadius: 16,
    fontSize: 18,
    marginBottom: 16,
  },
  error: {
    color: '#FF3B30',
    fontSize: 14,
    marginBottom: 16,
  },
  button: {
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 24,
    alignItems: 'center',
    marginBottom: 16,
    alignSelf: 'center',
    minWidth: 140,
  },
  buttonText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  backButton: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  backButtonText: {
    color: '#666',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  welcomeTitle: {
    fontSize: 48,
    fontWeight: '200',
    color: '#fff',
    marginBottom: 16,
    letterSpacing: 2,
    textAlign: 'center',
  },
  welcomeSubtext: {
    fontSize: 16,
    color: '#666',
    letterSpacing: 1,
    textAlign: 'center',
    marginBottom: 48,
  },
  continueButton: {
    backgroundColor: '#fff',
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 24,
    alignItems: 'center',
    alignSelf: 'center',
    minWidth: 140,
  },
  continueButtonText: {
    color: '#000',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  linkButton: {
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  linkText: {
    color: '#666',
    fontSize: 14,
    letterSpacing: 0.5,
  },
});