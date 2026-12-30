import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const data = require('./crq-data.js');
const crq = require('./crq-engine.js');

const BASE_BIZ_ANSWERS = {
  industry: 'healthcare',
  revenue: '50Mto100M',
  employees: '51to250',
  records: 'r10kTo100k',
  sensitiveData: ['health', 'ssn'],
  rdp: 'no',
  controls: [],
  downtime: 'no'
};

const BASE_HOME_ANSWERS = {
  adults: 2,
  income: 'r100kTo200k',
  age60Plus: true,
  investmentsOnline: true,
  mfa: 'no'
};

test('Determinism: same answers produce identical results (business & home)', () => {
  const b1 = crq.business(data, BASE_BIZ_ANSWERS, { iterations: 20000 });
  const b2 = crq.business(data, BASE_BIZ_ANSWERS, { iterations: 20000 });
  assert.deepStrictEqual(b1, b2);

  const h1 = crq.home(data, BASE_HOME_ANSWERS, { iterations: 20000 });
  const h2 = crq.home(data, BASE_HOME_ANSWERS, { iterations: 20000 });
  assert.deepStrictEqual(h1, h2);
});

test('Monotonicity: more revenue never lowers bad-year, severe-year, or expected annual loss', () => {
  const bands = ['under25M', '25Mto50M', '50Mto100M', '100Mto300M', '300Mto2B', 'over2B'];
  const results = bands.map((revenue) =>
    crq.business(data, { ...BASE_BIZ_ANSWERS, revenue, rdp: 'yes' }, { iterations: 30000, _skipWhatIf: true })
  );

  for (let i = 1; i < results.length; i++) {
    const prev = results[i - 1];
    const curr = results[i];
    assert.ok(
      curr.badYear >= prev.badYear,
      `Expected badYear for ${bands[i]} (${curr.badYear}) >= ${bands[i - 1]} (${prev.badYear})`
    );
    assert.ok(
      curr.severeYear >= prev.severeYear,
      `Expected severeYear for ${bands[i]} (${curr.severeYear}) >= ${bands[i - 1]} (${prev.severeYear})`
    );
    assert.ok(
      curr.expectedAnnualLoss >= prev.expectedAnnualLoss,
      `Expected ALE for ${bands[i]} (${curr.expectedAnnualLoss}) >= ${bands[i - 1]} (${prev.expectedAnnualLoss})`
    );
  }
});

test('Controls: adding any control with a published effect never raises expected annual loss', () => {
  const exposed = crq.business(data, { ...BASE_BIZ_ANSWERS, rdp: 'yes', controls: [] }, { iterations: 30000, _skipWhatIf: true });
  const rdpClosed = crq.business(data, { ...BASE_BIZ_ANSWERS, rdp: 'no', controls: [] }, { iterations: 30000, _skipWhatIf: true });
  assert.ok(rdpClosed.expectedAnnualLoss <= exposed.expectedAnnualLoss, 'Closing RDP must not raise expected loss');

  const controls = ['mfa', 'ir_plan', 'training'];
  for (const ctrl of controls) {
    const withCtrl = crq.business(
      data,
      { ...BASE_BIZ_ANSWERS, rdp: 'no', controls: [ctrl] },
      { iterations: 30000, _skipWhatIf: true }
    );
    assert.ok(
      withCtrl.expectedAnnualLoss <= rdpClosed.expectedAnnualLoss,
      `Adding business control "${ctrl}" raised expected loss (${withCtrl.expectedAnnualLoss} > ${rdpClosed.expectedAnnualLoss})`
    );
  }

  // Home MFA
  const homeNoMfa = crq.home(data, { ...BASE_HOME_ANSWERS, mfa: 'no' }, { iterations: 30000, _skipWhatIf: true });
  const homeWithMfa = crq.home(data, { ...BASE_HOME_ANSWERS, mfa: 'yes' }, { iterations: 30000, _skipWhatIf: true });
  assert.ok(
    homeWithMfa.expectedAnnualLoss <= homeNoMfa.expectedAnnualLoss,
    `Adding home MFA raised expected loss (${homeWithMfa.expectedAnnualLoss} > ${homeNoMfa.expectedAnnualLoss})`
  );
});

