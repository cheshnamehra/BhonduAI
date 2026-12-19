import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { PropsWithChildren } from 'react';

import type { PersonalityMode } from '@/constants/theme';
import { useAuth } from '@/providers/auth-provider';
import {
  ApiConnectionError,
  checkApiHealth,
  sendChatRequest,
} from '@/services/api';
import type { ApiHistoryItem, ChatApiRequest } from '@/services/api';

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  mode?: PersonalityMode;
  isSafety?: boolean;
};

export type ApiConnectionStatus = 'checking' | 'live' | 'offline';

type ModeRecord<T> = Record<PersonalityMode, T>;

function createModeRecord<T>(createValue: () => T): ModeRecord<T> {
  return {
    funny: createValue(),
    chaotic: createValue(),
    playful: createValue(),
  };
}

type ChatContextValue = {
  messagesByMode: ModeRecord<ChatMessage[]>;
  isGeneratingByMode: ModeRecord<boolean>;
  errorByMode: ModeRecord<string | null>;
  hasPendingRetryByMode: ModeRecord<boolean>;
  connectionStatus: ApiConnectionStatus;
  sendMessage: (text: string, mood: string, mode: PersonalityMode) => boolean;
  retryLastMessage: (mode: PersonalityMode) => boolean;
  clearMessages: (mode: PersonalityMode) => void;
  retryConnection: () => void;
};

type PendingRequest = {
  payload: ChatApiRequest;
  version: number;
};

const ChatContext = createContext<ChatContextValue | null>(null);

