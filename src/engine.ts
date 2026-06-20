import {
  CalculatorInputs,
  CalculationResults,
  ScenarioSummary,
  FYBreakdown,
  AdjustedTaxableIncomeRow,
  SuperImpact,
  ElectricityResult,
  TAX_BRACKETS_2025,
  MEDICARE_LEVY,
  ATO_RESIDUAL_PCT,
  FORTNIGHTS_PER_YEAR,
} from './types';

function calcTax(income: number): number {
  if (income <= 0) return 0;
  for (const b of TAX_BRACKETS_2025) {
    if (income >= b.from && income <= b.to) {
      return b.baseTax + (income - b.from + 1) * b.rate;
    }
  }
  return 0;
}

function calcTaxWithMedicare(income: number): number {
  return calcTax(income) + Math.max(0, income * MEDICARE_LEVY);
}

function effectiveTaxRate(income: number): number {
  if (income <= 0) return 0;
  return calcTaxWithMedicare(income) / income;
}

function pmt(rate: number, nper: number, pv: number): number {
  if (rate === 0) return -pv / nper;
  return -(pv * rate * Math.pow(1 + rate, nper)) / (Math.pow(1 + rate, nper) - 1);
}

export function calculate(inputs: CalculatorInputs): CalculationResults {
  const { vehicleType, vehicle, financial, running, currentCar, carLoan, gst } = inputs;
  const totalFt = vehicle.leaseDuration * FORTNIGHTS_PER_YEAR;
  const gstSaved = gst.gstSavingPassedOn ? vehicle.driveawayCost / 11 : 0;
  const amountFinanced = vehicle.driveawayCost - gstSaved;
  const residualPct = ATO_RESIDUAL_PCT[vehicle.leaseDuration] || 0.2813;
  const residualValuePayable = amountFinanced * residualPct;

  const runningAnnual =
    running.serviceMaintenance + running.saveShare + running.registration +
    running.insurance + running.managementFees;
  const runningPerFn = runningAnnual / FORTNIGHTS_PER_YEAR;

  let electricity: ElectricityResult | null = null;
  if (vehicleType === 'EV') {
    const kwhRate = running.electricityKwhRate ?? 0.15;
    const whPerKm = running.electricityWhPerKm ?? 165;
    const overrideAnnual = running.electricityOverride ?? 0;
    const kwhPerYear = (vehicle.annualMileage * whPerKm) / 1000;
    const actualCost = overrideAnnual > 0 ? overrideAnnual : kwhPerYear * kwhRate;
    const atoClaim = vehicle.annualMileage * 0.042;
    const delta = atoClaim - actualCost;
    electricity = { kwhPerYear, actualChargingCost: actualCost, atoClaimMethod: atoClaim, chargingDelta: delta };
  }

  const marginalRate = effectiveTaxRate(financial.taxableIncome);
  let ecmPerFn = 0;
  let leasePerFn = vehicle.leasePayment + vehicle.luxuryAdjustment;
  let totalPrePerFn = 0;
  let totalPostPerFn = 0;

  if (vehicleType === 'EV') {
    totalPrePerFn = leasePerFn + runningPerFn;
    totalPostPerFn = totalPrePerFn * (1 - marginalRate);
  } else {
    const fbtGrossUp = 1.8868;
    const fbtBaseValuePerFn = (vehicle.dutiableValue * 0.2) / FORTNIGHTS_PER_YEAR;
    ecmPerFn = Math.max(0, fbtBaseValuePerFn * (1 - 1 / fbtGrossUp));
    const preTaxBase = leasePerFn + runningPerFn;
    totalPrePerFn = preTaxBase - ecmPerFn;
    totalPostPerFn = totalPrePerFn * (1 - marginalRate) + ecmPerFn;
  }

  const annualPreTax = totalPrePerFn * FORTNIGHTS_PER_YEAR;
  const annualPostTax = totalPostPerFn * FORTNIGHTS_PER_YEAR;
  const totalPreTaxSacrifice = annualPreTax * vehicle.leaseDuration;
  const totalPostTaxImpact = annualPostTax * vehicle.leaseDuration;
  const totalLeasePayments = leasePerFn * totalFt;
  const totalRunningCosts = runningPerFn * totalFt;

  const fyBreakdowns: FYBreakdown[] = [];
  const startDate = new Date(vehicle.leaseStartDate);
  const startYear = startDate.getFullYear();
  const fyStart = startDate.getMonth() >= 6 ? startYear + 1 : startYear;

  for (let fy = fyStart; fy < fyStart + vehicle.leaseDuration + 1; fy++) {
    const isLeaseYear = fy < fyStart + vehicle.leaseDuration;
    const postNLIncome = isLeaseYear ? financial.taxableIncome - annualPreTax : financial.taxableIncome;
    const originalTax = calcTaxWithMedicare(financial.taxableIncome);
    const postNLTax = calcTaxWithMedicare(postNLIncome);
    fyBreakdowns.push({
      fy,
      originalIncome: financial.taxableIncome,
      originalTax,
      originalTakeHome: financial.taxableIncome - originalTax,
      postNLIncome,
      postNLTax,
      postNLTakeHome: postNLIncome - postNLTax,
      payCount: isLeaseYear ? FORTNIGHTS_PER_YEAR : 0,
      takeHomeImpactPerPay: isLeaseYear ? totalPostPerFn : 0,
      effectiveTaxRate: marginalRate,
    });
  }

  const adjustedTaxableIncome: AdjustedTaxableIncomeRow[] = fyBreakdowns.map((fy) => {
    let reportableFBT = 0;
    if (vehicleType === 'EV') {
      reportableFBT = annualPreTax * 1.8868;
    }
    return {
      fy: fy.fy,
      taxableIncomePostNL: fy.postNLIncome,
      reportableFBT,
      adjustedTaxableIncome: fy.postNLIncome + reportableFBT,
    };
  });

  const superImpact: SuperImpact[] = [];
  if (!financial.sgOnPreNL) {
    for (const fy of fyBreakdowns) {
      const reducedIncome = Math.max(0, financial.taxableIncome - fy.postNLIncome);
      superImpact.push({ fy: fy.fy, reducedPreTaxIncome: reducedIncome, sgRate: 0.12, lossInSG: reducedIncome * 0.12 });
    }
  }

  const nlChargingDelta = electricity ? electricity.chargingDelta * vehicle.leaseDuration : 0;
  const currentCarAnnualRunningCost = currentCar.annualMaintenance + currentCar.annualTyres + currentCar.annualFuel + currentCar.annualInsurance;
  const offsetRunning = runningAnnual * vehicle.leaseDuration + (electricity?.actualChargingCost ?? 0) * vehicle.leaseDuration;
  const oldCarRunningCost = currentCarAnnualRunningCost * vehicle.leaseDuration;
  const secondHandAnnualRunning = inputs.secondHandCar.annualMaintenance + inputs.secondHandCar.annualTyres + inputs.secondHandCar.annualFuel + inputs.secondHandCar.annualInsurance + inputs.secondHandCar.annualRegistration;
  const shCarRunningCost = secondHandAnnualRunning * vehicle.leaseDuration;
  const saleCash = currentCar.enabled ? currentCar.currentMarketValue : 0;

  let totalLoanCost = 0;
  if (carLoan.enabled) {
    const loanAmount = vehicle.driveawayCost - carLoan.deposit;
    const monthlyRate = carLoan.interestRate / 12;
    const loanMonths = vehicle.leaseDuration * 12;
    const monthlyPayment = pmt(monthlyRate, loanMonths, loanAmount);
    totalLoanCost = -monthlyPayment * loanMonths - carLoan.monthlyFee * loanMonths;
  }

  const interestFactor = financial.offsetRate * vehicle.leaseDuration;
  const nlCashFlow = saleCash + 0 + financial.stateRebateLeased + totalPostTaxImpact + 0 + nlChargingDelta + (-residualValuePayable);
  const offsetCashFlow = saleCash + (-vehicle.driveawayCost) + financial.stateRebateOutright + 0 + (-offsetRunning) + 0 + 0;

  function b(label: string, extra: number, upfront: number, rebate: number, leasePay: number, runCosts: number, delta: number, residual: number, carValue: number, interest: number): ScenarioSummary {
    const cf = extra + upfront + rebate + leasePay + runCosts + delta + residual;
    return { label, extraCashFromSale: extra, upfrontCost: upfront, stateRebate: rebate, leaseLoanPayments: leasePay, runningCosts: runCosts, chargingDelta: delta, residualValue: residual, totalCashFlow: cf, carAssetValue: carValue, additionalHomeLoanInterest: interest, netPosition: cf + carValue + interest };
  }

  const scenarios: Record<string, ScenarioSummary> = {
    novatedLease: b(vehicleType === 'EV' ? 'New EV \u2014 Novated Lease' : 'New ICE \u2014 Novated Lease', saleCash, 0, financial.stateRebateLeased, totalPostTaxImpact, 0, nlChargingDelta, -residualValuePayable, vehicle.marketValueAfterLease, -Math.abs(nlCashFlow) * interestFactor * 0.3),
    offsetCash: b(vehicleType === 'EV' ? 'New EV \u2014 Offset Cash' : 'New ICE \u2014 Offset Cash', saleCash, -vehicle.driveawayCost, financial.stateRebateOutright, 0, -offsetRunning, 0, 0, vehicle.marketValueAfterLease, -Math.abs(offsetCashFlow + vehicle.driveawayCost) * interestFactor * 0.5),
  };

  if (carLoan.enabled) {
    scenarios.carLoan = b(vehicleType === 'EV' ? 'New EV \u2014 Car Loan' : 'New ICE \u2014 Car Loan', saleCash, -carLoan.deposit, financial.stateRebateOutright, totalLoanCost, -offsetRunning, 0, 0, vehicle.marketValueAfterLease, -Math.abs(totalLoanCost + carLoan.deposit) * interestFactor * 0.35);
  }
  if (currentCar.enabled) {
    scenarios.keepOldCar = b('Keep Current Car', 0, 0, 0, 0, -oldCarRunningCost, 0, 0, currentCar.estimatedValueAfter5y, -oldCarRunningCost * interestFactor * 0.5);
  }
  if (inputs.secondHandCar.enabled) {
    const shUpfront = -inputs.secondHandCar.purchasePrice;
    const shInterest = (inputs.secondHandCar.purchasePrice + shCarRunningCost) * interestFactor * 0.5;
    scenarios.secondHandCar = b('Second Hand Car (Cash / Offset)', 0, shUpfront, 0, 0, -shCarRunningCost, 0, 0, inputs.secondHandCar.estimatedValueAfterLease, -shInterest);
  }
  scenarios.reference = b('Reference (No Car)', saleCash, 0, 0, 0, 0, 0, 0, 0, 0);

  return {
    fortnights: totalFt, totalLeasePayments, totalRunningCosts,
    totalPreTaxSacrifice, totalPostTaxImpact, residualValuePayable,
    amountFinanced, gstSaved, electricity,
    fyBreakdowns, adjustedTaxableIncome, superImpact, scenarios,
  };
}

export function formatCurrency(n: number): string {
  return new Intl.NumberFormat('en-AU', { style: 'currency', currency: 'AUD', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n);
}

export function formatPercent(n: number): string {
  return (n * 100).toFixed(1) + '%';
}
