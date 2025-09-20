import { useCallback } from 'react';
import { useAuth } from '../../entities/user';

const API_BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

type RequestOptions = RequestInit & { skipAuth?: boolean };

export const useApi = () => {
  const { token, logout } = useAuth();

  const request = useCallback(async <T>(path: string, options: RequestOptions = {}): Promise<T> => {
    const { skipAuth, headers: incomingHeaders, ...rest } = options;
    const headers = new Headers(incomingHeaders);

    if (!skipAuth && token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...rest,
      headers
    });

    if (response.status === 401 && !skipAuth) {
      logout();
      throw new Error('Необходима повторная авторизация');
    }

    const contentType = response.headers.get('content-type');
    const isJson = contentType?.includes('application/json');
    const payload = isJson ? await response.json() : null;

    if (!response.ok) {
      const message = (payload as { message?: string } | null)?.message ?? 'Ошибка запроса';
      throw new Error(message);
    }

    return (payload as T) ?? ({} as T);
  }, [token, logout]);

  const get = useCallback(<T>(path: string) => request<T>(path, { method: 'GET' }), [request]);

  const post = useCallback(<T, B = unknown>(path: string, body?: B, options: RequestOptions = {}) => {
    const headers = new Headers(options.headers);
    headers.set('Content-Type', 'application/json');

    return request<T>(path, {
      ...options,
      method: 'POST',
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
  }, [request]);

  return { get, post };
};
