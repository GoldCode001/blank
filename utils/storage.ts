import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Session {
  id: string;
  duration: number; // in seconds
  date: string;
  note?: string;
}

export interface UserData {
  isPremium: boolean;
  currentStreak: number;
  longestStreak: number;
  totalSessions: number;
  totalMinutes: number;
  sessions: Session[];
  lastSessionDate: string | null;
  freeSessionsThisWeek: number;
  weekStartDate: string;
}

const DEFAULT_DATA: UserData = {
  isPremium: false,
  currentStreak: 0,
  longestStreak: 0,
  totalSessions: 0,
  totalMinutes: 0,
  sessions: [],
  lastSessionDate: null,
  freeSessionsThisWeek: 0,
  weekStartDate: new Date().toISOString(),
};

export const getUserData = async (): Promise<UserData> => {
  try {
    const data = await AsyncStorage.getItem('userData');
    if (data) {
      const parsed = JSON.parse(data);
      // reset weekly counter if new week
      const weekStart = new Date(parsed.weekStartDate);
      const now = new Date();
      const daysSinceWeekStart = Math.floor((now.getTime() - weekStart.getTime()) / (1000 * 60 * 60 * 24));
      
      if (daysSinceWeekStart >= 7) {
        parsed.freeSessionsThisWeek = 0;
        parsed.weekStartDate = now.toISOString();
      }
      
      return parsed;
    }
    return DEFAULT_DATA;
  } catch (error) {
    console.error('Error loading user data:', error);
    return DEFAULT_DATA;
  }
};

export const saveUserData = async (data: UserData): Promise<void> => {
  try {
    await AsyncStorage.setItem('userData', JSON.stringify(data));
  } catch (error) {
    console.error('Error saving user data:', error);
  }
};

export const addSession = async (duration: number, note?: string): Promise<void> => {
  const data = await getUserData();
  const today = new Date().toISOString().split('T')[0];
  
  const newSession: Session = {
    id: Date.now().toString(),
    duration,
    date: today,
    note,
  };
  
  // update streak
  if (data.lastSessionDate !== today) {
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    if (data.lastSessionDate === yesterday) {
      data.currentStreak += 1;
    } else if (data.lastSessionDate !== null) {
      data.currentStreak = 1;
    } else {
      data.currentStreak = 1;
    }
    
    if (data.currentStreak > data.longestStreak) {
      data.longestStreak = data.currentStreak;
    }
  }
  
  data.sessions.push(newSession);
  data.totalSessions += 1;
  data.totalMinutes += Math.floor(duration / 60);
  data.lastSessionDate = today;
  
  if (!data.isPremium) {
    data.freeSessionsThisWeek += 1;
  }
  
  await saveUserData(data);
};

export const upgradeToPremium = async (): Promise<void> => {
  const data = await getUserData();
  data.isPremium = true;
  await saveUserData(data);
};

export const canStartFreeSession = async (): Promise<boolean> => {
  const data = await getUserData();
  if (data.isPremium) return true;
  return data.freeSessionsThisWeek < 3;
};