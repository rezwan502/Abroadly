import type {
  ApplicationRecord,
  CustomDeadline,
  DocumentItem,
  MailDraft,
  Professor,
  RecommenderItem,
  University,
} from './types';

export interface BackendUserProfile {
  id: string;
  name: string;
  initials: string;
  email: string;
  pictureUrl?: string | null;
  cycleLabel: string;
}

export interface AuthResponse {
  accessToken: string;
  expiresAtEpochSeconds: number;
  user: BackendUserProfile;
}

export interface WorkspacePayload {
  user: BackendUserProfile;
  universities: University[];
  professors: Professor[];
  applications: ApplicationRecord[];
  documents: DocumentItem[];
  recommenders: RecommenderItem[];
  customDeadlines: CustomDeadline[];
  drafts: Record<string, MailDraft>;
}

const RAW_BASE = (process.env.NEXT_PUBLIC_API_BASE_URL ?? '').trim().replace(/\/+$/, '');

export const API_BASE_URL = RAW_BASE;
export const IS_API_MODE = RAW_BASE.length > 0;
export const GOOGLE_CLIENT_ID = (process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? '').trim();

export class ApiClientError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function parseError(res: Response): Promise<string> {
  try {
    const json = (await res.json()) as { error?: string };
    if (json && typeof json.error === 'string' && json.error.trim()) {
      return json.error;
    }
  } catch {
    // Non-JSON response
  }
  return `Request failed (${res.status})`;
}

export async function apiRequest<T>(
  path: string,
  options: {
    method?: string;
    token?: string | null;
    body?: unknown;
    formData?: FormData;
    onUnauthorized?: () => void;
  } = {}
): Promise<T> {
  if (!IS_API_MODE) {
    throw new ApiClientError(0, 'Backend API URL is not configured.');
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };
  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }
  let body: BodyInit | undefined;
  if (options.formData) {
    body = options.formData;
  } else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }

  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body,
    credentials: 'omit',
  });

  if (res.status === 401 && options.onUnauthorized) {
    options.onUnauthorized();
  }
  if (!res.ok) {
    throw new ApiClientError(res.status, await parseError(res));
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}

export async function apiDownloadBlob(
  path: string,
  token: string,
  onUnauthorized?: () => void
): Promise<Blob> {
  const res = await fetch(`${API_BASE_URL}${path}`, {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    credentials: 'omit',
  });
  if (res.status === 401 && onUnauthorized) {
    onUnauthorized();
  }
  if (!res.ok) {
    throw new ApiClientError(res.status, await parseError(res));
  }
  return await res.blob();
}
