import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = '@aligner/';

export const STORAGE_KEYS = {
  completedCount: `${PREFIX}completedCount`,
  musicOn: `${PREFIX}musicOn`,
  musicVolume: `${PREFIX}musicVolume`,
  soundOn: `${PREFIX}soundOn`,
  soundVolume: `${PREFIX}soundVolume`,
  language: `${PREFIX}language`,
} as const;

export async function loadJSON<T>(key: string, fallback: T): Promise<T> {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw == null) return fallback;
    return JSON.parse(raw) as T;
  } catch (err) {
    console.warn(`Failed to load persisted value for ${key}`, err);
    return fallback;
  }
}

export function saveJSON(key: string, value: unknown): void {
  AsyncStorage.setItem(key, JSON.stringify(value)).catch(err => {
    console.warn(`Failed to persist value for ${key}`, err);
  });
}
