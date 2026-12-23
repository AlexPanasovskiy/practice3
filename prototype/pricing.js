const { RATES, DISCOUNT_RULES } = require('./rates');

const ERR = {
    PAGES: { field: 'pages', code: 'PAGES_NOT_POSITIVE_INT', message: 'Число страниц должно быть целым и больше 0.' },
    COPIES: { field: 'copies', code: 'COPIES_OUT_OF_RANGE', message: 'Число копий должно быть целым от 1 до 100.' },
    TYPE: { field: 'printType', code: 'UNKNOWN_PRINT_TYPE', message: 'Неизвестный тип печати.' },
    SIDE: { field: 'side', code: 'UNKNOWN_SIDE', message: 'Неизвестная сторона печати.' }
};

function validatePages(v) { return Number.isInteger(v) && v > 0 ? null : ERR.PAGES; }
function validateCopies(v) { return Number.isInteger(v) && v >= 1 && v <= 100 ? null : ERR.COPIES; }
function calcTotalPages(pages, copies) { return pages * copies; }

function selectRate(printType, side) {
    const row = RATES[printType];
    if (!row) return { error: ERR.TYPE };
    if (!(side in row)) return { error: ERR.SIDE };
    return { rate: row[side] };
}

function calcDiscountRate(totalPages, printType) {
    const rule = DISCOUNT_RULES.find(r => r.printTypes.includes(printType) && totalPages >= r.minPages);
    return rule ? rule.rate : 0;
}

function calcCosts(totalPages, rate, discountRate) {
    const baseCost = +(totalPages * rate).toFixed(2);
    const discount = +(baseCost * discountRate).toFixed(2);
    const finalCost = +(baseCost - discount).toFixed(2);
    return { baseCost, discount, finalCost };
}

module.exports = { ERR, validatePages, validateCopies, calcTotalPages, selectRate, calcDiscountRate, calcCosts };