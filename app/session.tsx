import { useUser } from '@clerk/clerk-expo';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { BackHandler, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { generateRoast } from '../utils/roastGenerator';
import { canStartFreeSession, getUserData } from '../utils/storage';
import { supabase } from '../utils/supabase';

export default function Session() {
  const router = useRouter();
  const [selectedDuration, setSelectedDuration] = useState(5 * 60); // default 5 mins
  const [isInSession, setIsInSession] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [isPremium, setIsPremium] = useState(false);
  const [canStart, setCanStart] = useState(true);
  const [note, setNote] = useState('');
  const [showNoteInput, setShowNoteInput] = useState(false);

  useEffect(() => {
    checkAccess();
  }, []);

  // prevent navigation during session
  useEffect(() => {
    if (isInSession && Platform.OS !== 'web') {
      const backHandler = BackHandler.addEventListener('hardwareBackPress', () => true);
      return () => backHandler.remove();
    }
  }, [isInSession]);

  // prevent web navigation during session
  useEffect(() => {
    if (Platform.OS === 'web' && isInSession) {
      const handleBeforeUnload = (e: BeforeUnloadEvent) => {
        e.preventDefault();
        e.returnValue = '';
      };
      window.addEventListener('beforeunload', handleBeforeUnload);
      return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }
  }, [isInSession]);

  useEffect(() => {
    if (isInSession && timeRemaining > 0) {
      const interval = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            handleSessionEnd();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isInSession, timeRemaining]);

  const checkAccess = async () => {
    const data = await getUserData();
    setIsPremium(data.isPremium);
    const allowed = await canStartFreeSession();
    setCanStart(allowed);
  };

  const handleSessionEnd = async () => {
    setIsInSession(false);
    
    // get user id from clerk
    const { user } = useUser();
    if (!user) return;
    
    // get user's supabase id
    const { data: userData } = await supabase
        .from('users')
        .select('id')
        .eq('clerk_user_id', user.id)
        .single();
    
    if (userData) {
        // save session
        await supabase
        .from('sessions')
        .insert({
            user_id: userData.id,
            duration_seconds: selectedDuration,
            note: note || null,
        });
        
        // update stats
        const { data: stats } = await supabase
        .from('user_stats')
        .select('*')
        .eq('user_id', userData.id)
        .single();
        
        if (stats) {
        await supabase
            .from('user_stats')
            .update({
            total_sessions: stats.total_sessions + 1,
            total_minutes: stats.total_minutes + Math.floor(selectedDuration / 60),
            last_session_date: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            })
            .eq('user_id', userData.id);
        }
    }
    
    if (isPremium) {
        setShowNoteInput(true);
    } else {
        router.replace('/');
    }
    };

  const handleSaveNote = async () => {
    setShowNoteInput(false);
    router.replace('/');
  };

  const startSession = () => {
    if (!canStart && !isPremium) {
      router.push('/paywall');
      return;
    }
    setTimeRemaining(selectedDuration);
    setIsInSession(true);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const durations = [
    { label: '5 min', value: 5 * 60, free: true },
    { label: '10 min', value: 10 * 60, free: false },
    { label: '20 min', value: 20 * 60, free: false },
    { label: '30 min', value: 30 * 60, free: false },
    { label: '60 min', value: 60 * 60, free: false },
  ];

  if (showNoteInput) {
    return (
      <View style={styles.container}>
        <View style={styles.content}>
          <Text style={styles.title}>how was it?</Text>
          <Text style={styles.subtitle}>add a note (optional)</Text>
          
          <TextInput
            style={styles.noteInput}
            placeholder="what did you notice?"
            placeholderTextColor="#666"
            value={note}
            onChangeText={setNote}
            multiline
            numberOfLines={4}
          />

          <TouchableOpacity style={styles.button} onPress={handleSaveNote}>
            <Text style={styles.buttonText}>done</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (isInSession) {
    return (
      <View style={styles.blankScreen}>
        <Text style={styles.timer}>{formatTime(timeRemaining)}</Text>
        {isPremium && <BailButton />}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.replace('/')}>
          <Text style={styles.backButtonText}>← back</Text>
        </TouchableOpacity>

        <Text style={styles.title}>choose duration</Text>
        
        <View style={styles.durationGrid}>
          {durations.map((duration) => (
            <TouchableOpacity
              key={duration.value}
              style={[
                styles.durationCard,
                selectedDuration === duration.value && styles.durationCardActive,
                !duration.free && !isPremium && styles.durationCardLocked,
              ]}
              onPress={() => {
                if (duration.free || isPremium) {
                  setSelectedDuration(duration.value);
                } else {
                  router.push('/paywall');
                }
              }}
            >
              <Text style={[
                styles.durationLabel,
                selectedDuration === duration.value && styles.durationLabelActive,
              ]}>
                {duration.label}
              </Text>
              {!duration.free && !isPremium && (
                <View style={styles.lockBadge}>
                  <Text style={styles.lockText}>premium</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {!canStart && !isPremium && (
          <View style={styles.limitWarning}>
            <Text style={styles.limitWarningText}>
              you've used your 3 free sessions this week
            </Text>
          </View>
        )}

        <TouchableOpacity style={styles.button} onPress={startSession}>
          <Text style={styles.buttonText}>begin</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function BailButton() {
  const [position, setPosition] = useState({ x: 50, y: 80 });
  const [attemptCount, setAttemptCount] = useState(0);
  const [currentRoast, setCurrentRoast] = useState('');
  const [roastQueue, setRoastQueue] = useState<string[]>([]);
  const { user } = useUser();
  const firstName = user?.firstName || user?.username || 'friend';

  useEffect(() => {
    const preloadRoasts = async () => {
      const roasts = [];
      for (let i = 1; i <= 5; i++) {
        const roast = await generateRoast(i, firstName);
        roasts.push(roast);
      }
      setRoastQueue(roasts);
    };
    preloadRoasts();
  }, []);

  const handleInteraction = () => {
    setPosition(getRandomPosition());
    const newCount = attemptCount + 1;
    setAttemptCount(newCount);
    
    // use preloaded roast if available
    if (roastQueue.length > 0) {
      setCurrentRoast(roastQueue[0]);
      setRoastQueue(prev => prev.slice(1));
      
      // preload next roast with user's name
      generateRoast(newCount + 5, firstName).then(roast => {
        setRoastQueue(prev => [...prev, roast]);
      });
    } else {
      generateRoast(newCount, firstName).then(roast => {
        setCurrentRoast(roast);
      });
    }
  };

  const getRandomPosition = () => {
    const maxX = Platform.OS === 'web' ? 85 : 80;
    const maxY = Platform.OS === 'web' ? 85 : 80;
    const minX = 10;
    const minY = 15;
    
    return {
      x: Math.random() * (maxX - minX) + minX,
      y: Math.random() * (maxY - minY) + minY,
    };
  };

  if (Platform.OS === 'web') {
    return (
      <>
        <div
          style={{
            position: 'absolute',
            left: `${position.x}%`,
            top: `${position.y}%`,
            backgroundColor: 'rgba(255, 59, 48, 0.15)',
            backdropFilter: 'blur(10px)',
            paddingTop: 10,
            paddingBottom: 10,
            paddingLeft: 16,
            paddingRight: 16,
            borderRadius: 12,
            boxShadow: '0 4px 16px rgba(255, 59, 48, 0.2)',
            cursor: 'pointer',
            transition: 'all 0.1s ease',
          }}
          onMouseEnter={handleInteraction}
        >
          <span style={{
            color: '#FF3B30',
            fontSize: 13,
            letterSpacing: 0.5,
            fontWeight: 400,
          }}>
            want to bail?
          </span>
        </div>
        
        {attemptCount > 0 && currentRoast && (
          <div style={{
            position: 'absolute',
            bottom: 100,
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            backdropFilter: 'blur(10px)',
            paddingTop: 12,
            paddingBottom: 12,
            paddingLeft: 20,
            paddingRight: 20,
            borderRadius: 12,
          }}>
            <span style={{
              color: '#666',
              fontSize: 14,
              letterSpacing: 1,
              fontStyle: 'italic',
            }}>
              {roastQueue.length === 0 && !currentRoast ? '...' : currentRoast}
            </span>
          </div>
        )}
      </>
    );
  }

  // mobile version
  return (
    <>
      <TouchableOpacity
        style={[
          styles.bailButton,
          {
            position: 'absolute',
            left: `${position.x}%`,
            top: `${position.y}%`,
          },
        ]}
        onPress={handleInteraction}
      >
        <Text style={styles.bailButtonText}>want to bail?</Text>
      </TouchableOpacity>
      
      {attemptCount > 0 && currentRoast && (
        <View style={styles.roastContainer}>
          <Text style={styles.roastText}>
            {roastQueue.length === 0 && !currentRoast ? '...' : currentRoast}
          </Text>
        </View>
      )}
    </>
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
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 24,
    letterSpacing: 1,
  },
  durationGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 32,
  },
  durationCard: {
    flex: 1,
    minWidth: '45%',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: 16,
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
  durationCardActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  durationCardLocked: {
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
  },
  durationLabel: {
    fontSize: 18,
    color: '#999',
    letterSpacing: 1,
    fontWeight: '400',
  },
  durationLabelActive: {
    color: '#fff',
    fontWeight: '500',
  },
  lockBadge: {
    marginTop: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
  },
  lockText: {
    fontSize: 10,
    color: '#666',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  limitWarning: {
    backgroundColor: 'rgba(255, 59, 48, 0.1)',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(255, 59, 48, 0.1)',
        backdropFilter: 'blur(10px)',
      } as any,
      default: {
        shadowColor: '#FF3B30',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
    }),
  },
  limitWarningText: {
    color: '#FF3B30',
    textAlign: 'center',
    fontSize: 14,
    letterSpacing: 0.5,
  },
  noteInput: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    color: '#fff',
    padding: 16,
    borderRadius: 16,
    fontSize: 16,
    marginBottom: 24,
    height: 120,
    textAlignVertical: 'top',
    ...Platform.select({
      web: {
        boxShadow: '0 4px 24px rgba(0, 0, 0, 0.2)',
        outline: 'none',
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
  button: {
    backgroundColor: '#fff',
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: 'center',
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
  blankScreen: {
    flex: 1,
    backgroundColor: '#000',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timer: {
    fontSize: 48,
    fontWeight: '200',
    color: '#333',
    letterSpacing: 4,
  },
  bailButton: {
    backgroundColor: 'rgba(255, 59, 48, 0.15)',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    ...Platform.select({
      web: {
        boxShadow: '0 4px 16px rgba(255, 59, 48, 0.2)',
        cursor: 'pointer',
        transition: 'all 0.1s ease',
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
  bailButtonText: {
    color: '#FF3B30',
    fontSize: 13,
    letterSpacing: 0.5,
    fontWeight: '400',
  },
  roastContainer: {
    position: 'absolute',
    bottom: 100,
    alignSelf: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(10px)',
      } as any,
      default: {},
    }),
  },
  roastText: {
    color: '#666',
    fontSize: 14,
    letterSpacing: 1,
    fontStyle: 'italic',
  },
});