const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json', ...(options?.headers as Record<string, string>) };

  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('aios_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: res.statusText }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
}

export const api = {
  // Auth
  login: (data: Record<string, string>) => request<{ access_token: string, user: any }>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  register: (data: Record<string, string>) => request<{ access_token: string, user: any }>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => request<{ id: number, name: string, email: string }>('/auth/me'),

  // Startups
  generateStartup: (data: { idea: string; market: string; budget: string; country?: string }) =>
    request<{ startup_id: number; status: string; message: string }>('/generate-startup', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  getStartups: () => request<Array<{ id: number; idea: string; market: string; budget: string; status: string; created_at: string }>>('/startups'),

  getStartup: (id: number) => request<{ id: number; idea: string; market: string; budget: string; status: string }>(`/startup/${id}`),

  continueStartup: (id: number) => request<{ status: string; startup_id: number }>(`/startup/${id}/continue`, { method: 'POST' }),

  getReport: (id: number) => request<Record<string, unknown>>(`/startup-report/${id}`),

  getAnalytics: (id: number) => request<Record<string, unknown>>(`/startup-analytics/${id}`),

  // Chat
  chatHistory: (limit = 50) => request<Array<{ id: number; role: string; content: string; created_at: string }>>(`/chat/history?limit=${limit}`),
  chatSend: (message: string) => request<{ id: number; role: string; content: string; created_at: string }>('/chat/send', { method: 'POST', body: JSON.stringify({ message }) }),
  chatClear: () => request<{ status: string }>('/chat/clear', { method: 'DELETE' }),

  // Health
  health: () => request<{ status: string }>('/health'),

  // Export / Download
  downloadPdf: async (id: number) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('aios_token') : null;
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/startup-report/${id}/export/pdf`, { headers });
    if (!res.ok) throw new Error('PDF download failed');
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `startup_report_${id}.pdf`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
  },

  downloadDocx: async (id: number) => {
    const token = typeof window !== 'undefined' ? localStorage.getItem('aios_token') : null;
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const res = await fetch(`${API_BASE}/startup-report/${id}/export/docx`, { headers });
    if (!res.ok) throw new Error('DOCX download failed');
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `startup_report_${id}.docx`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    a.remove();
  },
};

export function getWsUrl(startupId: number): string {
  const base = process.env.NEXT_PUBLIC_WS_URL || 'ws://127.0.0.1:8000/api';
  return `${base}/ws/${startupId}`;
}

export function getChatWsUrl(): string {
  const base = process.env.NEXT_PUBLIC_WS_URL || 'ws://127.0.0.1:8000/api';
  return `${base}/chat/ws`;
}
