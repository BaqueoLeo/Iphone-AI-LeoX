import React, {
  createContext,
  useContext,
  useReducer,
  useCallback,
  useRef,
} from 'react';
import { Message, AIModel } from '@/types';

interface ChatState {
  messages: Message[];
  isThinking: boolean;
  abortController: AbortController | null;
}

type ChatAction =
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'UPDATE_LAST_AI'; payload: string }
  | { type: 'SET_THINKING'; payload: boolean }
  | { type: 'SET_ABORT'; payload: AbortController | null }
  | { type: 'CLEAR' };

function reducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'ADD_MESSAGE':
      return { ...state, messages: [...state.messages, action.payload] };
    case 'UPDATE_LAST_AI': {
      const msgs = [...state.messages];
      const lastIdx = msgs.length - 1;
      if (lastIdx >= 0 && msgs[lastIdx].role === 'assistant') {
        msgs[lastIdx] = { ...msgs[lastIdx], content: action.payload, isStreaming: false };
      }
      return { ...state, messages: msgs };
    }
    case 'SET_THINKING':
      return { ...state, isThinking: action.payload };
    case 'SET_ABORT':
      return { ...state, abortController: action.payload };
    case 'CLEAR':
      return { messages: [], isThinking: false, abortController: null };
    default:
      return state;
  }
}

function makeId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

interface ChatContextValue {
  messages: Message[];
  isThinking: boolean;
  addUserMessage: (content: string, media?: Message['media']) => Message;
  addAIMessage: (model: AIModel) => Message;
  updateAIMessage: (content: string) => void;
  setThinking: (v: boolean) => void;
  stopGeneration: () => void;
  getAbortSignal: () => AbortSignal;
  clearChat: () => void;
}

const ChatContext = createContext<ChatContextValue | null>(null);

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    messages: [],
    isThinking: false,
    abortController: null,
  });

  const abortRef = useRef<AbortController | null>(null);

  const addUserMessage = useCallback(
    (content: string, media?: Message['media']): Message => {
      const msg: Message = {
        id: makeId(),
        role: 'user',
        content,
        media,
        timestamp: new Date(),
      };
      dispatch({ type: 'ADD_MESSAGE', payload: msg });
      return msg;
    },
    []
  );

  const addAIMessage = useCallback((model: AIModel): Message => {
    const msg: Message = {
      id: makeId(),
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      model,
      isStreaming: true,
    };
    dispatch({ type: 'ADD_MESSAGE', payload: msg });
    return msg;
  }, []);

  const updateAIMessage = useCallback((content: string) => {
    dispatch({ type: 'UPDATE_LAST_AI', payload: content });
  }, []);

  const setThinking = useCallback((v: boolean) => {
    dispatch({ type: 'SET_THINKING', payload: v });
  }, []);

  const stopGeneration = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    dispatch({ type: 'SET_ABORT', payload: null });
    dispatch({ type: 'SET_THINKING', payload: false });
  }, []);

  const getAbortSignal = useCallback((): AbortSignal => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    dispatch({ type: 'SET_ABORT', payload: controller });
    return controller.signal;
  }, []);

  const clearChat = useCallback(() => {
    abortRef.current?.abort();
    dispatch({ type: 'CLEAR' });
  }, []);

  return (
    <ChatContext.Provider
      value={{
        messages: state.messages,
        isThinking: state.isThinking,
        addUserMessage,
        addAIMessage,
        updateAIMessage,
        setThinking,
        stopGeneration,
        getAbortSignal,
        clearChat,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat(): ChatContextValue {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used within ChatProvider');
  return ctx;
}
