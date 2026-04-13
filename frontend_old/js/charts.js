/**
 * AGI Startup Builder — Charts Module
 * Uses Chart.js for interactive data visualizations.
 */

const Charts = {
    instances: {},

    /**
     * Common dark theme options.
     */
    baseOptions() {
        return {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: 'rgba(241,245,249,0.6)', font: { family: 'Inter', size: 11 } }
                }
            },
            scales: {
                x: {
                    ticks: { color: 'rgba(241,245,249,0.4)', font: { family: 'Inter', size: 10 } },
                    grid: { color: 'rgba(100,116,139,0.1)' }
                },
                y: {
                    ticks: { color: 'rgba(241,245,249,0.4)', font: { family: 'Inter', size: 10 } },
                    grid: { color: 'rgba(100,116,139,0.1)' }
                }
            }
        };
    },

    /**
     * Destroy existing chart instance by key.
     */
    destroy(key) {
        if (this.instances[key]) {
            this.instances[key].destroy();
            delete this.instances[key];
        }
    },

    /**
     * Render revenue projection chart (line).
     */
    renderRevenue(canvasId, data) {
        this.destroy('revenue');
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        this.instances['revenue'] = new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Revenue ($)',
                    data: data.values,
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99,102,241,0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    pointBackgroundColor: '#6366f1',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 1,
                    pointRadius: 4,
                }]
            },
            options: {
                ...this.baseOptions(),
                plugins: {
                    ...this.baseOptions().plugins,
                    title: { display: true, text: 'Revenue Projection', color: '#e2e8f0', font: { family: 'Inter', size: 14, weight: 600 } }
                }
            }
        });
    },

    /**
     * Render customer growth chart (bar).
     */
    renderCustomerGrowth(canvasId, data) {
        this.destroy('customers');
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        this.instances['customers'] = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: data.labels,
                datasets: [{
                    label: 'Customers',
                    data: data.values,
                    backgroundColor: [
                        'rgba(99,102,241,0.7)', 'rgba(129,140,248,0.7)',
                        'rgba(52,211,153,0.7)', 'rgba(251,191,36,0.7)', 'rgba(244,114,182,0.7)'
                    ],
                    borderRadius: 6,
                    borderSkipped: false,
                }]
            },
            options: {
                ...this.baseOptions(),
                plugins: {
                    ...this.baseOptions().plugins,
                    title: { display: true, text: 'Customer Growth', color: '#e2e8f0', font: { family: 'Inter', size: 14, weight: 600 } }
                }
            }
        });
    },

    /**
     * Render budget allocation (doughnut).
     */
    renderBudget(canvasId, data) {
        this.destroy('budget');
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        this.instances['budget'] = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: data.labels,
                datasets: [{
                    data: data.values,
                    backgroundColor: ['#6366f1', '#34d399', '#fbbf24', '#f472b6', '#60a5fa'],
                    borderColor: '#0f172a',
                    borderWidth: 3,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: '65%',
                plugins: {
                    legend: { position: 'bottom', labels: { color: 'rgba(241,245,249,0.6)', padding: 16, font: { family: 'Inter', size: 11 } } },
                    title: { display: true, text: 'Budget Allocation', color: '#e2e8f0', font: { family: 'Inter', size: 14, weight: 600 } }
                }
            }
        });
    },

    /**
     * Render radar chart for score breakdown.
     */
    renderRadar(canvasId, data) {
        this.destroy('radar');
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        const labels = data.labels.map(l => l.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase()));

        this.instances['radar'] = new Chart(ctx, {
            type: 'radar',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Score',
                    data: data.values,
                    backgroundColor: 'rgba(99,102,241,0.2)',
                    borderColor: '#6366f1',
                    borderWidth: 2,
                    pointBackgroundColor: '#6366f1',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 1,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 100,
                        ticks: { color: 'rgba(241,245,249,0.3)', backdropColor: 'transparent', font: { size: 9 } },
                        grid: { color: 'rgba(100,116,139,0.15)' },
                        pointLabels: { color: 'rgba(241,245,249,0.6)', font: { family: 'Inter', size: 10 } }
                    }
                },
                plugins: {
                    legend: { display: false },
                    title: { display: true, text: 'Viability Score Breakdown', color: '#e2e8f0', font: { family: 'Inter', size: 14, weight: 600 } }
                }
            }
        });
    },

    /**
     * Render market segments (pie).
     */
    renderSegments(canvasId, data) {
        this.destroy('segments');
        const ctx = document.getElementById(canvasId);
        if (!ctx) return;

        this.instances['segments'] = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: data.labels,
                datasets: [{
                    data: data.values,
                    backgroundColor: ['#6366f1', '#34d399', '#fbbf24'],
                    borderColor: '#0f172a',
                    borderWidth: 3,
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { position: 'bottom', labels: { color: 'rgba(241,245,249,0.6)', padding: 16, font: { family: 'Inter', size: 11 } } },
                    title: { display: true, text: 'Market Segments', color: '#e2e8f0', font: { family: 'Inter', size: 14, weight: 600 } }
                }
            }
        });
    },

    /**
     * Render all charts from analytics data.
     */
    renderAll(analytics) {
        if (analytics.revenue_projection) this.renderRevenue('revenueChart', analytics.revenue_projection);
        if (analytics.customer_growth) this.renderCustomerGrowth('customerChart', analytics.customer_growth);
        if (analytics.budget_allocation) this.renderBudget('budgetChart', analytics.budget_allocation);
        if (analytics.radar_data) this.renderRadar('radarChart', analytics.radar_data);
        if (analytics.market_segments) this.renderSegments('segmentsChart', analytics.market_segments);
    }
};