export function ChatProvider({ children }: PropsWithChildren) {
  const { token } = useAuth();
  const [messagesByMode, setMessagesByMode] = useState<ModeRecord<ChatMessage[]>>(
    () => createModeRecord<ChatMessage[]>(() => []),
  );
  const [isGeneratingByMode, setIsGeneratingByMode] = useState<ModeRecord<boolean>>(
    () => createModeRecord<boolean>(() => false),
  );
  const [errorByMode, setErrorByMode] = useState<ModeRecord<string | null>>(
    () => createModeRecord<string | null>(() => null),
  );
  const [hasPendingRetryByMode, setHasPendingRetryByMode] = useState<ModeRecord<boolean>>(
    () => createModeRecord<boolean>(() => false),
  );
  const [connectionStatus, setConnectionStatus] = useState<ApiConnectionStatus>('checking');
  const messagesRef = useRef<ModeRecord<ChatMessage[]>>(createModeRecord(() => []));
  const isBusyRef = useRef<ModeRecord<boolean>>(createModeRecord(() => false));
  const requestVersionRef = useRef<ModeRecord<number>>(createModeRecord(() => 0));
  const pendingRequestRef = useRef<ModeRecord<PendingRequest | null>>(
    createModeRecord(() => null),
  );
  const sequence = useRef(0);
  const isMounted = useRef(false);

  const createMessage = useCallback((
    role: ChatMessage['role'],
    text: string,
    mode?: PersonalityMode,
    isSafety?: boolean,
  ): ChatMessage => ({
    id: `${Date.now()}-${sequence.current++}`,
    role,
    text,
    ...(mode ? { mode } : {}),
    ...(isSafety ? { isSafety } : {}),
  }), []);

  const appendMessage = useCallback((mode: PersonalityMode, message: ChatMessage) => {
    const nextMessages = [...messagesRef.current[mode], message];
    messagesRef.current[mode] = nextMessages;
    if (isMounted.current) {
      setMessagesByMode((current) => ({ ...current, [mode]: nextMessages }));
    }
  }, []);

  const setModeValue = useCallback(<T,>(
    setter: React.Dispatch<React.SetStateAction<ModeRecord<T>>>,
    mode: PersonalityMode,
    value: T,
  ) => {
    if (isMounted.current) {
      setter((current) => ({ ...current, [mode]: value }));
    }
  }, []);

  const retryConnection = useCallback(async () => {
    if (isMounted.current) {
      setConnectionStatus('checking');
    }

    try {
      await checkApiHealth();
      if (isMounted.current) {
        setConnectionStatus('live');
      }
    } catch (healthError: unknown) {
      console.warn('BhonduAI backend health check failed:', healthError);
      if (isMounted.current) {
        setConnectionStatus('offline');
      }
    }
  }, []);

  const sendPendingRequest = useCallback(async (
    mode: PersonalityMode,
    request: PendingRequest,
  ) => {
    if (isBusyRef.current[mode]) {
      return;
    }

    isBusyRef.current[mode] = true;
    setModeValue<boolean>(setIsGeneratingByMode, mode, true);
    setModeValue<string | null>(setErrorByMode, mode, null);

    try {
      const response = await sendChatRequest(request.payload, token);
      if (requestVersionRef.current[mode] !== request.version) {
        return;
      }

      pendingRequestRef.current[mode] = null;
      if (isMounted.current) {
        setModeValue<boolean>(setHasPendingRetryByMode, mode, false);
        setConnectionStatus('live');
      }
      appendMessage(
        mode,
        createMessage('assistant', response.reply, response.mode, response.is_safety),
      );
    } catch (requestError: unknown) {
      console.error('BhonduAI chat request failed:', requestError);
      if (isMounted.current && requestVersionRef.current[mode] === request.version) {
        if (requestError instanceof ApiConnectionError) {
          setConnectionStatus('offline');
          setModeValue<string | null>(
            setErrorByMode,
            mode,
            `Can’t reach ${requestError.url}. Check the backend connection, then retry.`,
          );
        } else {
          setModeValue<string | null>(
            setErrorByMode,
            mode,
            'BhonduAI couldn’t reply just now. Please retry.',
          );
        }
        setModeValue<boolean>(setHasPendingRetryByMode, mode, true);
      }
    } finally {
      if (requestVersionRef.current[mode] === request.version) {
        isBusyRef.current[mode] = false;
        setModeValue<boolean>(setIsGeneratingByMode, mode, false);
      }
    }
  }, [appendMessage, createMessage, setModeValue, token]);

  const sendMessage = useCallback((
    text: string,
    mood: string,
    mode: PersonalityMode,
  ) => {
    const trimmedText = text.trim();
    if (!trimmedText || isBusyRef.current[mode] || pendingRequestRef.current[mode]) {
      return false;
    }

    const history: ApiHistoryItem[] = messagesRef.current[mode]
      .slice(-12)
      .map<ApiHistoryItem>((message) => ({
        role: message.role === 'assistant' ? 'model' : 'user',
        text: message.text,
      }));
    const request: PendingRequest = {
      payload: {
        message: trimmedText,
        mood,
        mode,
        history,
      },
      version: requestVersionRef.current[mode],
    };

    pendingRequestRef.current[mode] = request;
    appendMessage(mode, createMessage('user', trimmedText, mode));
    void sendPendingRequest(mode, request);
    return true;
  }, [appendMessage, createMessage, sendPendingRequest]);

  const retryLastMessage = useCallback((mode: PersonalityMode) => {
    const request = pendingRequestRef.current[mode];
    if (!request || isBusyRef.current[mode]) {
      return false;
    }

    void sendPendingRequest(mode, request);
    return true;
  }, [sendPendingRequest]);

  const clearMessages = useCallback((mode: PersonalityMode) => {
    requestVersionRef.current[mode] += 1;
    pendingRequestRef.current[mode] = null;
    isBusyRef.current[mode] = false;
    messagesRef.current[mode] = [];
    setModeValue<ChatMessage[]>(setMessagesByMode, mode, []);
    setModeValue<boolean>(setIsGeneratingByMode, mode, false);
    setModeValue<string | null>(setErrorByMode, mode, null);
    setModeValue<boolean>(setHasPendingRetryByMode, mode, false);
  }, [setModeValue]);

  useEffect(() => {
    isMounted.current = true;
    const initialCheck = setTimeout(() => {
      void retryConnection();
    }, 0);
    return () => {
      clearTimeout(initialCheck);
      isMounted.current = false;
    };
  }, [retryConnection]);

  return (
    <ChatContext.Provider
      value={{
        messagesByMode,
        isGeneratingByMode,
        errorByMode,
        hasPendingRetryByMode,
        connectionStatus,
        sendMessage,
        retryLastMessage,
        clearMessages,
        retryConnection: () => void retryConnection(),
      }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChatSession(): ChatContextValue {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error('useChatSession must be used within ChatProvider.');
  }
  return context;
}
