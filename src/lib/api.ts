const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

let accessToken: string | null = null;
let adminAccessToken: string | null = null;

// Browser-safe storage checks
function getStoredRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('refreshToken');
}

function setStoredRefreshToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem('refreshToken', token);
  } else {
    localStorage.removeItem('refreshToken');
  }
}

function getStoredUser(): any | null {
  if (typeof window === 'undefined') return null;
  const user = localStorage.getItem('authUser');
  return user ? JSON.parse(user) : null;
}

function setStoredUser(user: any | null) {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem('authUser', JSON.stringify(user));
  } else {
    localStorage.removeItem('authUser');
  }
}

// Admin browser-safe storage checks
export function getStoredAdminRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('adminRefreshToken');
}

export function setStoredAdminRefreshToken(token: string | null) {
  if (typeof window === 'undefined') return;
  if (token) {
    localStorage.setItem('adminRefreshToken', token);
  } else {
    localStorage.removeItem('adminRefreshToken');
  }
}

export function getStoredAdminUser(): any | null {
  if (typeof window === 'undefined') return null;
  const user = localStorage.getItem('adminAuthUser');
  return user ? JSON.parse(user) : null;
}

export function setStoredAdminUser(user: any | null) {
  if (typeof window === 'undefined') return;
  if (user) {
    localStorage.setItem('adminAuthUser', JSON.stringify(user));
  } else {
    localStorage.removeItem('adminAuthUser');
  }
}

// Global hook/observer for auth status change (e.g. to sync React state)
let authChangeListener: ((user: any | null) => void) | null = null;
export function setAuthChangeListener(listener: (user: any | null) => void) {
  authChangeListener = listener;
}

export function notifyAuthChange(user: any | null) {
  if (authChangeListener) {
    authChangeListener(user);
  }
}

// Admin global hook/observer for auth status change
let adminAuthChangeListener: ((user: any | null) => void) | null = null;
export function setAdminAuthChangeListener(listener: (user: any | null) => void) {
  adminAuthChangeListener = listener;
}

export function notifyAdminAuthChange(user: any | null) {
  if (adminAuthChangeListener) {
    adminAuthChangeListener(user);
  }
}

// Clean logout wrapper
export async function logoutUser() {
  const refresh = getStoredRefreshToken();
  if (refresh) {
    try {
      await fetch(`${API_BASE}/auth/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: refresh }),
      });
    } catch (e) {}
  }
  accessToken = null;
  setStoredRefreshToken(null);
  setStoredUser(null);
  notifyAuthChange(null);
}

// Clean admin logout wrapper
export async function logoutAdmin() {
  const refresh = getStoredAdminRefreshToken();
  if (refresh) {
    try {
      await fetch(`${API_BASE}/admin/auth/logout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken: refresh }),
      });
    } catch (e) {}
  }
  adminAccessToken = null;
  setStoredAdminRefreshToken(null);
  setStoredAdminUser(null);
  notifyAdminAuthChange(null);
}

