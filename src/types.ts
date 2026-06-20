export type VehicleType = 'EV' | 'ICE';

export interface VehicleDetails {
  dutiableValue: number;
  driveawayCost: number;
  marketValueAfterLease: number;
  annualMileage: number;
  leaseDocFee: number;
  leaseStartDate: string;
  leaseDuration: number;
  leasePayment: number;
  luxuryAdjustment: number;
  leaseInterestRate: number;
  balloonPayment: number;
}

export interface FinancialDetails {
  taxableIncome: number;
  offsetRate: number;
  stateRebateOutright: number;
  stateRebateLeased: number;
  sgOnPreNL: boolean;
}

export interface RunningCosts {
  serviceMaintenance: number;
  saveShare: number;
  registration: number;
  insurance: number;
  managementFees: number;
  electricityKwhRate?: number;
  electricityWhPerKm?: number;
  electricityOverride?: number;
  fuelConsumption?: number;
  fuelPrice?: number;
}

export interface CurrentCarDetails {
  enabled: boolean;
  currentMarketValue: number;
  estimatedValueAfter5y: number;
  annualRunningCost: number;
  annualMaintenance: number;
  annualTyres: number;
  annualFuel: number;
  annualInsurance: number;
}

export interface CarLoanDetails {
  enabled: boolean;
  deposit: number;
  interestRate: number;
  monthlyFee: number;
}

export interface SecondHandCarDetails {
  enabled: boolean;
  purchasePrice: number;
  estimatedValueAfterLease: number;
  annualMaintenance: number;
  annualTyres: number;
  annualFuel: number;
  annualInsurance: number;
  annualRegistration: number;
}

export interface GSTSettings {
  gstSavingPassedOn: boolean;
}

export interface CalculatorInputs {
  vehicleType: VehicleType;
  vehicle: VehicleDetails;
  financial: FinancialDetails;
  running: RunningCosts;
  currentCar: CurrentCarDetails;
  carLoan: CarLoanDetails;
  secondHandCar: SecondHandCarDetails;
  gst: GSTSettings;
}

export interface ScenarioSummary {
  label: string;
  extraCashFromSale: number;
  upfrontCost: number;
  stateRebate: number;
  leaseLoanPayments: number;
  runningCosts: number;
  chargingDelta: number;
  residualValue: number;
  totalCashFlow: number;
  carAssetValue: number;
  additionalHomeLoanInterest: number;
  netPosition: number;
}

export interface FYBreakdown {
  fy: number;
  originalIncome: number;
  originalTax: number;
  originalTakeHome: number;
  postNLIncome: number;
  postNLTax: number;
  postNLTakeHome: number;
  payCount: number;
  takeHomeImpactPerPay: number;
  effectiveTaxRate: number;
}

export interface AdjustedTaxableIncomeRow {
  fy: number;
  taxableIncomePostNL: number;
  reportableFBT: number;
  adjustedTaxableIncome: number;
}

export interface SuperImpact {
  fy: number;
  reducedPreTaxIncome: number;
  sgRate: number;
  lossInSG: number;
}

export interface ElectricityResult {
  kwhPerYear: number;
  actualChargingCost: number;
  atoClaimMethod: number;
  chargingDelta: number;
}

export interface CalculationResults {
  fortnights: number;
  totalLeasePayments: number;
  totalRunningCosts: number;
  totalPreTaxSacrifice: number;
  totalPostTaxImpact: number;
  residualValuePayable: number;
  amountFinanced: number;
  gstSaved: number;
  electricity: ElectricityResult | null;
  fyBreakdowns: FYBreakdown[];
  adjustedTaxableIncome: AdjustedTaxableIncomeRow[];
  superImpact: SuperImpact[];
  scenarios: Record<string, ScenarioSummary>;
}

export interface TaxBracket {
  from: number;
  to: number;
  rate: number;
  baseTax: number;
}

export const TAX_BRACKETS_2025: TaxBracket[] = [
  { from: 0, to: 18200, rate: 0, baseTax: 0 },
  { from: 18201, to: 45000, rate: 0.16, baseTax: 0 },
  { from: 45001, to: 135000, rate: 0.30, baseTax: 4288 },
  { from: 135001, to: 190000, rate: 0.37, baseTax: 31288 },
  { from: 190001, to: Infinity, rate: 0.45, baseTax: 51638 },
];

export const MEDICARE_LEVY = 0.02;

export const ATO_RESIDUAL_PCT: Record<number, number> = {
  1: 0.6563,
  2: 0.5625,
  3: 0.4688,
  4: 0.3750,
  5: 0.2813,
};

export const FORTNIGHTS_PER_YEAR = 26;

export const DEFAULT_INPUTS: CalculatorInputs = {
  vehicleType: 'EV',
  vehicle: {
    dutiableValue: 75500,
    driveawayCost: 81422.5,
    marketValueAfterLease: 33000,
    annualMileage: 15000,
    leaseDocFee: 450,
    leaseStartDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
    leaseDuration: 5,
    leasePayment: 597.47,
    luxuryAdjustment: 0,
    leaseInterestRate: 1.93,
    balloonPayment: 0,
  },
  financial: {
    taxableIncome: 300000,
    offsetRate: 0.061,
    stateRebateOutright: 0,
    stateRebateLeased: 0,
    sgOnPreNL: true,
  },
  running: {
    serviceMaintenance: 100,
    saveShare: 0,
    registration: 984.88,
    insurance: 1300,
    managementFees: 516.88,
    electricityKwhRate: 0.15,
    electricityWhPerKm: 165,
  },
  currentCar: {
    enabled: true,
    currentMarketValue: 25000,
    estimatedValueAfter5y: 14000,
    annualRunningCost: 0,
    annualMaintenance: 800,
    annualTyres: 900,
    annualFuel: 2362.5,
    annualInsurance: 1000,
  },
  carLoan: {
    enabled: true,
    deposit: 10000,
    interestRate: 0.06,
    monthlyFee: 25,
  },
  secondHandCar: {
    enabled: false,
    purchasePrice: 35000,
    estimatedValueAfterLease: 15000,
    annualMaintenance: 1200,
    annualTyres: 800,
    annualFuel: 3000,
    annualInsurance: 1200,
    annualRegistration: 900,
  },
  gst: {
    gstSavingPassedOn: true,
  },
};