test('Data provenance: every figure in crq-data.js has a valid source URL and metadata', () => {
  let figureCount = 0;

  function walk(node, path) {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) {
      node.forEach((item, idx) => walk(item, `${path}[${idx}]`));
      return;
    }
    if (Object.prototype.hasOwnProperty.call(node, 'value') && typeof node.value === 'number') {
      figureCount++;
      assert.ok(
        typeof node.url === 'string' && node.url.startsWith('https://'),
        `Figure at ${path} is missing a valid https:// source URL`
      );
      assert.ok(
        typeof node.src === 'string' && node.src.length > 0,
        `Figure at ${path} is missing src`
      );
      assert.ok(
        typeof node.edition === 'string' && node.edition.length > 0,
        `Figure at ${path} is missing edition`
      );
      assert.ok(
        typeof node.table === 'string' && node.table.length > 0,
        `Figure at ${path} is missing table`
      );
      if (node.assumption) {
        assert.ok(
          typeof node.reasoning === 'string' && node.reasoning.length > 10,
          `Assumption at ${path} must include one sentence of reasoning`
        );
      }
      return;
    }
    for (const key of Object.keys(node)) {
      walk(node[key], path ? `${path}.${key}` : key);
    }
  }

  walk(data, '');
  assert.ok(figureCount >= 40, `Expected at least 40 cited numeric figures, found ${figureCount}`);
});

test('Percentiles: in strict order (median < 1 in 10 < 1 in 100)', () => {
  // Per-incident percentiles (always strictly ordered for both business and home)
  const biz = crq.business(data, { ...BASE_BIZ_ANSWERS, rdp: 'yes' }, { iterations: 50000, _skipWhatIf: true });
  assert.ok(
    biz.typicalIncident < biz.badIncident && biz.badIncident < biz.severeIncident,
    `Business incident percentiles out of order: ${biz.typicalIncident} / ${biz.badIncident} / ${biz.severeIncident}`
  );
  // Yearly percentiles (high-frequency profile: medianYear <= badYear < severeYear)
  assert.ok(
    biz.medianYear <= biz.badYear && biz.badYear < biz.severeYear,
    `Business yearly percentiles out of order: ${biz.medianYear} / ${biz.badYear} / ${biz.severeYear}`
  );

  // Home profile (2 adults, income $100k-$200k => >15% annual incident chance, so badYear > 0)
  const home = crq.home(data, BASE_HOME_ANSWERS, { iterations: 50000, _skipWhatIf: true });
  assert.ok(
    home.typicalIncident < home.badIncident && home.badIncident < home.severeIncident,
    `Home incident percentiles out of order: ${home.typicalIncident} / ${home.badIncident} / ${home.severeIncident}`
  );
  assert.ok(
    home.medianYear < home.badYear && home.badYear < home.severeYear,
    `Home yearly percentiles out of order: ${home.medianYear} / ${home.badYear} / ${home.severeYear}`
  );
});

test('Performance: 50,000 simulated years completes in under 1 second', () => {
  const t0 = performance.now();
  const biz = crq.business(data, BASE_BIZ_ANSWERS, { iterations: 50000 });
  const elapsedBiz = performance.now() - t0;

  assert.equal(biz.iterations, 50000);
  assert.ok(
    elapsedBiz < 1000,
    `Business 50,000-year simulation (including what-if) took ${elapsedBiz.toFixed(1)}ms, expected < 1000ms`
  );

  const t1 = performance.now();
  const home = crq.home(data, BASE_HOME_ANSWERS, { iterations: 50000 });
  const elapsedHome = performance.now() - t1;

  assert.equal(home.iterations, 50000);
  assert.ok(
    elapsedHome < 1000,
    `Home 50,000-year simulation (including what-if) took ${elapsedHome.toFixed(1)}ms, expected < 1000ms`
  );
});
