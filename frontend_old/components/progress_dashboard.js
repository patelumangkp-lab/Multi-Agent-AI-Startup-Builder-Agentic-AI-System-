/**
 * AGI Startup Builder — Progress Dashboard Component
 * Renders the agent progress visualization.
 */

const ProgressDashboard = {
    /**
     * Initialize the progress dashboard on the page.
     */
    init(containerId) {
        const el = document.getElementById(containerId);
        if (!el) return;

        el.innerHTML = `
            <!-- Progress Header -->
            <div class="flex items-center justify-between mb-6">
                <div>
                    <h2 class="text-xl font-bold">Agent Progress</h2>
                    <p class="text-sm text-surface-100/50 mt-1">Real-time AI agent activity</p>
                </div>
                <div class="flex items-center gap-3">
                    <span id="mainProgressPct" class="text-2xl font-bold text-primary-400">0%</span>
                    <div class="w-32 progress-bar">
                        <div id="mainProgressFill" class="progress-fill" style="width: 0%"></div>
                    </div>
                </div>
            </div>

            <!-- Agent Grid -->
            <div id="agentGrid" class="grid grid-cols-2 md:grid-cols-5 gap-3 mb-6">
                <!-- Populated by AgentTracker.render() -->
            </div>

            <!-- Activity Feed -->
            <div class="glass-card rounded-xl border border-surface-700/30 p-4">
                <h3 class="text-sm font-semibold text-surface-100/70 mb-3">
                    <i class="fas fa-stream mr-2 text-primary-400"></i>Live Activity Feed
                </h3>
                <div id="activityFeed" class="space-y-1 max-h-64 overflow-y-auto">
                    <div class="text-center text-surface-100/30 text-sm py-8">
                        <i class="fas fa-satellite-dish text-2xl mb-2 block animate-pulse"></i>
                        Waiting for agent activity...
                    </div>
                </div>
            </div>
        `;

        // Initial render
        AgentTracker.render();
    }
};
