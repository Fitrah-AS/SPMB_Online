import { useEffect, useState } from 'react';

const TOKEN_KEY = 'spmb_auth_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  } catch {
    // ignore storage restriction
  }
}

export async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(url, {
    ...options,
    headers,
    credentials: 'include'
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Permintaan gagal (${res.status})`);
  }
  return data as T;
}

export async function uploadProfilePhoto<TUser>(file: File): Promise<{ message: string; user: TUser }> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Format foto profil harus JPG, PNG, atau WEBP.');
  }
  if (file.size > 2 * 1024 * 1024) {
    throw new Error('Ukuran foto profil maksimal adalah 2 MB.');
  }
  const fd = new FormData();
  fd.append('foto', file);
  return apiFetch<{ message: string; user: TUser }>('/api/profil/foto', {
    method: 'POST',
    body: fd
  });
}

export async function deleteProfilePhoto<TUser>(): Promise<{ message: string; user: TUser }> {
  return apiFetch<{ message: string; user: TUser }>('/api/profil/foto', {
    method: 'DELETE'
  });
}

export function formatTanggalIndonesia(dateStr?: string | null): string {
  if (!dateStr) return '-';
  const normalized = dateStr.includes('T') ? dateStr : dateStr.replace(' ', 'T');
  const d = new Date(normalized);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

export function formatUkuranFile(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function useProtectedImageUrl(url?: string | null): string | null {
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!url) {
      setObjectUrl(null);
      return;
    }

    setObjectUrl(null);
    const controller = new AbortController();
    let createdUrl: string | null = null;

    const token = getStoredToken();
    const headers = new Headers();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    fetch(url, {
      headers,
      credentials: 'include',
      signal: controller.signal
    })
      .then((res) => {
        if (!res.ok) throw new Error('Image fetch failed');
        return res.blob();
      })
      .then((blob) => {
        if (controller.signal.aborted) return;
        createdUrl = URL.createObjectURL(blob);
        setObjectUrl(createdUrl);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setObjectUrl(null);
        }
      });

    return () => {
      controller.abort();
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [url]);

  return objectUrl;
}

export function getPasswordRequirements(password: string) {
  return {
    minLength: password.length >= 6,
    hasNumber: /[0-9]/.test(password),
    hasSymbol: /[^A-Za-z0-9\s]/.test(password)
  };
}

export function validatePasswordStrength(password: string): string | null {
  const reqs = getPasswordRequirements(password);
  if (!reqs.minLength) {
    return 'Password minimal terdiri dari 6 karakter.';
  }
  if (!reqs.hasNumber) {
    return 'Password harus mengandung minimal 1 angka (0-9).';
  }
  if (!reqs.hasSymbol) {
    return 'Password harus mengandung minimal 1 simbol/kode keyboard (contoh: ! @ # $ % * _ - .).';
  }
  return null;
}

