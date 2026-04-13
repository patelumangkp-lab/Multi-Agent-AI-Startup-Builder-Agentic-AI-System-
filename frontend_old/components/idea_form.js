/**
 * AGI Startup Builder — Idea Form Component
 * Handles form submission on the landing page.
 */

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('startupForm');
    if (!form) return;

    const btn = document.getElementById('generateBtn');
    const loading = document.getElementById('loadingState');

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        const idea = document.getElementById('ideaInput').value.trim();
        const market = document.getElementById('marketInput').value;
        const budget = document.getElementById('budgetInput').value;

        if (!idea || !market || !budget) {
            alert('Please fill in all fields');
            return;
        }

        // Show loading state
        btn.classList.add('hidden');
        loading.classList.remove('hidden');

        try {
            const result = await App.generateStartup(idea, market, budget);
            // Redirect to dashboard with startup ID
            window.location.href = `dashboard.html?id=${result.startup_id}`;
        } catch (err) {
            console.error('Generation failed:', err);
            alert('Failed to start generation. Make sure the backend is running on port 8000.');
            btn.classList.remove('hidden');
            loading.classList.add('hidden');
        }
    });
});
