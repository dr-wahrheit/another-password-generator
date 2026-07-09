let zxcvbnModule = null;

async function loadZxcvbn() {
    if (!zxcvbnModule) {
        try {
            const module = await import(/* webpackChunkName: "zxcvbn" */ 'zxcvbn');
            zxcvbnModule = module.default;
        } catch (error) {
            console.warn('Failed to load zxcvbn:', error);
            // Fallback: basic strength calculation
            return null;
        }
    }
    return zxcvbnModule;
}

// Fallback strength calculation when zxcvbn fails to load
function basicStrengthCalculation(password) {
    const length = password.length;
    let score = 0;
    
    if (length >= 8) score++;
    if (length >= 12) score++;
    if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
    if (/\d/.test(password)) score++;
    if (/[^a-zA-Z0-9]/.test(password)) score++;
    
    const crackTimes = ['instant', 'seconds', 'minutes', 'hours', 'centuries'];
    
    return {
        score: Math.min(score, 4),
        entropy: length * 4, // rough estimate
        feedback: { warning: score < 3 ? 'Consider a stronger password' : '' },
        crackTime: crackTimes[Math.min(score, 4)]
    };
}

export async function calculateStrength(password) {
    const zxcvbn = await loadZxcvbn();
    
    if (!zxcvbn) {
        return basicStrengthCalculation(password);
    }
    
    const result = zxcvbn(password);
    
    return {
        score: result.score,
        entropy: result.guesses_log10 * Math.log(10) / Math.log(2),
        feedback: result.feedback,
        crackTime: result.crack_times_display.offline_slow_hashing_1e4_per_second
    };
}
