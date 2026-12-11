const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api';

const AUTH_ENDPOINTS = [
    '/auth/refresh',
    '/auth/login',
    '/auth/register',
    '/auth/logout',
];

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {

    const headers = new Headers(options.headers);

    if (options.body && !(options.body instanceof FormData)) {
        headers.set('Content-Type', 'application/json');
    }

    const requestOptions: RequestInit = {
        ...options,
        headers,
        credentials: 'include',
    };

    let response = await fetch(`${API_URL}${path}`, requestOptions);

    if (response.status === 401 && !AUTH_ENDPOINTS.includes(path)) {
        const refreshResponse = await fetch(`${API_URL}/auth/refresh`, {
            method: 'POST',
            credentials: 'include',
        });

        if (refreshResponse.ok) {
            response = await fetch(`${API_URL}${path}`, requestOptions);
        }
    }

    const data = await response
        .json()
        .catch(() => ({ error: 'Unexpected server response.' }));

    if (!response.ok) {
        throw new Error(data.error || 'Request failed.');
    }

    return data as T;
}
