const P = require('./pricing');

function calculate(pages, copies, printType, side) {
    const errPages = P.validatePages(pages);
    if (errPages) return { ok: false, error: errPages };

    const errCopies = P.validateCopies(copies);
    if (errCopies) return { ok: false, error: errCopies };

    const rateRes = P.selectRate(printType, side);
    if (rateRes.error) return { ok: false, error: rateRes.error };

    const totalPages = P.calcTotalPages(pages, copies);
    const discountRate = P.calcDiscountRate(totalPages, printType);
    const { baseCost, discount, finalCost } = P.calcCosts(totalPages, rateRes.rate, discountRate);

    return { ok: true, data: { totalPages, baseCost, discountRate, discount, finalCost } };
}

module.exports = { calculate };