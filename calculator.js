/**
 * Core calculation logic extracted from future_value_calculator_2.html
 * for testability and reuse.
 */

function calculateFutureValue({ current, rate, years, contribution, contributionGrowth, inflation, isMonthly }) {
    current = current || 0;
    contribution = contribution || 0;
    contributionGrowth = contributionGrowth || 0;
    inflation = inflation || 0;

    if (isNaN(rate) || isNaN(years)) {
        return { error: 'Please fill in rate and years' };
    }

    const r = rate / 100;
    const i = inflation / 100;
    const g = contributionGrowth / 100;

    // FV of initial amount: PV × (1 + r)^n
    const fvInitial = current * Math.pow(1 + r, years);

    // Calculate contributions with growth
    let fvContributions = 0;
    let totalContributed = 0;

    if (contribution > 0) {
        if (isMonthly) {
            // Monthly contributions with annual growth and monthly compounding
            const monthlyRate = Math.pow(1 + r, 1/12) - 1;

            for (let year = 0; year < years; year++) {
                const yearlyContribution = contribution * Math.pow(1 + g, year);
                totalContributed += yearlyContribution * 12;

                // FV of this year's monthly contributions
                const monthsRemaining = (years - year) * 12;
                const fvThisYear = yearlyContribution * ((Math.pow(1 + monthlyRate, monthsRemaining) - 1) / monthlyRate);
                fvContributions += fvThisYear;
            }
        } else {
            // Annual contributions with growth
            if (g === 0) {
                // No growth in contributions
                if (r !== 0) {
                    fvContributions = contribution * ((Math.pow(1 + r, years) - 1) / r);
                } else {
                    fvContributions = contribution * years;
                }
                totalContributed = contribution * years;
            } else {
                // Growing contributions (growing annuity)
                for (let year = 0; year < years; year++) {
                    const yearlyContribution = contribution * Math.pow(1 + g, year);
                    totalContributed += yearlyContribution;
                    const yearsRemaining = years - year;
                    fvContributions += yearlyContribution * Math.pow(1 + r, yearsRemaining);
                }
            }
        }
    }

    const futureValue = fvInitial + fvContributions;
    const realValue = futureValue / Math.pow(1 + i, years);

    let realReturn = null;
    if (inflation > 0) {
        realReturn = ((1 + r) / (1 + i) - 1) * 100;
    }

    return {
        futureValue,
        fvInitial,
        fvContributions,
        totalContributed,
        realValue,
        realReturn,
        totalGrowth: futureValue - current - totalContributed,
    };
}

function formatCurrentValue(value) {
    // Remove all non-numeric characters except decimal point
    let cleaned = value.replace(/[^\d.]/g, '');

    // Only allow one decimal point
    const parts = cleaned.split('.');
    if (parts.length > 2) {
        cleaned = parts[0] + '.' + parts.slice(1).join('');
    }

    // Format with commas
    if (cleaned !== '') {
        const [whole, decimal] = cleaned.split('.');
        const formatted = parseInt(whole || 0).toLocaleString('en-US');
        return decimal !== undefined ? formatted + '.' + decimal : formatted;
    }
    return cleaned;
}

module.exports = { calculateFutureValue, formatCurrentValue };
