/**
 * AGI Startup Builder — Analytics Dashboard Component
 * Renders the charts section from analytics data.
 */

const AnalyticsDashboard = {
    /**
     * Render the analytics charts grid.
     */
    render(containerId, analytics) {
        const el = document.getElementById(containerId);
        if (!el) return;

        el.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- Revenue Chart -->
                <div class="glass-card rounded-xl p-5 border border-surface-700/30">
                    <div class="h-64">
                        <canvas id="revenueChart"></canvas>
                    </div>
                </div>

                <!-- Customer Growth -->
                <div class="glass-card rounded-xl p-5 border border-surface-700/30">
                    <div class="h-64">
                        <canvas id="customerChart"></canvas>
                    </div>
                </div>

                <!-- Radar Score -->
                <div class="glass-card rounded-xl p-5 border border-surface-700/30">
                    <div class="h-64">
                        <canvas id="radarChart"></canvas>
                    </div>
                </div>

                <!-- Budget Allocation -->
                <div class="glass-card rounded-xl p-5 border border-surface-700/30">
                    <div class="h-64">
                        <canvas id="budgetChart"></canvas>
                    </div>
                </div>

                <!-- Market Segments -->
                <div class="glass-card rounded-xl p-5 border border-surface-700/30 md:col-span-2">
                    <div class="h-64">
                        <canvas id="segmentsChart"></canvas>
                    </div>
                </div>
            </div>
        `;

        // Render charts after DOM updates
        requestAnimationFrame(() => {
            Charts.renderAll(analytics);
        });
    }
};
