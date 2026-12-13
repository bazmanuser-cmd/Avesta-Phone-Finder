import { auth } from '../lib/firebase';
import { SearchExecutionResponse } from '../types/avesta';

const STORAGE_KEY_PREFIX = 'avesta_personal_gemini_key_';

export function getSavedPersonalApiKey(uid?: string): string {
  if (!uid) return '';
  try {
    return localStorage.getItem(`${STORAGE_KEY_PREFIX}${uid}`) || '';
  } catch {
    return '';
  }
}

export function savePersonalApiKey(uid: string, apiKey: string): void {
  try {
    const trimmed = apiKey.trim();
    if (!trimmed) {
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}${uid}`);
    } else {
      localStorage.setItem(`${STORAGE_KEY_PREFIX}${uid}`, trimmed);
    }
  } catch {
    // Ignore storage errors
  }
}

async function getAuthHeaders(personalApiKey?: string): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('لطفاً ابتدا وارد حساب کاربری خود شوید.');
  }
  const token = await user.getIdToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
  const keyToSend = personalApiKey?.trim() || getSavedPersonalApiKey(user.uid);
  if (keyToSend) {
    headers['x-gemini-api-key'] = keyToSend;
  }
  return headers;
}

export async function fetchGeminiStatus(): Promise<{ hasServerKey: boolean; model: string }> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/gemini/status', {
    method: 'GET',
    headers,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'خطا در بررسی وضعیت اتصال موتور جمنای');
  }
  return data;
}

export async function testGeminiApiKey(
  apiKey?: string,
  useServerFallback = false
): Promise<{ valid: boolean; model?: string; message?: string; error?: string }> {
  const headers = await getAuthHeaders(apiKey);
  const res = await fetch('/api/gemini/test-key', {
    method: 'POST',
    headers,
    body: JSON.stringify({
      apiKey: apiKey?.trim() || '',
      useServerFallback,
    }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'آزمون کلید API ناموفق بود.');
  }
  return data;
}

export async function executeGroundedSearch(
  query: string,
  category?: string
): Promise<SearchExecutionResponse> {
  const headers = await getAuthHeaders();
  const res = await fetch('/api/gemini/search', {
    method: 'POST',
    headers,
    body: JSON.stringify({ query, category }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'خطا در اجرای جست‌وجوی هوشمند.');
  }
  return data as SearchExecutionResponse;
}
