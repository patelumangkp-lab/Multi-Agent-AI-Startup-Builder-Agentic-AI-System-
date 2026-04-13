/**
 * AGI Startup Builder — Agent Progress Tracker
 * Manages the real-time agent activity feed.
 */

const AgentTracker = {
    agents: [
        { id: 'manager', name: 'Manager Agent', icon: 'fa-user-tie', color: '#a78bfa', status: 'pending' },
        { id: 'planner', name: 'Planner Agent', icon: 'fa-map', color: '#60a5fa', status: 'pending' },
        { id: 'executor', name: 'Executor Agent', icon: 'fa-cogs', color: '#fbbf24', status: 'pending' },
        { id: 'market', name: 'Market Research', icon: 'fa-chart-bar', color: '#34d399', status: 'pending' },
        { id: 'product', name: 'Product Generator', icon: 'fa-box', color: '#f472b6', status: 'pending' },
        { id: 'tech', name: 'Tech Architecture', icon: 'fa-code', color: '#818cf8', status: 'pending' },
        { id: 'marketing', name: 'Marketing Strategy', icon: 'fa-bullhorn', color: '#fb923c', status: 'pending' },
        { id: 'finance', name: 'Finance Projection', icon: 'fa-dollar-sign', color: '#4ade80', status: 'pending' },
        { id: 'critic', name: 'Critic Agent', icon: 'fa-gavel', color: '#f87171', status: 'pending' },
        { id: 'report', name: 'Report Generator', icon: 'fa-file-alt', color: '#38bdf8', status: 'pending' },
    ],

    activityLog: [],

    /**
     * Map WebSocket agent name to local ID.
     */
    mapAgentId(wsName) {
        const lower = wsName.toLowerCase();
        if (lower.includes('manager') || lower.includes('idea analyzer')) return 'manager';
        if (lower.includes('planner')) return 'planner';
        if (lower.includes('executor')) return 'executor';
        if (lower.includes('market')) return 'market';
        if (lower.includes('product')) return 'product';
        if (lower.includes('tech')) return 'tech';
        if (lower.includes('marketing')) return 'marketing';
        if (lower.includes('finance')) return 'finance';
        if (lower.includes('critic')) return 'critic';
        if (lower.includes('report')) return 'report';
        return null;
    },

    /**
     * Process a WebSocket progress update.
     */
    handleProgress(data) {
        const agentId = this.mapAgentId(data.agent || '');
        if (agentId) {
            const agent = this.agents.find(a => a.id === agentId);
            if (agent) agent.status = data.status;
        }

        this.activityLog.unshift({
            agent: data.agent,
            message: data.message,
            status: data.status,
            time: new Date().toLocaleTimeString(),
        });

        // Keep log manageable
        if (this.activityLog.length > 50) this.activityLog.pop();

        this.render();

        // Update progress bar
        const completed = this.agents.filter(a => a.status === 'completed').length;
        const progress = Math.round((completed / this.agents.length) * 100);
        const bar = document.getElementById('mainProgressFill');
        if (bar) bar.style.width = progress + '%';
        const pct = document.getElementById('mainProgressPct');
        if (pct) pct.textContent = progress + '%';
    },

    /**
     * Render the agent status grid and activity log.
     */
    render() {
        // Agent grid
        const grid = document.getElementById('agentGrid');
        if (grid) {
            grid.innerHTML = this.agents.map(a => `
                <div class="flex items-center gap-3 p-3 rounded-lg glass-card border border-surface-700/30 animate-fade-in ${
                    a.status === 'running' ? 'border-amber-500/30' :
                    a.status === 'completed' ? 'border-green-500/30' :
                    a.status === 'failed' ? 'border-red-500/30' : ''
                }">
                    <div class="w-8 h-8 rounded-lg flex items-center justify-center" style="background: ${a.color}20">
                        <i class="fas ${a.icon} text-sm" style="color: ${a.color}"></i>
                    </div>
                    <div class="flex-1 min-w-0">
                        <div class="text-xs font-medium truncate">${a.name}</div>
                        <div class="text-[10px] ${
                            a.status === 'running' ? 'text-amber-400' :
                            a.status === 'completed' ? 'text-green-400' :
                            a.status === 'failed' ? 'text-red-400' : 'text-surface-100/40'
                        }">${a.status === 'running' ? '⟳ Running...' : a.status === 'completed' ? '✓ Done' : a.status === 'failed' ? '✗ Failed' : '○ Waiting'}</div>
                    </div>
                    ${a.status === 'running' ? '<div class="loader-ring" style="width:16px;height:16px;border-width:2px"></div>' : ''}
                </div>
            `).join('');
        }

        // Activity feed
        const feed = document.getElementById('activityFeed');
        if (feed) {
            feed.innerHTML = this.activityLog.slice(0, 15).map(item => `
                <div class="activity-item animate-slide-in-left">
                    <div class="activity-dot ${item.status}"></div>
                    <div class="flex-1 min-w-0">
                        <div class="text-xs font-medium text-surface-100/80">${item.agent}</div>
                        <div class="text-[11px] text-surface-100/50 truncate">${item.message}</div>
                    </div>
                    <div class="text-[10px] text-surface-100/30 flex-shrink-0">${item.time}</div>
                </div>
            `).join('');
        }
    },

    /**
     * Reset all agents to pending.
     */
    reset() {
        this.agents.forEach(a => a.status = 'pending');
        this.activityLog = [];
        this.render();
    }
};
