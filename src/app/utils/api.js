'use client';

class ApiClient {
    constructor() {
        this.baseURL = 'http://localhost:5000/api';
    }

    async request(url, options = {}) {
        const token = localStorage.getItem('token');

        const headers = {
            'Content-Type': 'application/json',
            ...options.headers,
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        console.log('🔄 API Request:', {
            url: `${this.baseURL}${url}`,
            method: options.method,
            headers,
            body: options.body
        });

        try {
            const response = await fetch(`${this.baseURL}${url}`, {
                ...options,
                headers,
            });

            console.log('📡 API Response:', {
                status: response.status,
                statusText: response.statusText,
                url: response.url
            });

            if (response.status === 401) {
                // Токен невалидный - разлогиниваем
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login';
                throw new Error('Authentication failed');
            }

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
            }

            return await response.json();
        } catch (error) {
            console.error('❌ API Error:', error);
            throw error;
        }
    }

    get(url) {
        return this.request(url, { method: 'GET' });
    }

    post(url, data) {
        return this.request(url, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    }

    put(url, data) {
        return this.request(url, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    }

    delete(url) {
        return this.request(url, { method: 'DELETE' });
    }
}

export const apiClient = new ApiClient();