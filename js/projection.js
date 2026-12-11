// ── Core projection engine ────────────────────────────────────────────
// Pure functions only: no DOM, no Chart.js. Safe to import from Node tests.

export const MAX_AGE = 110;

export function project(inputs, monthlyWithdraw) {
  const {
    currentAge, retirementAge,
    currentAssets, monthlyContrib,
    growthPre, growthPost, inflation,
    inflationAdj
  } = inputs;

  const rPre  = growthPre  / 100;
  const rPost = growthPost / 100;
  const rInf  = inflation  / 100;

  const ages   = [];
  const values = [];

  let assets = currentAssets;

  // Accumulation phase – monthly compounding
  for (let age = currentAge; age < retirementAge; age++) {
    const deflator = inflationAdj ? Math.pow(1 + rInf, -(age - currentAge)) : 1;
    ages.push(age);
    values.push(Math.max(0, assets) * deflator);
    for (let m = 0; m < 12; m++) {
      // Contribution is in today's money and rises with inflation once a year.
      assets = assets * (1 + rPre / 12) + monthlyContrib * Math.pow(1 + rInf, age - currentAge);
    }
  }

  // Record retirement value
  const retirementIdx = ages.length;
  const potNominal = assets;
  {
    const deflator = inflationAdj ? Math.pow(1 + rInf, -(retirementAge - currentAge)) : 1;
    ages.push(retirementAge);
    values.push(Math.max(0, potNominal) * deflator);
  }

  // Drawdown phase – single simulation path; perpetual is detected post-hoc
  let deathAge    = null;
  let deathYears  = null;
  let trueNever   = false;
  let monthsRetired = 0;
  let monthsFunded  = null; // months of withdrawals the pot covered (fractional for a partial last month)

  for (let age = retirementAge + 1; age <= MAX_AGE; age++) {
    for (let m = 0; m < 12; m++) {
      monthsRetired++;
      // Withdrawal is entered in today's money: inflate from currentAge, not from retirement.
      // It rises once a year; year 1 of retirement is today's amount inflated to retirement.
      const yearsFromNow = (retirementAge - currentAge) + Math.floor((monthsRetired - 1) / 12);
      const nomWithdraw = monthlyWithdraw * Math.pow(1 + rInf, yearsFromNow);
      const available = assets * (1 + rPost / 12);
      assets = available - nomWithdraw;
      if (monthsFunded === null && assets <= 0) {
        const partial = nomWithdraw > 0 ? Math.max(0, available) / nomWithdraw : 0;
        monthsFunded = (monthsRetired - 1) + partial;
      }
    }
    const deflator = inflationAdj ? Math.pow(1 + rInf, -(age - currentAge)) : 1;
    ages.push(age);
    values.push(Math.max(0, assets) * deflator);

    if (assets <= 0) {
      // Round down: report the last whole age the money reached.
      // The epsilon absorbs float error when the pot lands exactly on a year boundary.
      deathAge   = Math.floor(retirementAge + monthsFunded / 12 + 1e-9);
      deathYears = deathAge - retirementAge;
      for (let a = age + 1; a <= MAX_AGE; a++) { ages.push(a); values.push(null); }
      break;
    }
  }

  // If assets never hit zero by MAX_AGE, treat as perpetual
  if (deathAge === null) {
    trueNever  = true;
    // deathAge and deathYears stay null → "never"
  }

  // Stats
  const potAtRetirement = values[retirementIdx];

  // Peak after retirement
  let peak = null, peakAge = null;
  for (let i = retirementIdx; i < ages.length; i++) {
    if (values[i] === null) break;
    if (peak === null || values[i] > peak) { peak = values[i]; peakAge = ages[i]; }
  }

  return { ages, values, potAtRetirement, peak, peakAge, deathAge, deathYears, monthsFunded, trueNever, retirementIdx };
}