// Base Fetch Wrapper with Auto-Refresh
export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${path}`;
  const headers = new Headers(options.headers || {});
  
  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  const isAdminRoute = path.startsWith('/admin');
  const tokenToUse = isAdminRoute ? adminAccessToken : accessToken;

  if (tokenToUse) {
    headers.set('Authorization', `Bearer ${tokenToUse}`);
  }

  options.headers = headers;

  let response = await fetch(url, options);

  // If unauthorized, try to refresh token
  if (response.status === 401) {
    if (isAdminRoute) {
      const refreshVal = getStoredAdminRefreshToken();
      if (refreshVal) {
        try {
          const refreshResponse = await fetch(`${API_BASE}/admin/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken: refreshVal }),
          });

          if (refreshResponse.ok) {
            const refreshData = await refreshResponse.json();
            if (refreshData.success && refreshData.data) {
              adminAccessToken = refreshData.data.accessToken;
              
              // Retry original request with new access token
              headers.set('Authorization', `Bearer ${adminAccessToken}`);
              response = await fetch(url, options);
            } else {
              await logoutAdmin();
              throw new Error('Session expired. Please login again.');
            }
          } else {
            await logoutAdmin();
            throw new Error('Session expired. Please login again.');
          }
        } catch (err) {
          await logoutAdmin();
          throw new Error('Session expired. Please login again.');
        }
      } else {
        throw new Error('Unauthorized');
      }
    } else {
      const refreshVal = getStoredRefreshToken();
      if (refreshVal) {
        try {
          const refreshResponse = await fetch(`${API_BASE}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refreshToken: refreshVal }),
          });

          if (refreshResponse.ok) {
            const refreshData = await refreshResponse.json();
            if (refreshData.success && refreshData.data) {
              accessToken = refreshData.data.accessToken;
              setStoredRefreshToken(refreshData.data.refreshToken);
              
              // Retry original request with new access token
              headers.set('Authorization', `Bearer ${accessToken}`);
              response = await fetch(url, options);
            } else {
              await logoutUser();
              throw new Error('Session expired. Please login again.');
            }
          } else {
            await logoutUser();
            throw new Error('Session expired. Please login again.');
          }
        } catch (err) {
          await logoutUser();
          throw new Error('Session expired. Please login again.');
        }
      } else {
        throw new Error('Unauthorized');
      }
    }
  }

  const result: ApiResponse<T> = await response.json();
  if (!result.success) {
    throw new Error(result.error || 'API Request failed');
  }

  return result.data as T;
}

// --- Typed API Functions ---

export const authApi = {
  getMe: async () => {
    const stored = getStoredUser();
    if (stored) return stored;
    return null;
  },
  
  register: async (email: string, password: String) => {
    const data = await apiFetch<any>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    accessToken = data.accessToken;
    setStoredRefreshToken(data.refreshToken);
    setStoredUser(data.user);
    notifyAuthChange(data.user);
    return data.user;
  },

  login: async (email: string, password: string) => {
    const data = await apiFetch<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    accessToken = data.accessToken;
    setStoredRefreshToken(data.refreshToken);
    setStoredUser(data.user);
    notifyAuthChange(data.user);
    return data.user;
  },

  logout: logoutUser,

  changePassword: async (currentPassword: string, newPassword: string) => {
    return apiFetch<any>('/auth/password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword }),
    });
  },
};

export const analysisApi = {
  run: async (input: {
    windowStart: string;
    windowEnd: string;
    timezone: string;
    periodType: string;
    periodStart?: string;
    periodEnd?: string;
    flatThreshold?: number;
  }) => {
    return apiFetch<any>('/analysis', {
      method: 'POST',
      body: JSON.stringify(input),
    });
  },

  get: async (id: string) => {
    return apiFetch<any>(`/analysis/${id}`);
  },

  listHistory: async (page = 1, limit = 10) => {
    return apiFetch<any>(`/analysis/history?page=${page}&limit=${limit}`);
  },

  delete: async (id: string) => {
    return apiFetch<any>(`/analysis/${id}`, {
      method: 'DELETE',
    });
  },
};

export const subscriptionsApi = {
  listPlans: async () => {
    return apiFetch<any[]>('/subscriptions/plans');
  },
  checkout: async (planId: string) => {
    return apiFetch<any>('/subscriptions/checkout', {
      method: 'POST',
      body: JSON.stringify({ planId }),
    });
  },
  getMe: async () => {
    return apiFetch<any>('/subscriptions/me');
  },
};

export const adminApi = {
  listUsers: async () => {
    return apiFetch<any[]>('/admin/users');
  },
  updateUserRole: async (userId: string, role: 'USER' | 'ADMIN') => {
    return apiFetch<any>(`/admin/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    });
  },
  listDatasets: async () => {
    return apiFetch<any[]>('/admin/datasets');
  },
  uploadDataset: async (symbol: string, candles: any[]) => {
    return apiFetch<any>('/admin/datasets/upload', {
      method: 'POST',
      body: JSON.stringify({ symbol, candles }),
    });
  },
  listLogs: async () => {
    return apiFetch<any[]>('/admin/logs');
  },
  getAnalytics: async () => {
    return apiFetch<any>('/admin/analytics');
  },
};

export const adminAuthApi = {
  getMe: async () => {
    const stored = getStoredAdminUser();
    if (stored) return stored;
    return null;
  },

  login: async (email: string, password: string) => {
    const data = await apiFetch<any>('/admin/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    adminAccessToken = data.accessToken;
    setStoredAdminRefreshToken(data.refreshToken);
    setStoredAdminUser(data.user);
    notifyAdminAuthChange(data.user);
    return data.user;
  },

  logout: logoutAdmin,
};
