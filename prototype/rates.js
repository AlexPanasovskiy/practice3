const RATES = {
    bw: { single: 5, double: 4 },
    color: { single: 15, double: 12 }
};

const DISCOUNT_RULES = [
    { minPages: 500, rate: 0.15, printTypes: ['bw'] },
    { minPages: 100, rate: 0.10, printTypes: ['bw'] }
];

module.exports = { RATES, DISCOUNT_RULES };