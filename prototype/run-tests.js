const { calculate } = require('./calc');

const cases = [
  { id:'TC-01', inp:[10,3,'bw','single'], exp:{ totalPages:30, baseCost:150, discountRate:0, discount:0, finalCost:150 } },
  { id:'TC-02', inp:[10,3,'bw','double'], exp:{ totalPages:30, baseCost:120, discountRate:0, discount:0, finalCost:120 } },
  { id:'TC-03', inp:[10,3,'color','single'], exp:{ totalPages:30, baseCost:450, discountRate:0, discount:0, finalCost:450 } },
  { id:'TC-04', inp:[50,2,'bw','single'], exp:{ totalPages:100, baseCost:500, discountRate:0.10, discount:50, finalCost:450 } },
  { id:'TC-05', inp:[0,2,'bw','single'], expErr:{ field:'pages', code:'PAGES_NOT_POSITIVE_INT' } },
  { id:'TC-06', inp:[-5,2,'bw','single'], expErr:{ field:'pages', code:'PAGES_NOT_POSITIVE_INT' } },
  { id:'TC-07', inp:['abc',2,'bw','single'], expErr:{ field:'pages', code:'PAGES_NOT_POSITIVE_INT' } },
  { id:'TC-08', inp:[10,0,'bw','single'], expErr:{ field:'copies', code:'COPIES_OUT_OF_RANGE' } },
  { id:'TC-09', inp:[10,101,'bw','single'], expErr:{ field:'copies', code:'COPIES_OUT_OF_RANGE' } },
  { id:'TC-10', inp:[1,1,'bw','single'], exp:{ totalPages:1, baseCost:5, discountRate:0, discount:0, finalCost:5 } },
  { id:'TC-11', inp:[10,1,'bw','single'], exp:{ totalPages:10, baseCost:50, discountRate:0, discount:0, finalCost:50 } },
  { id:'TC-12', inp:[1,100,'bw','single'], exp:{ totalPages:100, baseCost:500, discountRate:0.10, discount:50, finalCost:450 } },
  { id:'TC-13', inp:[99,1,'bw','single'], exp:{ totalPages:99, baseCost:495, discountRate:0, discount:0, finalCost:495 } },
  { id:'TC-14a', inp:[499,1,'bw','single'], exp:{ totalPages:499, baseCost:2495, discountRate:0.10, discount:249.5, finalCost:2245.5 } },
  { id:'TC-14b', inp:[500,1,'bw','single'], exp:{ totalPages:500, baseCost:2500, discountRate:0.15, discount:375, finalCost:2125 } },
];

let passed = 0, failed = 0;
for (const c of cases) {
  const res = calculate(...c.inp);
  const ok = c.expErr
    ? (res.ok === false && res.error.field === c.expErr.field && res.error.code === c.expErr.code)
    : (res.ok === true && JSON.stringify(res.data) === JSON.stringify(c.exp));
  console.log(c.id, ok ? 'PASS' : 'FAIL', res);
  ok ? passed++ : failed++;
}
console.log(`Итого: ${passed} passed, ${failed} failed`);