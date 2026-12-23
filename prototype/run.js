const { calculate } = require('./calc');

// Пример успеха: 50 стр. × 2 коп., ЧБ → 100 стр., скидка 10 %
console.log('=== Успех ===');
console.log(calculate(50, 2, 'bw', 'single'));
// { ok: true, data: { totalPages: 100, baseCost: 500, discountRate: 0.1, discount: 50, finalCost: 450 } }

// Пример отказа: 0 страниц
console.log('=== Отказ (0 страниц) ===');
console.log(calculate(0, 2, 'bw', 'single'));
// { ok: false, error: { field: 'pages', code: 'PAGES_NOT_POSITIVE_INT', ... } }

// Пример отказа: 101 копия
console.log('=== Отказ (101 копия) ===');
console.log(calculate(10, 101, 'bw', 'single'));
// { ok: false, error: { field: 'copies', code: 'COPIES_OUT_OF_RANGE', ... } }