import React, { createContext, useContext, useEffect, useReducer, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AISettings, DEFAULT_SETTINGS, AIModel } from '@/types';

const STORAGE_KEY = '@leox_settings';

interface SettingsState {
  settings: AISettings;
  isLoaded: boolean;
}

type SettingsAction =
  | { type: 'LOAD'; payload: AISettings }
  | { type: 'UPDATE'; payload: Partial<AISettings> }
  | { type: 'SET_MODEL'; payload: AIModel }
  | { type: 'RESET' };

function reducer(state: SettingsState, action: SettingsAction): SettingsState {
  switch (action.type) {
    case 'LOAD':
      return { settings: action.payload, isLoaded: true };
    case 'UPDATE':
      return { ...state, settings: { ...state.settings, ...action.payload } };
    case 'SET_MODEL':
      return { ...state, settings: { ...state.settings, selectedModel: action.payload } };
    case 'RESET':
      return { settings: DEFAULT_SETTINGS, isLoaded: true };
    default:
      return state;
  }
}

interface SettingsContextValue {
  settings: AISettings;
  isLoaded: boolean;
  updateSettings: (updates: Partial<AISettings>) => Promise<void>;
  setModel: (model: AIModel) => void;
  resetSettings: () => Promise<void>;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    settings: DEFAULT_SETTINGS,
    isLoaded: false,
  });

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (raw) {
        try {
          const saved = JSON.parse(raw) as AISettings;
          dispatch({ type: 'LOAD', payload: { ...DEFAULT_SETTINGS, ...saved } });
        } catch {
          dispatch({ type: 'LOAD', payload: DEFAULT_SETTINGS });
        }
      } else {
        dispatch({ type: 'LOAD', payload: DEFAULT_SETTINGS });
      }
    });
  }, []);

  const updateSettings = useCallback(async (updates: Partial<AISettings>) => {
    dispatch({ type: 'UPDATE', payload: updates });
    const next = { ...state.settings, ...updates };
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, [state.settings]);

  const setModel = useCallback((model: AIModel) => {
    dispatch({ type: 'SET_MODEL', payload: model });
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      const current = raw ? JSON.parse(raw) : DEFAULT_SETTINGS;
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, selectedModel: model }));
    });
  }, []);

  const resetSettings = useCallback(async () => {
    dispatch({ type: 'RESET' });
    await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <SettingsContext.Provider
      value={{
        settings: state.settings,
        isLoaded: state.isLoaded,
        updateSettings,
        setModel,
        resetSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}
