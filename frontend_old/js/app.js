/**
 * AGI Startup Builder — Main Application Controller
 * Manages API communication, WebSocket connections, and navigation.
 */

const API_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:8000/api'
    : '/api';

const WS_BASE = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'ws://localhost:8000/api'
    : `ws://${window.location.host}/api`;

const App = {
    currentStartupId: null,
    ws: null,
    progressCallbacks: [],

    /**
     * Send POST request to generate a startup plan.
     */
    async generateStartup(idea, market, budget) {
        const response = await fetch(`${API_BASE}/generate-startup`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ idea, market, budget }),
        });
        if (!response.ok) {
            const err = await response.text();
            throw new Error(`API Error: ${err}`);
        }
        return response.json();
    },

    /**
     * Connect WebSocket for real-time updates.
     */
    connectWebSocket(startupId) {
        if (this.ws) {
            this.ws.close();
        }

        this.currentStartupId = startupId;
        const wsUrl = `${WS_BASE}/ws/${startupId}`;
        console.log(`Connecting WebSocket: ${wsUrl}`);

        this.ws = new WebSocket(wsUrl);

        this.ws.onopen = () => {
            console.log('WebSocket connected');
        };

        this.ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                this.progressCallbacks.forEach(cb => cb(data));
            } catch (e) {
                console.error('WebSocket parse error:', e);
            }
        };

        this.ws.onclose = () => {
            console.log('WebSocket disconnected');
        };

        this.ws.onerror = (err) => {
            console.error('WebSocket error:', err);
        };

        // Keep-alive ping every 30s
        this._pingInterval = setInterval(() => {
            if (this.ws && this.ws.readyState === WebSocket.OPEN) {
                this.ws.send('ping');
            }
        }, 30000);
    },

    /**
     * Register a callback for progress updates.
     */
    onProgress(callback) {
        this.progressCallbacks.push(callback);
    },

    /**
     * Fetch the completed report.
     */
    async getReport(startupId) {
        const response = await fetch(`${API_BASE}/startup-report/${startupId}`);
        if (!response.ok) throw new Error('Report not found');
        return response.json();
    },

    /**
     * Fetch analytics data.
     */
    async getAnalytics(startupId) {
        const response = await fetch(`${API_BASE}/startup-analytics/${startupId}`);
        if (!response.ok) throw new Error('Analytics not available');
        return response.json();
    },

    /**
     * Fetch startup history.
     */
    async getStartups() {
        const response = await fetch(`${API_BASE}/startups`);
        if (!response.ok) throw new Error('Cannot fetch startups');
        return response.json();
    },

    /**
     * Clean up resources.
     */
    disconnect() {
        if (this._pingInterval) clearInterval(this._pingInterval);
        if (this.ws) this.ws.close();
        this.progressCallbacks = [];
    },

    /**
     * Simple markdown to HTML converter.
     */
    renderMarkdown(text) {
        if (!text) return '<p class="text-surface-100/40 italic">No content available</p>';
        let html = text
            // Headers
            .replace(/^### (.+)$/gm, '<h3>$1</h3>')
            .replace(/^## (.+)$/gm, '<h2>$1</h2>')
            .replace(/^# (.+)$/gm, '<h1>$1</h1>')
            // Bold & italic
            .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.+?)\*/g, '<em>$1</em>')
            // Lists
            .replace(/^\- (.+)$/gm, '<li>$1</li>')
            .replace(/^\• (.+)$/gm, '<li>$1</li>')
            .replace(/^\d+\. (.+)$/gm, '<li>$1</li>')
            // Tables (basic)
            .replace(/\|(.+)\|/g, (match) => {
                const cells = match.split('|').filter(c => c.trim());
                if (cells.every(c => /^[\s-:]+$/.test(c))) return '';
                const tag = cells.length > 0 ? 'td' : 'td';
                return '<tr>' + cells.map(c => `<${tag}>${c.trim()}</${tag}>`).join('') + '</tr>';
            })
            // Paragraphs
            .replace(/\n\n/g, '</p><p>')
            .replace(/\n/g, '<br>');

        // Wrap consecutive <li> in <ul>
        html = html.replace(/((<li>.+?<\/li>\s*)+)/g, '<ul>$1</ul>');
        // Wrap consecutive <tr> in <table>
        html = html.replace(/((<tr>.+?<\/tr>\s*)+)/g, '<table>$1</table>');

        return `<p>${html}</p>`;
    }
};
