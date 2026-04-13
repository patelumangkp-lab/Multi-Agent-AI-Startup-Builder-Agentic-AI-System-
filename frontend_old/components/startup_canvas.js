/**
 * AGI Startup Builder — Startup Canvas Component
 * Displays business model canvas-style overview.
 */

const StartupCanvas = {
    /**
     * Render the startup canvas from report data.
     */
    render(containerId, report) {
        const el = document.getElementById(containerId);
        if (!el) return;

        const brief = report.brief || {};
        const critique = report.critique || {};

        el.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                <!-- Value Proposition -->
                <div class="glass-card rounded-xl p-5 border border-surface-700/30 md:col-span-2">
                    <div class="flex items-center gap-2 mb-3">
                        <div class="w-8 h-8 rounded-lg bg-primary-500/20 flex items-center justify-center">
                            <i class="fas fa-gem text-primary-400 text-sm"></i>
                        </div>
                        <h3 class="text-sm font-bold">Value Proposition</h3>
                    </div>
                    <p class="text-sm text-surface-100/60 leading-relaxed">${brief.idea_summary || report.idea || 'N/A'}</p>
                </div>

                <!-- Score -->
                <div class="glass-card rounded-xl p-5 border border-surface-700/30 flex flex-col items-center justify-center">
                    <div class="score-ring mb-2">
                        <svg viewBox="0 0 160 160">
                            <circle class="ring-bg" cx="80" cy="80" r="70"></circle>
                            <circle class="ring-fill" cx="80" cy="80" r="70"
                                style="stroke: ${this.getScoreColor(report.score || 0)}; stroke-dashoffset: ${440 - (440 * (report.score || 0) / 100)}"></circle>
                        </svg>
                        <div class="score-text">
                            <div class="score-number" style="color: ${this.getScoreColor(report.score || 0)}">${Math.round(report.score || 0)}</div>
                            <div class="score-label">Viability</div>
                        </div>
                    </div>
                </div>

                <!-- Target Segments -->
                <div class="glass-card rounded-xl p-5 border border-surface-700/30">
                    <div class="flex items-center gap-2 mb-3">
                        <div class="w-8 h-8 rounded-lg bg-glow-pink/20 flex items-center justify-center">
                            <i class="fas fa-users text-glow-pink text-sm"></i>
                        </div>
                        <h3 class="text-sm font-bold">Target Segments</h3>
                    </div>
                    <div class="space-y-1">
                        ${(brief.target_segments || [report.market]).map(s => 
                            `<span class="inline-block text-xs px-2 py-1 rounded-md bg-glow-pink/10 text-glow-pink mr-1 mb-1">${s}</span>`
                        ).join('')}
                    </div>
                </div>

                <!-- Strengths -->
                <div class="glass-card rounded-xl p-5 border border-surface-700/30">
                    <div class="flex items-center gap-2 mb-3">
                        <div class="w-8 h-8 rounded-lg bg-accent-500/20 flex items-center justify-center">
                            <i class="fas fa-check-circle text-accent-400 text-sm"></i>
                        </div>
                        <h3 class="text-sm font-bold">Strengths</h3>
                    </div>
                    <ul class="space-y-1">
                        ${(critique.strengths || ['Clear value proposition']).map(s =>
                            `<li class="text-xs text-surface-100/60 flex items-start gap-1"><i class="fas fa-plus text-accent-400 text-[8px] mt-1"></i>${s}</li>`
                        ).join('')}
                    </ul>
                </div>

                <!-- Weaknesses -->
                <div class="glass-card rounded-xl p-5 border border-surface-700/30">
                    <div class="flex items-center gap-2 mb-3">
                        <div class="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center">
                            <i class="fas fa-exclamation-triangle text-red-400 text-sm"></i>
                        </div>
                        <h3 class="text-sm font-bold">Risks</h3>
                    </div>
                    <ul class="space-y-1">
                        ${(critique.weaknesses || ['Market competition']).map(w =>
                            `<li class="text-xs text-surface-100/60 flex items-start gap-1"><i class="fas fa-minus text-red-400 text-[8px] mt-1"></i>${w}</li>`
                        ).join('')}
                    </ul>
                </div>
            </div>
        `;
    },

    getScoreColor(score) {
        if (score >= 80) return '#34d399';
        if (score >= 60) return '#fbbf24';
        if (score >= 40) return '#fb923c';
        return '#f87171';
    }
};
