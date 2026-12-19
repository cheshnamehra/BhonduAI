import type { PersonalityMode } from '@/constants/theme';

export type ApiHistoryItem = {
  role: 'user' | 'model';
  text: string;
};

export type ChatApiRequest = {
  message: string;
  mood: string;
  mode: PersonalityMode;
  history: ApiHistoryItem[];
};

export type ChatApiResponse = {
  reply: string;
  mode: PersonalityMode;
  is_safety: boolean;
};

export type AuthGender = 'male' | 'female' | 'non_binary' | 'prefer_not_to_say';

export type AuthUser = {
  id: number;
  name: string;
  email: string;
  gender: AuthGender;
};

export type AuthSession = {
  token: string;
  user: AuthUser;
};

export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL?.trim() || 'http://localhost:8000'
).replace(/\/+$/, '');

if (__DEV__) {
  console.log(`[BhonduAI API] ${API_BASE_URL}`);
}

function isPersonalityMode(value: unknown): value is PersonalityMode {
  return value === 'funny' || value === 'chaotic' || value === 'playful';
}

export class ApiConnectionError extends Error {
  constructor(public readonly url: string) {
    super(`Could not connect to ${url}.`);
    this.name = 'ApiConnectionError';
  }
}

export class ApiResponseError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
    this.name = 'ApiResponseError';
  }
}

async function fetchApi(
  path: string,
  init?: RequestInit,
  timeoutMs = 30_000,
): Promise<Response> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    return await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
    });
  } catch {
    throw new ApiConnectionError(`${API_BASE_URL}${path}`);
  } finally {
    clearTimeout(timeoutId);
  }
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return (await response.json()) as unknown;
  } catch {
    throw new ApiResponseError('The backend returned an invalid response.', response.status);
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getBackendDetail(payload: unknown): string | undefined {
  if (!isRecord(payload)) {
    return undefined;
  }

  if (typeof payload.detail === 'string') {
    return payload.detail;
  }

  if (Array.isArray(payload.detail)) {
    const messages = payload.detail
      .map((item) => (isRecord(item) && typeof item.msg === 'string' ? item.msg : null))
      .filter((message): message is string => message !== null);
    return messages.length > 0 ? messages.join(' ') : undefined;
  }

  return undefined;
}

function isAuthGender(value: unknown): value is AuthGender {
  return value === 'male'
    || value === 'female'
    || value === 'non_binary'
    || value === 'prefer_not_to_say';
}

function parseAuthUser(value: unknown): AuthUser | null {
  if (
    !isRecord(value)
    || typeof value.id !== 'number'
    || !Number.isInteger(value.id)
    || typeof value.name !== 'string'
    || typeof value.email !== 'string'
    || !isAuthGender(value.gender)
  ) {
    return null;
  }

  return {
    id: value.id,
    name: value.name,
    email: value.email,
    gender: value.gender,
  };
}

async function requestAuth(
  path: '/auth/login' | '/auth/signup',
  body: Record<string, string>,
): Promise<AuthSession> {
  const response = await fetchApi(path, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const payload = await readJson(response);
  if (!response.ok) {
    throw new ApiResponseError(
      getBackendDetail(payload) ?? 'Authentication failed. Please try again.',
      response.status,
    );
  }

  const user = isRecord(payload) ? parseAuthUser(payload.user) : null;
  if (!isRecord(payload) || typeof payload.access_token !== 'string' || !user) {
    throw new ApiResponseError(
      'The backend returned an unexpected authentication response.',
      response.status,
    );
  }
  return { token: payload.access_token, user };
}

export function loginRequest(email: string, password: string): Promise<AuthSession> {
  return requestAuth('/auth/login', { email, password });
}

export function signupRequest(
  name: string,
  email: string,
  password: string,
  gender: AuthGender,
): Promise<AuthSession> {
  return requestAuth('/auth/signup', { name, email, password, gender });
}

export async function getCurrentUserRequest(token: string): Promise<AuthUser> {
  const response = await fetchApi('/auth/me', {
    headers: {
      Accept: 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });
  const payload = await readJson(response);
  if (!response.ok) {
    throw new ApiResponseError(
      getBackendDetail(payload) ?? 'Could not validate your saved session.',
      response.status,
    );
  }

  const user = parseAuthUser(payload);
  if (!user) {
    throw new ApiResponseError(
      'The backend returned an unexpected user profile.',
      response.status,
    );
  }
  return user;
}

export async function checkApiHealth(): Promise<void> {
  const response = await fetchApi('/health', undefined, 8_000);
  if (!response.ok) {
    throw new ApiResponseError('The backend health check failed.', response.status);
  }

  const payload = await readJson(response);
  if (!isRecord(payload) || payload.status !== 'ok') {
    throw new ApiResponseError('The backend health check returned an unexpected response.', response.status);
  }
}

export async function sendChatRequest(
  request: ChatApiRequest,
  token?: string | null,
): Promise<ChatApiResponse> {
  const response = await fetchApi('/chat', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    throw new ApiResponseError('BhonduAI could not complete that reply.', response.status);
  }

  const payload = await readJson(response);
  if (
    !isRecord(payload)
    || typeof payload.reply !== 'string'
    || !isPersonalityMode(payload.mode)
    || typeof payload.is_safety !== 'boolean'
  ) {
    throw new ApiResponseError('The backend returned an unexpected chat response.', response.status);
  }

  return {
    reply: payload.reply,
    mode: payload.mode,
    is_safety: payload.is_safety,
  };
}
