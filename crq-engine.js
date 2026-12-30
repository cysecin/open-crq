/* ==========================================================================
 * CysecIn Cyber Risk Quantification (CRQ) — Open FAIR Monte Carlo Engine
 * Pure ES2018 JavaScript (no DOM, no external libraries, deterministic).
 * Browser: window.CYSECIN_CRQ | Node: module.exports
 *
 * Standards implemented:
 * - Open FAIR Risk Taxonomy (O-RT) & Risk Analysis (O-RA)
 * - NIST IR 8286A Rev. 1 (reporting risk as ranges and exceedance curves)
 * - NIST SP 800-30 Rev. 1 (explicit sources, assumptions, and uncertainty)
 * ========================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.CYSECIN_CRQ = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DEFAULT_ITERATIONS = 50000;
  var DEFAULT_SEED = 0x43595345; // 'CYSE'

  /* ------------------------------------------------------------------------
   * Deterministic PRNG (Mulberry32) & Statistical Helpers
   * ---------------------------------------------------------------------- */
  function createRng(seed) {
    var a = seed >>> 0;
    return function next() {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /**
   * Beasley-Springer-Moro rational approximation for the inverse standard
   * normal CDF Phi^-1(p), accurate to ~1e-9 for 0 < p < 1.
   */
  function normInv(p) {
    if (p <= 0) return -8.0;
    if (p >= 1) return 8.0;
    var a = [
      -3.969683028665376e+01, 2.209460984245205e+02,
      -2.759285104469687e+02, 1.383577518672690e+02,
      -3.066479806614716e+01, 2.506628277459239e+00
    ];
    var b = [
      -5.447609879822406e+01, 1.615858368580409e+02,
      -1.556989798598866e+02, 6.680131188771972e+01,
      -1.328068155288572e+01
    ];
    var c = [
      -7.784894002430293e-03, -3.223964580411365e-01,
      -2.400758277161838e+00, -2.549732539343734e+00,
      4.374664141464968e+00, 2.938163982698783e+00
    ];
    var d = [
      7.784695709041462e-03, 3.224671290700398e-01,
      2.445134137142996e+00, 3.754408661907416e+00
    ];
    var pLow = 0.02425;
    var pHigh = 1 - pLow;
    var q, r;
    if (p < pLow) {
      q = Math.sqrt(-2 * Math.log(p));
      return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    if (p <= pHigh) {
      q = p - 0.5;
      r = q * q;
      return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
        (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
    }
    q = Math.sqrt(-2 * Math.log(1 - p));
    return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  }

  /**
   * Fit Lognormal(mu, sigma) from published mean and median.
   */
  function fitLognormalFromMeanMedian(mean, median) {
    var safeMean = Math.max(mean, 1);
    var safeMed = Math.max(Math.min(median, safeMean * 0.99), 1);
    var mu = Math.log(safeMed);
    var sigma = Math.sqrt(Math.max(2 * Math.log(safeMean / safeMed), 0.01));
    return { mu: mu, sigma: sigma };
  }

  /**
   * Fit Lognormal(mu, sigma) from published mean and largest of n claims.
   * Uses expected order statistic z_n = Phi^-1(1 - 1/(n+1)).
   * Solves 0.5 * sigma^2 - z_n * sigma + ln(max / mean) = 0.
   */
  function fitLognormalFromMeanMax(mean, maxVal, n) {
    var safeMean = Math.max(mean, 1);
    var safeMax = Math.max(maxVal, safeMean * 1.1);
    var zn = normInv(1 - 1 / (Math.max(n, 2) + 1));
    var ratioLog = Math.log(safeMax / safeMean);
    var disc = zn * zn - 2 * ratioLog;
    var sigma;
    if (disc >= 0) {
      sigma = zn - Math.sqrt(disc);
    } else {
      sigma = zn * 0.85;
    }
    sigma = Math.max(0.25, Math.min(sigma, 2.35));
    var mu = Math.log(safeMean) - 0.5 * sigma * sigma;
    return { mu: mu, sigma: sigma };
  }

  /**
   * Fit Lognormal(mu, sigma) with a target mean and an explicit sigma.
   */
  function fitLognormalFromMeanSigma(mean, sigma) {
    var safeMean = Math.max(mean, 1);
    var s = Math.max(0.25, Math.min(sigma, 2.35));
    return { mu: Math.log(safeMean) - 0.5 * s * s, sigma: s };
  }

  function quantileSorted(sortedArr, q) {
    var len = sortedArr.length;
    if (len === 0) return 0;
    var idx = Math.floor(q * (len - 1));
    if (idx < 0) idx = 0;
    if (idx >= len) idx = len - 1;
    return sortedArr[idx];
  }

  /**
   * Build exceedance curve points (chance that annual loss > X) on a
   * log-spaced money axis suitable for SVG plotting and text tables.
   */
  function buildExceedanceCurve(sortedTotals) {
    var n = sortedTotals.length;
    if (n === 0) return [];
    // Find first non-zero loss
    var lo = 0;
    var hi = n;
    while (lo < hi) {
      var mid = (lo + hi) >>> 1;
      if (sortedTotals[mid] > 0) hi = mid;
      else lo = mid + 1;
    }
    var firstNonZero = lo;
    if (firstNonZero >= n) {
      return [{ loss: 0, probability: 0 }];
    }

    var minLoss = Math.max(100, sortedTotals[firstNonZero]);
    var maxLoss = sortedTotals[Math.min(n - 1, Math.floor(0.999 * (n - 1)))];
    if (maxLoss <= minLoss) {
      maxLoss = minLoss * 10;
    }

    var logMin = Math.log10(minLoss);
    var logMax = Math.log10(maxLoss);
    var steps = 22;
    var points = [];
    var prevLoss = -1;

    for (var i = 0; i <= steps; i++) {
      var raw = Math.pow(10, logMin + (logMax - logMin) * (i / steps));
      // Round nicely to 2 significant digits
      var mag = Math.pow(10, Math.floor(Math.log10(raw)) - 1);
      var loss = Math.max(100, Math.round(raw / mag) * mag);
      if (loss === prevLoss) continue;
      prevLoss = loss;

      // Binary search for count of years strictly > loss
      var l = firstNonZero;
      var r = n;
      while (l < r) {
        var m = (l + r) >>> 1;
        if (sortedTotals[m] > loss) r = m;
        else l = m + 1;
      }
      var prob = (n - l) / n;
      points.push({ loss: loss, probability: prob });
    }
    return points;
  }

  /* ------------------------------------------------------------------------
   * Core Monte Carlo Simulator (Open FAIR: Frequency x Magnitude)
   * Uses independent deterministic RNG streams per scenario (Common Random
   * Numbers) so comparisons across controls and revenue bands are noise-free.
   * ---------------------------------------------------------------------- */
  function runMonteCarloMeanOnly(scenarios, iterations, seed) {
    var totalLoss = 0;
    var s, i, k, u, L, p, z, u1, u2, mag;
    for (s = 0; s < scenarios.length; s++) {
      var sc = scenarios[s];
      var lambda = sc.annualFrequency;
      if (lambda <= 0 || sc.mu === null) continue;
      var rng = createRng((seed + Math.imul(s + 1, 0x9E3779B9)) >>> 0);
      var mu = sc.mu;
      var sigma = sc.sigma;
      var cap = sc.maxCap || Infinity;
      var expNegLambda = Math.exp(-lambda);
      for (i = 0; i < iterations; i++) {
        u = rng();
        if (u < expNegLambda) continue;
        p = expNegLambda;
        L = expNegLambda;
        k = 0;
        while (u >= L && k < 20) {
          k++;
          p = (p * lambda) / k;
          L += p;
        }
        for (var e = 0; e < k; e++) {
          u1 = rng();
          if (u1 < 1e-12) u1 = 1e-12;
          u2 = rng();
          z = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(6.283185307179586 * u2);
          mag = Math.exp(mu + sigma * z);
          if (mag > cap) mag = cap;
          totalLoss += mag;
        }
      }
    }
    return Math.round(totalLoss / iterations);
  }

  function runMonteCarlo(scenarios, iterations, seed) {
    var yearTotals = new Float64Array(iterations);
    var scenarioSums = new Float64Array(scenarios.length);
    var incidentSamples = [];
    var s, i, k, u, p0, L, p, z, u1, u2, mag, totalLoss;

    for (s = 0; s < scenarios.length; s++) {
      var sc = scenarios[s];
      var lambda = sc.annualFrequency;
      if (lambda <= 0 || sc.mu === null) continue;

      var rng = createRng((seed + Math.imul(s + 1, 0x9E3779B9)) >>> 0);
      var mu = sc.mu;
      var sigma = sc.sigma;
      var cap = sc.maxCap || Infinity;
      var expNegLambda = Math.exp(-lambda);
      var scSum = 0;

      for (i = 0; i < iterations; i++) {
        // Fast-path Poisson draw: draw first uniform U(0,1)
        u = rng();
        if (u < expNegLambda) {
          // 0 events in this year for this scenario
          continue;
        }
        // At least 1 event: continue Knuth Poisson loop using exact CDF
        // P(K = 0) = exp(-lambda). Since u >= exp(-lambda), K >= 1.
        // We compute cumulative Poisson probabilities to stay 100% monotonic
        // in lambda for Common Random Numbers!
        p = expNegLambda;
        L = expNegLambda;
        k = 0;
        while (u >= L && k < 20) {
          k++;
          p = (p * lambda) / k;
          L += p;
        }

        // Draw k lognormal event magnitudes
        for (var e = 0; e < k; e++) {
          u1 = rng();
          if (u1 < 1e-12) u1 = 1e-12;
          u2 = rng();
          z = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(6.283185307179586 * u2);
          mag = Math.exp(mu + sigma * z);
          if (mag > cap) mag = cap;
          yearTotals[i] += mag;
          scSum += mag;
          // Store incident magnitudes (cap array at 100k samples for speed)
          if (incidentSamples.length < 100000) {
            incidentSamples.push(mag);
          }
        }
      }
      scenarioSums[s] = scSum;
    }

    // Aggregate yearly statistics
    totalLoss = 0;
    var yearsWithLoss = 0;
    for (i = 0; i < iterations; i++) {
      var val = yearTotals[i];
      if (val > 0) {
        yearsWithLoss++;
        totalLoss += val;
      }
    }

    yearTotals.sort();
    var incidentArr = Float64Array.from(incidentSamples);
    incidentArr.sort();

    var expectedAnnualLoss = totalLoss / iterations;
    var chanceOfIncident = yearsWithLoss / iterations;

    // Build scenario breakdown
    var byScenario = [];
    for (s = 0; s < scenarios.length; s++) {
      var scMeanAnnual = scenarioSums[s] / iterations;
      byScenario.push({
        id: scenarios[s].id,
        label: scenarios[s].label,
        expectedAnnualLoss: Math.round(scMeanAnnual),
        share: expectedAnnualLoss > 0 ? scMeanAnnual / expectedAnnualLoss : 0,
        annualFrequency: scenarios[s].annualFrequency,
        meanSeverity: Math.round(scenarios[s].meanSeverity),
        medianSeverity: Math.round(Math.exp(scenarios[s].mu)),
        formsOfLoss: scenarios[s].formsOfLoss || null
      });
    }
    byScenario.sort(function (a, b) {
      return b.expectedAnnualLoss - a.expectedAnnualLoss;
    });

    // Aggregate Open FAIR 6 forms of loss (only where source provides a split;
    // unsplit sources remain explicitly in "unsplit")
    var formTotals = {
      productivity: 0,
      response: 0,
      replacement: 0,
      fines_judgments: 0,
      competitive_advantage: 0,
      reputation: 0,
      unsplit: 0
    };

    for (s = 0; s < byScenario.length; s++) {
      var item = byScenario[s];
      if (item.formsOfLoss) {
        var keys = Object.keys(item.formsOfLoss);
        for (var j = 0; j < keys.length; j++) {
          var fk = keys[j];
          if (Object.prototype.hasOwnProperty.call(formTotals, fk)) {
            formTotals[fk] += item.expectedAnnualLoss * item.formsOfLoss[fk];
          }
        }
      } else {
        formTotals.unsplit += item.expectedAnnualLoss;
      }
    }

    var formLabels = {
      productivity: 'Productivity (downtime & lost operations)',
      response: 'Response (detection, escalation & notification)',
      replacement: 'Replacement (hardware & system rebuild)',
      fines_judgments: 'Fines, judgments & post-breach response',
      competitive_advantage: 'Competitive advantage',
      reputation: 'Reputation & customer churn',
      unsplit: 'Combined total (unsplit in primary source)'
    };

    var byFormOfLoss = [];
    var formKeys = [
      'productivity',
      'response',
      'fines_judgments',
      'reputation',
      'replacement',
      'competitive_advantage',
      'unsplit'
    ];
    for (var fi = 0; fi < formKeys.length; fi++) {
      var fKey = formKeys[fi];
      var fVal = formTotals[fKey];
      if (fVal > 0) {
        byFormOfLoss.push({
          id: fKey,
          label: formLabels[fKey],
          expectedAnnualLoss: Math.round(fVal),
          share: expectedAnnualLoss > 0 ? fVal / expectedAnnualLoss : 0,
          isUnsplit: fKey === 'unsplit'
        });
      }
    }

    var typicalIncident = Math.round(quantileSorted(incidentArr, 0.50));
    var badIncident = Math.round(quantileSorted(incidentArr, 0.90));
    var severeIncident = Math.round(quantileSorted(incidentArr, 0.99));

    var medianYear = Math.round(quantileSorted(yearTotals, 0.50));
    var badYear = Math.round(quantileSorted(yearTotals, 0.90));
    var severeYear = Math.round(quantileSorted(yearTotals, 0.99));

    return {
      iterations: iterations,
      seed: seed,
      expectedAnnualLoss: Math.round(expectedAnnualLoss),
      chanceOfIncident: chanceOfIncident,
      typicalIncident: typicalIncident,
      badIncident: badIncident,
      severeIncident: severeIncident,
      medianYear: medianYear,
      badYear: badYear,
      severeYear: severeYear,
      exceedanceCurve: buildExceedanceCurve(yearTotals),
      byScenario: byScenario,
      byFormOfLoss: byFormOfLoss
    };
  }

  /* ------------------------------------------------------------------------
   * Citation Collector
   * ---------------------------------------------------------------------- */
  function createCitationTracker() {
    var seen = Object.create(null);
    var list = [];
    return {
      add: function (id, entry) {
        if (!entry || seen[id]) return;
        seen[id] = true;
        list.push({
          id: id,
          value: entry.value,
          src: entry.src,
          edition: entry.edition,
          table: entry.table,
          url: entry.url,
          scope: entry.scope || 'US',
          verify: Boolean(entry.verify),
          assumption: Boolean(entry.assumption),
          reasoning: entry.reasoning || null
        });
      },
      all: function () {
        return list;
      }
    };
  }

  /* ------------------------------------------------------------------------
   * BUSINESS MODEL
   * ---------------------------------------------------------------------- */
  function buildBusinessScenarios(data, answers, cite) {
    var rev = answers.revenue || 'under25M';
    var emp = answers.employees || '1to10';
    var industryId = answers.industry || 'professional';
    var records = answers.records || 'under1k';
    var sensitive = Array.isArray(answers.sensitiveData) ? answers.sensitiveData : [];
    var rdp = answers.rdp || 'no';
    var controls = Array.isArray(answers.controls) ? answers.controls : [];
    var downtime = answers.downtime || 'few_hours';

    // 1. Base annual claim frequency by revenue band (Coalition 2026)
    var baseFreqEntry;
    if (rev === 'under25M') {
      baseFreqEntry = data.coalition.claimFreqUnder25M;
      cite.add('coalition.claimFreqUnder25M', baseFreqEntry);
    } else if (rev === '25Mto50M') {
      baseFreqEntry = data.assumptions.freqBand25Mto50M;
      cite.add('coalition.claimFreqUnder25M', data.coalition.claimFreqUnder25M);
      cite.add('coalition.claimFreqOver100M', data.coalition.claimFreqOver100M);
      cite.add('assumptions.freqBand25Mto50M', baseFreqEntry);
    } else if (rev === '50Mto100M') {
      baseFreqEntry = data.assumptions.freqBand50Mto100M;
      cite.add('coalition.claimFreqUnder25M', data.coalition.claimFreqUnder25M);
      cite.add('coalition.claimFreqOver100M', data.coalition.claimFreqOver100M);
      cite.add('assumptions.freqBand50Mto100M', baseFreqEntry);
    } else if (rev === '100Mto300M') {
      baseFreqEntry = data.coalition.claimFreqOver100M;
      cite.add('coalition.claimFreqOver100M', baseFreqEntry);
    } else if (rev === '300Mto2B') {
      baseFreqEntry = data.assumptions.freqBand300Mto2B;
      cite.add('coalition.claimFreqOver100M', data.coalition.claimFreqOver100M);
      cite.add('assumptions.freqBand300Mto2B', baseFreqEntry);
    } else {
      baseFreqEntry = data.assumptions.freqBandOver2B;
      cite.add('coalition.claimFreqOver100M', data.coalition.claimFreqOver100M);
      cite.add('assumptions.freqBandOver2B', baseFreqEntry);
    }
    var baseFreq = baseFreqEntry.value;

    // 2. Base severity & dispersion by revenue band (NetDiligence 2025 Table 3 + IBM US >$2B)
    var revMean, revSigma;
    if (rev === 'under25M' || rev === '25Mto50M') {
      cite.add('netdiligence.under50M.mean', data.netdiligence.byRevenue.under50M.mean);
      cite.add('netdiligence.under50M.max', data.netdiligence.byRevenue.under50M.max);
      var fitSmall = fitLognormalFromMeanMax(
        data.netdiligence.byRevenue.under50M.mean.value,
        data.netdiligence.byRevenue.under50M.max.value,
        data.netdiligence.byRevenue.under50M.n.value
      );
      revMean = data.netdiligence.byRevenue.under50M.mean.value;
      revSigma = fitSmall.sigma;
    } else if (rev === '50Mto100M' || rev === '100Mto300M') {
      cite.add('netdiligence.r50Mto300M.mean', data.netdiligence.byRevenue.r50Mto300M.mean);
      cite.add('netdiligence.r50Mto300M.max', data.netdiligence.byRevenue.r50Mto300M.max);
      var fitMid = fitLognormalFromMeanMax(
        data.netdiligence.byRevenue.r50Mto300M.mean.value,
        data.netdiligence.byRevenue.r50Mto300M.max.value,
        data.netdiligence.byRevenue.r50Mto300M.n.value
      );
      revMean = data.netdiligence.byRevenue.r50Mto300M.mean.value;
      revSigma = fitMid.sigma;
    } else if (rev === '300Mto2B') {
      cite.add('netdiligence.r300Mto2B.mean', data.netdiligence.byRevenue.r300Mto2B.mean);
      cite.add('netdiligence.r300Mto2B.max', data.netdiligence.byRevenue.r300Mto2B.max);
      var fitLarge = fitLognormalFromMeanMax(
        data.netdiligence.byRevenue.r300Mto2B.mean.value,
        data.netdiligence.byRevenue.r300Mto2B.max.value,
        data.netdiligence.byRevenue.r300Mto2B.n.value
      );
      revMean = data.netdiligence.byRevenue.r300Mto2B.mean.value;
      revSigma = fitLarge.sigma;
    } else {
      cite.add('ibm.usMean', data.ibm.usMean);
      cite.add('netdiligence.r300Mto2B.max', data.netdiligence.byRevenue.r300Mto2B.max);
      var fitEnt = fitLognormalFromMeanMax(
        data.netdiligence.byRevenue.r300Mto2B.mean.value,
        data.netdiligence.byRevenue.r300Mto2B.max.value,
        data.netdiligence.byRevenue.r300Mto2B.n.value
      );
      revMean = data.ibm.usMean.value;
      revSigma = fitEnt.sigma;
    }

    var smallBaseMean = data.netdiligence.byRevenue.under50M.mean.value;
    var revScale = revMean / smallBaseMean;

    // 3. Industry multiplier from IBM 2025 industry ratio (industry / globalMean)
    var industryObj = null;
    for (var idx = 0; idx < data.industries.length; idx++) {
      if (data.industries[idx].id === industryId) {
        industryObj = data.industries[idx];
        break;
      }
    }
    var industryMult = 1.0;
    if (industryObj && industryObj.ibmKey && data.ibm.byIndustry[industryObj.ibmKey]) {
      var indEntry = data.ibm.byIndustry[industryObj.ibmKey];
      cite.add('ibm.globalMean', data.ibm.globalMean);
      cite.add('ibm.byIndustry.' + industryObj.ibmKey, indEntry);
      industryMult = indEntry.value / data.ibm.globalMean.value;
    } else {
      cite.add('assumptions.unmappedIndustryRatio', data.assumptions.unmappedIndustryRatio);
      industryMult = data.assumptions.unmappedIndustryRatio.value;
    }

    // 4. Published control modifiers
    var rdpMult = 1.0;
    if (rdp === 'yes') {
      cite.add('coalition.rdpExposedMultiplier', data.coalition.rdpExposedMultiplier);
      rdpMult = data.coalition.rdpExposedMultiplier.value;
    }

    var hasMfa = controls.indexOf('mfa') !== -1;
    var hasIrPlan = controls.indexOf('ir_plan') !== -1;
    var hasTraining = controls.indexOf('training') !== -1;

    // MFA: reduces credential-abuse share (Verizon DBIR 22%) by Microsoft's 99.2%
    var mfaFreqMult = 1.0;
    if (hasMfa) {
      cite.add('verizon.credentialAbuseShare', data.verizon.credentialAbuseShare);
      cite.add('microsoft.mfaAccountCompromiseReduction', data.microsoft.mfaAccountCompromiseReduction);
      mfaFreqMult = 1 - (data.verizon.credentialAbuseShare.value * data.microsoft.mfaAccountCompromiseReduction.value);
    }

    // IR plan: IBM 2024 savings ($250,000 / $4,880,000 = 5.12% severity reduction)
    var irSevMult = 1.0;
    if (hasIrPlan) {
      cite.add('ibm.costMitigators.irPlanTestingSavings', data.ibm.costMitigators.irPlanTestingSavings);
      cite.add('ibm.costMitigators.globalMean2024Baseline', data.ibm.costMitigators.globalMean2024Baseline);
      irSevMult = 1 - (data.ibm.costMitigators.irPlanTestingSavings.value / data.ibm.costMitigators.globalMean2024Baseline.value);
    }

    // Employee training: IBM 2024 savings ($258,629 / $4,880,000 = 5.30% severity reduction)
    var trainSevMult = 1.0;
    if (hasTraining) {
      cite.add('ibm.costMitigators.employeeTrainingSavings', data.ibm.costMitigators.employeeTrainingSavings);
      cite.add('ibm.costMitigators.globalMean2024Baseline', data.ibm.costMitigators.globalMean2024Baseline);
      trainSevMult = 1 - (data.ibm.costMitigators.employeeTrainingSavings.value / data.ibm.costMitigators.globalMean2024Baseline.value);
    }

    // 5. Scenario frequency weights (Verizon DBIR 2025)
    var isLargeOrg = emp === 'over1000';
    var ransomWeightEntry = isLargeOrg ? data.verizon.ransomwareShareLarge : data.verizon.ransomwareShareSmb;
    cite.add(isLargeOrg ? 'verizon.ransomwareShareLarge' : 'verizon.ransomwareShareSmb', ransomWeightEntry);
    cite.add('verizon.socialEngineeringShare', data.verizon.socialEngineeringShare);
    cite.add('verizon.credentialAbuseShare', data.verizon.credentialAbuseShare);

    var downtimeWeightEntry;
    if (downtime === 'yes') {
      downtimeWeightEntry = data.assumptions.downtimeWeightYes;
      cite.add('assumptions.downtimeWeightYes', downtimeWeightEntry);
    } else if (downtime === 'no') {
      downtimeWeightEntry = data.assumptions.downtimeWeightNo;
      cite.add('assumptions.downtimeWeightNo', downtimeWeightEntry);
    } else {
      downtimeWeightEntry = data.assumptions.downtimeWeightFewHours;
      cite.add('assumptions.downtimeWeightFewHours', downtimeWeightEntry);
    }

    var wRansom = ransomWeightEntry.value;
    var wBec = data.verizon.socialEngineeringShare.value;
    var wBreach = data.verizon.credentialAbuseShare.value;
    var wBi = downtimeWeightEntry.value;
    var wSum = wRansom + wBec + wBreach + wBi;

    // Normalize scenario frequency shares so total base frequency equals Coalition's revenue-band rate
    var fRansom = baseFreq * (wRansom / wSum) * rdpMult * mfaFreqMult;
    var fBec = baseFreq * (wBec / wSum) * mfaFreqMult;
    var fBreach = baseFreq * (wBreach / wSum) * rdpMult * mfaFreqMult;
    var fBi = baseFreq * (wBi / wSum) * rdpMult;

    // 6. Scenario severities
    // (a) Ransomware & Extortion: NetDiligence Table 9 ($631k) scaled by revenue band & industry
    cite.add('netdiligence.byCause.ransomware', data.netdiligence.byCause.ransomware);
    // Scale NetDiligence cause mean relative to NetDiligence mid-market blended average ($374k)
    var causeBaseline = data.netdiligence.byRevenue.r50Mto300M.mean.value;
    var ransomMean = data.netdiligence.byCause.ransomware.value * (revMean / causeBaseline) * industryMult * irSevMult * trainSevMult;
    var ransomFit = fitLognormalFromMeanSigma(ransomMean, revSigma);

    // (b) Business Email Compromise & Wire Fraud: weighted mean of NetDiligence BEC ($98k, n=1864) and Wire ($171k, n=438)
    cite.add('netdiligence.byCause.bec', data.netdiligence.byCause.bec);
    cite.add('netdiligence.byCause.wireTransferFraud', data.netdiligence.byCause.wireTransferFraud);
    var becNdMean = (
      data.netdiligence.byCause.bec.value * data.netdiligence.byCause.bec.n +
      data.netdiligence.byCause.wireTransferFraud.value * data.netdiligence.byCause.wireTransferFraud.n
    ) / (data.netdiligence.byCause.bec.n + data.netdiligence.byCause.wireTransferFraud.n);
    // BEC scales sub-linearly with revenue (sqrt of revenue scale) because wire sizes grow slower than enterprise IT footprint
    var becMean = becNdMean * Math.sqrt(revScale) * industryMult * trainSevMult;
    var becFit = fitLognormalFromMeanSigma(becMean, Math.min(revSigma, 1.65));

    // (c) Data Breach (Personal Records Exposed): IBM per-record cost capped by selected record band
    var recCapEntry = data.assumptions.recordBandCaps[records] || data.assumptions.recordBandCaps.under1k;
    cite.add('assumptions.recordBandCaps.' + records, recCapEntry);

    var hasHealth = sensitive.indexOf('health') !== -1;
    var hasSsn = sensitive.indexOf('ssn') !== -1;
    var hasCards = sensitive.indexOf('cards') !== -1;
    var hasNone = sensitive.length === 0 || sensitive.indexOf('none') !== -1;

    var perRecEntry = hasSsn ? data.ibm.perRecord.employeePII : data.ibm.perRecord.customerPII;
    cite.add(hasSsn ? 'ibm.perRecord.employeePII' : 'ibm.perRecord.customerPII', perRecEntry);

    var recordBasedMean = recCapEntry.value * perRecEntry.value;
    if (hasHealth && (!industryObj || industryObj.ibmKey !== 'healthcare')) {
      cite.add('ibm.byIndustry.healthcare', data.ibm.byIndustry.healthcare);
      cite.add('ibm.globalMean', data.ibm.globalMean);
      recordBasedMean *= (data.ibm.byIndustry.healthcare.value / data.ibm.globalMean.value);
    }
    if (hasNone) {
      // Minimal employee-only record exposure if no regulated customer records are held
      recordBasedMean = Math.min(recordBasedMean, revMean * 0.5);
    }

    // For small businesses (<$300M), cap data breach mean by NetDiligence revenue-band ceiling
    // so small businesses use NetDiligence as their base, while large orgs use IBM.
    var breachMean;
    if (rev === 'under25M' || rev === '25Mto50M' || rev === '50Mto100M' || rev === '100Mto300M') {
      cite.add('netdiligence.byCause.hacker', data.netdiligence.byCause.hacker);
      // Blend NetDiligence revenue-band base with record-capped exposure
      var ndBreachAnchor = Math.max(revMean, data.netdiligence.byCause.hacker.value);
      breachMean = Math.min(recordBasedMean, ndBreachAnchor * 4.0) * industryMult * irSevMult * trainSevMult;
      if (!hasNone && hasCards) {
        breachMean = Math.max(breachMean, ndBreachAnchor * 0.6 * industryMult * irSevMult * trainSevMult);
      }
    } else {
      // Large enterprise ($300M+): anchored to IBM US / record exposure
      breachMean = Math.min(recordBasedMean, data.ibm.usMean.value * 2.5) * industryMult * irSevMult * trainSevMult;
    }
    var breachFit = fitLognormalFromMeanSigma(breachMean, revSigma);

    // IBM 2025 cost category shares for Data Breach -> Open FAIR forms of loss
    cite.add('ibm.costCategories.detectionEscalation', data.ibm.costCategories.detectionEscalation);
    cite.add('ibm.costCategories.notification', data.ibm.costCategories.notification);
    cite.add('ibm.costCategories.postBreachResponse', data.ibm.costCategories.postBreachResponse);
    cite.add('ibm.costCategories.lostBusiness', data.ibm.costCategories.lostBusiness);
    var ibmCatSum =
      data.ibm.costCategories.detectionEscalation.value +
      data.ibm.costCategories.notification.value +
      data.ibm.costCategories.postBreachResponse.value +
      data.ibm.costCategories.lostBusiness.value;
    var breachForms = {
      response: (data.ibm.costCategories.detectionEscalation.value + data.ibm.costCategories.notification.value) / ibmCatSum,
      fines_judgments: data.ibm.costCategories.postBreachResponse.value / ibmCatSum,
      reputation: data.ibm.costCategories.lostBusiness.value / ibmCatSum
    };

    // (d) Business Interruption (Other Incidents): NetDiligence $1.8M scaled by revenue band
    cite.add('netdiligence.businessInterruptionMean', data.netdiligence.businessInterruptionMean);
    var biMean = data.netdiligence.businessInterruptionMean.value * (revMean / data.netdiligence.byRevenue.r300Mto2B.mean.value) * industryMult * irSevMult;
    if (downtime === 'yes') {
      biMean *= 0.25;
    } else if (downtime === 'few_hours') {
      biMean *= 0.65;
    }
    var biFit = fitLognormalFromMeanSigma(biMean, Math.min(revSigma, 1.75));

    return [
      {
        id: 'ransomware',
        label: 'Ransomware & extortion',
        annualFrequency: fRansom,
        meanSeverity: ransomMean,
        mu: ransomFit.mu,
        sigma: ransomFit.sigma,
        formsOfLoss: null // NetDiligence reports total claim cost only
      },
      {
        id: 'bec',
        label: 'Business email compromise & wire fraud',
        annualFrequency: fBec,
        meanSeverity: becMean,
        mu: becFit.mu,
        sigma: becFit.sigma,
        formsOfLoss: null // NetDiligence / IC3 report total loss only
      },
      {
        id: 'data_breach',
        label: 'Data breach (personal records exposed)',
        annualFrequency: fBreach,
        meanSeverity: breachMean,
        mu: breachFit.mu,
        sigma: breachFit.sigma,
        formsOfLoss: breachForms
      },
      {
        id: 'interruption',
        label: 'Business interruption (other incidents)',
        annualFrequency: fBi,
        meanSeverity: biMean,
        mu: biFit.mu,
        sigma: biFit.sigma,
        formsOfLoss: { productivity: 1.0 }
      }
    ];
  }

  function business(data, answers, options) {
    var opts = options || {};
    var iterations = opts.iterations || DEFAULT_ITERATIONS;
    var seed = typeof opts.seed === 'number' ? opts.seed : DEFAULT_SEED;
    var skipWhatIf = Boolean(opts._skipWhatIf);

    var cite = createCitationTracker();
    var scenarios = buildBusinessScenarios(data, answers || {}, cite);
    var sim = runMonteCarlo(scenarios, iterations, seed);

    var controls = Array.isArray(answers && answers.controls) ? answers.controls : [];
    var rdp = (answers && answers.rdp) || 'no';

    // "What changes it" counterfactuals for every control with a published effect size
    var whatIf = [];
    if (!skipWhatIf) {
      var controlDefs = [
        {
          id: 'rdp_closed',
          label: 'Remote Desktop (RDP) off the open internet',
          currentState: rdp !== 'yes',
          citation: 'Coalition 2024 Cyber Claims Report (2.51x claim frequency when RDP is exposed)',
          withAnswers: Object.assign({}, answers, { rdp: 'no' }),
          withoutAnswers: Object.assign({}, answers, { rdp: 'yes' })
        },
        {
          id: 'mfa',
          label: 'Multi-factor sign-in on email',
          currentState: controls.indexOf('mfa') !== -1,
          citation: 'Microsoft Digital Defense Report (99.2% reduction) x Verizon DBIR 2025 (22% credential abuse)',
          withAnswers: Object.assign({}, answers, {
            controls: controls.indexOf('mfa') !== -1 ? controls : controls.concat(['mfa'])
          }),
          withoutAnswers: Object.assign({}, answers, {
            controls: controls.filter(function (c) { return c !== 'mfa'; })
          })
        },
        {
          id: 'training',
          label: 'Security training at least yearly',
          currentState: controls.indexOf('training') !== -1,
          citation: 'IBM Cost of a Data Breach Report 2024 ($258,629 / 5.3% average reduction)',
          withAnswers: Object.assign({}, answers, {
            controls: controls.indexOf('training') !== -1 ? controls : controls.concat(['training'])
          }),
          withoutAnswers: Object.assign({}, answers, {
            controls: controls.filter(function (c) { return c !== 'training'; })
          })
        },
        {
          id: 'ir_plan',
          label: 'Written and tested incident response plan',
          currentState: controls.indexOf('ir_plan') !== -1,
          citation: 'IBM Cost of a Data Breach Report 2024 ($250,000 / 5.1% average reduction)',
          withAnswers: Object.assign({}, answers, {
            controls: controls.indexOf('ir_plan') !== -1 ? controls : controls.concat(['ir_plan'])
          }),
          withoutAnswers: Object.assign({}, answers, {
            controls: controls.filter(function (c) { return c !== 'ir_plan'; })
          })
        }
      ];

      for (var ci = 0; ci < controlDefs.length; ci++) {
        var cd = controlDefs[ci];
        var dummyCite = createCitationTracker();
        var withMean = runMonteCarloMeanOnly(buildBusinessScenarios(data, cd.withAnswers, dummyCite), iterations, seed);
        var withoutMean = runMonteCarloMeanOnly(buildBusinessScenarios(data, cd.withoutAnswers, dummyCite), iterations, seed);
        whatIf.push({
          id: cd.id,
          label: cd.label,
          currentState: cd.currentState,
          withControl: withMean,
          withoutControl: withoutMean,
          delta: withoutMean - withMean,
          citation: cd.citation
        });
      }
    }

    // Asked controls with no published effect size in current sources
    var notModelledControls = [
      {
        id: 'backups',
        label: 'Backups kept offline and tested',
        selected: controls.indexOf('backups') !== -1,
        note: 'Not modelled: no single published claim-cost multiplier in the primary sources used.'
      },
      {
        id: 'insurance',
        label: 'Cyber insurance',
        selected: controls.indexOf('insurance') !== -1,
        note: 'Not modelled in gross loss: insurance transfers out-of-pocket cost rather than reducing incident cost (Coalition 2026 notes 64% of closed insured claims ended with no out-of-pocket loss).'
      }
    ];
    if (controls.indexOf('insurance') !== -1) {
      cite.add('coalition.noOutOfPocketShare', data.coalition.noOutOfPocketShare);
    }

    return Object.assign({
      mode: 'business',
      whatIf: whatIf,
      notModelledControls: notModelledControls,
      citations: cite.all(),
      standards: data.standards
    }, sim);
  }

  /* ------------------------------------------------------------------------
   * HOME / FAMILY MODEL
   * ---------------------------------------------------------------------- */
  function buildHomeScenarios(data, answers, cite) {
    var adults = Math.max(1, Math.min(10, Number(answers.adults) || 2));
    var income = answers.income || 'r50kTo100k';
    var hasSenior = Boolean(answers.age60Plus);
    var hasInvestments = Boolean(answers.investmentsOnline);
    var mfa = answers.mfa || 'no';

    // 1. Identity Theft (BJS Victims of Identity Theft 2021)
    var rateEntry = data.bjs.rateByIncome[income] || data.bjs.rateByIncome.r50kTo100k;
    cite.add('bjs.rateByIncome.' + income, rateEntry);
    cite.add('bjs.shareWithFinancialLoss', data.bjs.shareWithFinancialLoss);
    cite.add('bjs.meanLoss', data.bjs.meanLoss);
    cite.add('bjs.medianLoss', data.bjs.medianLoss);

    var idFreq = rateEntry.value * data.bjs.shareWithFinancialLoss.value * adults;
    var idFit = fitLognormalFromMeanMedian(data.bjs.meanLoss.value, data.bjs.medianLoss.value);

    // 2. Online Scam Losses (FBI IC3 2025)
    cite.add('census.usAdults18Plus', data.census.usAdults18Plus);
    cite.add('ic3.techSupportScam.losses', data.ic3.techSupportScam.losses);
    cite.add('ic3.techSupportScam.complaints', data.ic3.techSupportScam.complaints);
    cite.add('ic3.romanceScam.losses', data.ic3.romanceScam.losses);
    cite.add('ic3.romanceScam.complaints', data.ic3.romanceScam.complaints);
    cite.add('ic3.govImpersonation.losses', data.ic3.govImpersonation.losses);
    cite.add('ic3.govImpersonation.complaints', data.ic3.govImpersonation.complaints);
    cite.add('assumptions.ic3MedianToMeanRatio', data.assumptions.ic3MedianToMeanRatio);

    var scamComplaints =
      data.ic3.techSupportScam.complaints.value +
      data.ic3.romanceScam.complaints.value +
      data.ic3.govImpersonation.complaints.value;
    var scamLosses =
      data.ic3.techSupportScam.losses.value +
      data.ic3.romanceScam.losses.value +
      data.ic3.govImpersonation.losses.value;

    if (hasInvestments) {
      cite.add('ic3.investmentScam.losses', data.ic3.investmentScam.losses);
      cite.add('ic3.investmentScam.complaints', data.ic3.investmentScam.complaints);
      scamComplaints += data.ic3.investmentScam.complaints.value;
      scamLosses += data.ic3.investmentScam.losses.value;
    }

    var scamFreqPerAdult = scamComplaints / data.census.usAdults18Plus.value;
    var scamMean = scamLosses / scamComplaints;
    var totalScamFreq = scamFreqPerAdult * adults;

    if (hasSenior) {
      cite.add('ic3.age60Plus.losses', data.ic3.age60Plus.losses);
      cite.add('ic3.age60Plus.complaints', data.ic3.age60Plus.complaints);
      cite.add('census.usPopulation60Plus', data.census.usPopulation60Plus);
      var seniorRate = data.ic3.age60Plus.complaints.value / data.census.usPopulation60Plus.value;
      var seniorMean = data.ic3.age60Plus.losses.value / data.ic3.age60Plus.complaints.value;
      // Blend at least one adult at the age 60+ IC3 rate & severity
      var nonSeniorAdults = Math.max(0, adults - 1);
      var combinedFreq = seniorRate + (scamFreqPerAdult * nonSeniorAdults);
      scamMean = ((seniorRate * seniorMean) + (scamFreqPerAdult * nonSeniorAdults * scamMean)) / combinedFreq;
      totalScamFreq = combinedFreq;
    }

    var scamMedian = scamMean * data.assumptions.ic3MedianToMeanRatio.value;
    var scamFit = fitLognormalFromMeanMedian(scamMean, scamMedian);

    // 3. Account Takeover (BJS 2021 email/social + bank account misuse, modulated by Microsoft MFA)
    cite.add('bjs.emailSocialMisuseRate', data.bjs.emailSocialMisuseRate);
    cite.add('bjs.bankAccountMisuseRate', data.bjs.bankAccountMisuseRate);
    cite.add('bjs.bankAccountMeanLoss', data.bjs.bankAccountMeanLoss);

    var atoBaseFreq =
      (data.bjs.emailSocialMisuseRate.value + data.bjs.bankAccountMisuseRate.value) *
      data.bjs.shareWithFinancialLoss.value *
      adults;
    var atoFreq = atoBaseFreq;
    if (mfa === 'yes') {
      cite.add('microsoft.mfaAccountCompromiseReduction', data.microsoft.mfaAccountCompromiseReduction);
      atoFreq = atoBaseFreq * (1 - data.microsoft.mfaAccountCompromiseReduction.value);
    }
    var atoFit = fitLognormalFromMeanMedian(data.bjs.bankAccountMeanLoss.value, data.bjs.medianLoss.value);

    return [
      {
        id: 'identity_theft',
        label: 'Identity theft',
        annualFrequency: idFreq,
        meanSeverity: data.bjs.meanLoss.value,
        mu: idFit.mu,
        sigma: idFit.sigma,
        formsOfLoss: null
      },
      {
        id: 'online_scam',
        label: 'Online scam losses (investment, tech support, romance, impersonation)',
        annualFrequency: totalScamFreq,
        meanSeverity: scamMean,
        mu: scamFit.mu,
        sigma: scamFit.sigma,
        formsOfLoss: null
      },
      {
        id: 'account_takeover',
        label: 'Account takeover (email & bank accounts)',
        annualFrequency: atoFreq,
        meanSeverity: data.bjs.bankAccountMeanLoss.value,
        mu: atoFit.mu,
        sigma: atoFit.sigma,
        formsOfLoss: null
      }
    ];
  }

  function home(data, answers, options) {
    var opts = options || {};
    var iterations = opts.iterations || DEFAULT_ITERATIONS;
    var seed = typeof opts.seed === 'number' ? opts.seed : DEFAULT_SEED;
    var skipWhatIf = Boolean(opts._skipWhatIf);

    var cite = createCitationTracker();
    var scenarios = buildHomeScenarios(data, answers || {}, cite);
    var sim = runMonteCarlo(scenarios, iterations, seed);

    var mfa = (answers && answers.mfa) || 'no';
    var whatIf = [];
    if (!skipWhatIf) {
      var dummyCite = createCitationTracker();
      var withMean = runMonteCarloMeanOnly(buildHomeScenarios(data, Object.assign({}, answers, { mfa: 'yes' }), dummyCite), iterations, seed);
      var withoutMean = runMonteCarloMeanOnly(buildHomeScenarios(data, Object.assign({}, answers, { mfa: 'no' }), dummyCite), iterations, seed);
      whatIf.push({
        id: 'home_mfa',
        label: 'Multi-factor sign-in on every email and bank account',
        currentState: mfa === 'yes',
        withControl: withMean,
        withoutControl: withoutMean,
        delta: withoutMean - withMean,
        citation: 'Microsoft Digital Defense Report (99.2% reduction in credential-based account takeover)'
      });
    }

    return Object.assign({
      mode: 'home',
      whatIf: whatIf,
      notModelledControls: [],
      citations: cite.all(),
      standards: data.standards
    }, sim);
  }

  return {
    business: business,
    home: home,
    _internal: {
      createRng: createRng,
      normInv: normInv,
      fitLognormalFromMeanMedian: fitLognormalFromMeanMedian,
      fitLognormalFromMeanMax: fitLognormalFromMeanMax
    }
  };
}));
