import { useState, useCallback, useEffect, useRef } from 'react';
import {
  Car,
  Fuel,
  DollarSign,
  Settings,
  ChevronDown,
  ChevronRight,
  Battery,
  Wrench,
  Shield,
  FileText,
  Calendar,
  Gauge,
  PiggyBank,
  Home,
  Percent,
  Sliders,
} from 'lucide-react';
import type { CalculatorInputs, VehicleType, VehicleDetails, FinancialDetails, RunningCosts, CurrentCarDetails, CarLoanDetails, GSTSettings } from '../types';
import { formatCurrency } from '../engine';

/* ------------------------------------------------------------------ */
/*  Utility helpers                                                    */
/* ------------------------------------------------------------------ */

function fmtNumber(n: number, decimals = 0): string {
  if (n === 0) return '0';
  return new Intl.NumberFormat('en-AU', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n);
}

function fmtCurrencyBlur(n: number): string {
  if (n === 0) return '$0';
  return formatCurrency(n);
}

function unformat(s: string): number {
  const cleaned = s.replace(/[$,%\s]/g, '');
  const v = parseFloat(cleaned);
  return isNaN(v) ? 0 : v;
}

/* ------------------------------------------------------------------ */
/*  NumberField – controlled input with format-on-blur                  */
/* ------------------------------------------------------------------ */

interface NumberFieldProps {
  label: string;
  value: number;
  onChange: (v: number) => void;
  prefix?: string;
  suffix?: string;
  min?: number;
  max?: number;
  step?: number;
  decimals?: number;
  currency?: boolean;
  percent?: boolean;
  placeholder?: string;
  className?: string;
}

function NumberField({
  label,
  value,
  onChange,
  prefix,
  suffix,
  min,
  max,
  step = 1,
  decimals = 0,
  currency = false,
  percent = false,
  placeholder,
  className = '',
}: NumberFieldProps) {
  const ref = useRef<HTMLInputElement>(null);
  const touched = useRef(false);
  const [text, setText] = useState(() => displayValue(value, currency, percent, decimals));

  useEffect(() => {
    if (document.activeElement !== ref.current) {
      setText(displayValue(value, currency, percent, decimals));
      touched.current = false;
    }
  }, [value, currency, percent, decimals]);

  function displayValue(v: number, c: boolean, p: boolean, d: number): string {
    if (v === 0 && !touched.current) return '';
    if (c) return fmtCurrencyBlur(v);
    if (p) return (v * 100).toFixed(1) + '%';
    return fmtNumber(v, d);
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value);
    touched.current = true;
  };

  const handleBlur = () => {
    touched.current = false;
    const parsed = unformat(text);
    if (parsed !== value) {
      onChange(parsed);
    }
    setText(displayValue(parsed, currency, percent, decimals));
  };

  const handleFocus = () => {
    setText(value !== 0 ? String(value) : '');
  };

  const id = label.replace(/\s+/g, '-').toLowerCase();

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="block text-xs font-medium text-slate-500 mb-1"
      >
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none">
            {prefix}
          </span>
        )}
        <input
          ref={ref}
          id={id}
          type="text"
          inputMode="decimal"
          value={text}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          min={min}
          max={max}
          className={`w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900
            placeholder:text-slate-400
            focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20
            transition-colors
            ${prefix ? 'pl-7' : ''}
            ${suffix ? 'pr-8' : ''}`}
        />
        {suffix && (
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm pointer-events-none">
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  ToggleField – boolean switch                                       */
/* ------------------------------------------------------------------ */

interface ToggleFieldProps {
  label: string;
  enabled: boolean;
  onChange: (v: boolean) => void;
  icon?: React.ReactNode;
}

function ToggleField({ label, enabled, onChange, icon }: ToggleFieldProps) {
  const id = label.replace(/\s+/g, '-').toLowerCase();

  return (
    <label
      htmlFor={id}
      className="flex items-center gap-3 cursor-pointer select-none"
    >
      {icon && <span className="text-slate-400">{icon}</span>}
      <span className="text-sm font-medium text-slate-700">{label}</span>
      <div className="relative ml-auto">
        <input
          id={id}
          type="checkbox"
          checked={enabled}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only peer"
        />
        <div className="w-10 h-5.5 rounded-full bg-slate-300 peer-checked:bg-blue-600 transition-colors after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:w-4.5 after:h-4.5 after:rounded-full after:bg-white after:shadow-sm after:transition-transform peer-checked:after:translate-x-[1.15rem]" />
      </div>
    </label>
  );
}

/* ------------------------------------------------------------------ */
/*  Section – collapsible card                                         */
/* ------------------------------------------------------------------ */

interface SectionProps {
  title: string;
  icon: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function Section({ title, icon, defaultOpen = false, children }: SectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-3 px-4 py-3.5 text-left hover:bg-slate-50 transition-colors"
      >
        <span className="text-slate-500 shrink-0">{icon}</span>
        <span className="text-sm font-semibold text-slate-800">{title}</span>
        <span className="ml-auto text-slate-400 shrink-0 transition-transform duration-200">
          {open ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
        </span>
      </button>
      <div
        className={`transition-all duration-200 ease-in-out overflow-hidden ${
          open ? 'max-h-[5000px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="px-4 pb-4 pt-1">{children}</div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  SegmentedControl – EV / ICE                                        */
/* ------------------------------------------------------------------ */

interface SegmentedControlProps {
  value: VehicleType;
  onChange: (v: VehicleType) => void;
}

function SegmentedControl({ value, onChange }: SegmentedControlProps) {
  const options: { key: VehicleType; label: string; icon: React.ReactNode }[] = [
    { key: 'EV', label: 'Electric (EV)', icon: <Battery size={16} /> },
    { key: 'ICE', label: 'Petrol / Diesel (ICE)', icon: <Fuel size={16} /> },
  ];

  return (
    <div className="flex rounded-lg overflow-hidden border border-slate-300 bg-slate-100 p-0.5">
      {options.map((opt) => (
        <button
          key={opt.key}
          type="button"
          onClick={() => onChange(opt.key)}
          className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-all ${
            value === opt.key
              ? 'bg-white text-slate-900 shadow-sm'
              : 'text-slate-500 hover:text-slate-700'
          }`}
        >
          {opt.icon}
          {opt.label}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  FieldRow – responsive grid row                                     */
/* ------------------------------------------------------------------ */

function FieldRow({ children, cols = 2 }: { children: React.ReactNode; cols?: 1 | 2 | 3 }) {
  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  };

  return (
    <div className={`grid ${gridCols[cols]} gap-3`}>
      {children}
    </div>
  );
}

/* ================================================================== */
/*  InputPanel                                                         */
/* ================================================================== */

interface InputPanelProps {
  inputs: CalculatorInputs;
  onChange: (inputs: CalculatorInputs) => void;
}

export default function InputPanel({ inputs, onChange }: InputPanelProps) {
  /* ----- nested update helpers ----- */
  const patchVehicle = useCallback(
    (patch: Partial<VehicleDetails>) => {
      onChange({ ...inputs, vehicle: { ...inputs.vehicle, ...patch } });
    },
    [inputs, onChange],
  );

  const patchFinancial = useCallback(
    (patch: Partial<FinancialDetails>) => {
      onChange({ ...inputs, financial: { ...inputs.financial, ...patch } });
    },
    [inputs, onChange],
  );

  const patchRunning = useCallback(
    (patch: Partial<RunningCosts>) => {
      onChange({ ...inputs, running: { ...inputs.running, ...patch } });
    },
    [inputs, onChange],
  );

  const patchCurrentCar = useCallback(
    (patch: Partial<CurrentCarDetails>) => {
      onChange({ ...inputs, currentCar: { ...inputs.currentCar, ...patch } });
    },
    [inputs, onChange],
  );

  const patchCarLoan = useCallback(
    (patch: Partial<CarLoanDetails>) => {
      onChange({ ...inputs, carLoan: { ...inputs.carLoan, ...patch } });
    },
    [inputs, onChange],
  );

  const patchGst = useCallback(
    (patch: Partial<GSTSettings>) => {
      onChange({ ...inputs, gst: { ...inputs.gst, ...patch } });
    },
    [inputs, onChange],
  );

  /* ----- computed values ----- */
  const currentCarRunningTotal =
    inputs.currentCar.annualMaintenance +
    inputs.currentCar.annualTyres +
    inputs.currentCar.annualFuel +
    inputs.currentCar.annualInsurance;

  /* ----- render ----- */
  return (
    <div className="flex flex-col gap-4">
      {/* ========== a. Vehicle Type ========== */}
      <Section title="Vehicle Type" icon={<Car size={18} />} defaultOpen>
        <SegmentedControl
          value={inputs.vehicleType}
          onChange={(vt) => onChange({ ...inputs, vehicleType: vt })}
        />
      </Section>

      {/* ========== b. Vehicle & Lease Details ========== */}
      <Section
        title="Vehicle &amp; Lease Details"
        icon={<FileText size={18} />}
        defaultOpen
      >
        <div className="flex flex-col gap-3">
          <FieldRow cols={2}>
            <NumberField
              label="Dutiable Value"
              value={inputs.vehicle.dutiableValue}
              onChange={(v) => patchVehicle({ dutiableValue: v })}
              currency
              placeholder="e.g. 75,500"
            />
            <NumberField
              label="Drive-away Cost"
              value={inputs.vehicle.driveawayCost}
              onChange={(v) => patchVehicle({ driveawayCost: v })}
              currency
              placeholder="e.g. 81,422"
            />
          </FieldRow>

          <FieldRow cols={2}>
            <NumberField
              label="Market Value After Lease"
              value={inputs.vehicle.marketValueAfterLease}
              onChange={(v) => patchVehicle({ marketValueAfterLease: v })}
              currency
              placeholder="e.g. 33,000"
            />
            <NumberField
              label="Annual Mileage (km)"
              value={inputs.vehicle.annualMileage}
              onChange={(v) => patchVehicle({ annualMileage: v })}
              suffix="km"
              decimals={0}
              placeholder="e.g. 15,000"
            />
          </FieldRow>

          <FieldRow cols={2}>
            <NumberField
              label="Lease Doc Fee"
              value={inputs.vehicle.leaseDocFee}
              onChange={(v) => patchVehicle({ leaseDocFee: v })}
              currency
              placeholder="e.g. 450"
            />
            <NumberField
              label="Lease Duration (years)"
              value={inputs.vehicle.leaseDuration}
              onChange={(v) => patchVehicle({ leaseDuration: v })}
              suffix="yr"
              min={1}
              max={5}
              decimals={0}
            />
          </FieldRow>

          <FieldRow cols={2}>
            <div>
              <label
                htmlFor="lease-start-date"
                className="block text-xs font-medium text-slate-500 mb-1"
              >
                Lease Start Date
              </label>
              <input
                id="lease-start-date"
                type="date"
                value={inputs.vehicle.leaseStartDate}
                onChange={(e) => patchVehicle({ leaseStartDate: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900
                  focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20
                  transition-colors"
              />
            </div>
            <NumberField
              label="Lease Payment (per fortnight)"
              value={inputs.vehicle.leasePayment}
              onChange={(v) => patchVehicle({ leasePayment: v })}
              currency
              placeholder="e.g. 597.47"
              decimals={2}
            />
          </FieldRow>

          <FieldRow cols={1}>
            <NumberField
              label="Luxury Car Tax / Adjustment"
              value={inputs.vehicle.luxuryAdjustment}
              onChange={(v) => patchVehicle({ luxuryAdjustment: v })}
              currency
              placeholder="0 if not applicable"
            />
          </FieldRow>
        </div>
      </Section>

      {/* ========== c. Financial Details ========== */}
      <Section title="Financial Details" icon={<DollarSign size={18} />}>
        <div className="flex flex-col gap-3">
          <FieldRow cols={2}>
            <NumberField
              label="Taxable Income"
              value={inputs.financial.taxableIncome}
              onChange={(v) => patchFinancial({ taxableIncome: v })}
              currency
              placeholder="e.g. 300,000"
            />
            <NumberField
              label="Mortgage Offset / Savings Rate"
              value={inputs.financial.offsetRate}
              onChange={(v) => patchFinancial({ offsetRate: v })}
              percent
              step={0.001}
              placeholder="e.g. 6.1%"
            />
          </FieldRow>

          <FieldRow cols={2}>
            <NumberField
              label="State Rebate (Outright Purchase)"
              value={inputs.financial.stateRebateOutright}
              onChange={(v) => patchFinancial({ stateRebateOutright: v })}
              currency
              placeholder="e.g. 0"
            />
            <NumberField
              label="State Rebate (Novated Lease)"
              value={inputs.financial.stateRebateLeased}
              onChange={(v) => patchFinancial({ stateRebateLeased: v })}
              currency
              placeholder="e.g. 0"
            />
          </FieldRow>

          <FieldRow cols={1}>
            <div className="flex items-center gap-3">
              <label
                htmlFor="sg-on-prenl"
                className="text-sm font-medium text-slate-700"
              >
                Calculate SG on pre-Novated-Lease income
              </label>
              <input
                id="sg-on-prenl"
                type="checkbox"
                checked={inputs.financial.sgOnPreNL}
                onChange={(e) => patchFinancial({ sgOnPreNL: e.target.checked })}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
            </div>
          </FieldRow>
        </div>
      </Section>

      {/* ========== d. Running Costs ========== */}
      <Section title="Running Costs" icon={<Wrench size={18} />}>
        <div className="flex flex-col gap-3">
          <FieldRow cols={2}>
            <NumberField
              label="Service &amp; Maintenance"
              value={inputs.running.serviceMaintenance}
              onChange={(v) => patchRunning({ serviceMaintenance: v })}
              currency
              placeholder="e.g. 100"
            />
            <NumberField
              label="SAVE / Tyre Share"
              value={inputs.running.saveShare}
              onChange={(v) => patchRunning({ saveShare: v })}
              currency
              placeholder="e.g. 0"
            />
          </FieldRow>

          <FieldRow cols={2}>
            <NumberField
              label="Registration"
              value={inputs.running.registration}
              onChange={(v) => patchRunning({ registration: v })}
              currency
              placeholder="e.g. 984.88"
            />
            <NumberField
              label="Insurance"
              value={inputs.running.insurance}
              onChange={(v) => patchRunning({ insurance: v })}
              currency
              placeholder="e.g. 1,300"
            />
          </FieldRow>

          <FieldRow cols={1}>
            <NumberField
              label="Management Fees"
              value={inputs.running.managementFees}
              onChange={(v) => patchRunning({ managementFees: v })}
              currency
              placeholder="e.g. 516.88"
            />
          </FieldRow>

          {/* conditional EV fields */}
          {inputs.vehicleType === 'EV' && (
            <>
              <div className="border-t border-slate-100 pt-2">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Electricity
                </p>
              </div>
              <FieldRow cols={3}>
                <NumberField
                  label="Electricity Rate (per kWh)"
                  value={inputs.running.electricityKwhRate ?? 0.15}
                  onChange={(v) => patchRunning({ electricityKwhRate: v })}
                  prefix="$"
                  suffix="/kWh"
                  decimals={2}
                  step={0.01}
                  placeholder="e.g. 0.15"
                />
                <NumberField
                  label="Energy Consumption"
                  value={inputs.running.electricityWhPerKm ?? 165}
                  onChange={(v) => patchRunning({ electricityWhPerKm: v })}
                  suffix="Wh/km"
                  decimals={0}
                  placeholder="e.g. 165"
                />
                <NumberField
                  label="Charging Cost Override (annual)"
                  value={inputs.running.electricityOverride ?? 0}
                  onChange={(v) => patchRunning({ electricityOverride: v })}
                  currency
                  placeholder="Leave at 0 to auto-calc"
                />
              </FieldRow>
            </>
          )}

          {/* conditional ICE fields */}
          {inputs.vehicleType === 'ICE' && (
            <>
              <div className="border-t border-slate-100 pt-2">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Fuel
                </p>
              </div>
              <FieldRow cols={2}>
                <NumberField
                  label="Fuel Consumption"
                  value={inputs.running.fuelConsumption ?? 0}
                  onChange={(v) => patchRunning({ fuelConsumption: v })}
                  suffix="L/100km"
                  decimals={1}
                  step={0.1}
                  placeholder="e.g. 7.5"
                />
                <NumberField
                  label="Fuel Price"
                  value={inputs.running.fuelPrice ?? 0}
                  onChange={(v) => patchRunning({ fuelPrice: v })}
                  prefix="$"
                  suffix="/L"
                  decimals={2}
                  step={0.01}
                  placeholder="e.g. 1.85"
                />
              </FieldRow>
            </>
          )}
        </div>
      </Section>

      {/* ========== e. Current Car Comparison ========== */}
      <Section title="Current Car Comparison" icon={<Shield size={18} />}>
        <div className="flex flex-col gap-3">
          <ToggleField
            label="Include current car comparison"
            enabled={inputs.currentCar.enabled}
            onChange={(v) => patchCurrentCar({ enabled: v })}
            icon={<Sliders size={16} />}
          />

          {inputs.currentCar.enabled && (
            <>
              <FieldRow cols={2}>
                <NumberField
                  label="Current Market Value"
                  value={inputs.currentCar.currentMarketValue}
                  onChange={(v) => patchCurrentCar({ currentMarketValue: v })}
                  currency
                  placeholder="e.g. 25,000"
                />
                <NumberField
                  label="Estimated Value After 5 Years"
                  value={inputs.currentCar.estimatedValueAfter5y}
                  onChange={(v) => patchCurrentCar({ estimatedValueAfter5y: v })}
                  currency
                  placeholder="e.g. 14,000"
                />
              </FieldRow>

              <div className="border-t border-slate-100 pt-2">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                  Annual Running Costs
                </p>
              </div>

              <FieldRow cols={2}>
                <NumberField
                  label="Maintenance"
                  value={inputs.currentCar.annualMaintenance}
                  onChange={(v) => patchCurrentCar({ annualMaintenance: v })}
                  currency
                  placeholder="e.g. 800"
                />
                <NumberField
                  label="Tyres"
                  value={inputs.currentCar.annualTyres}
                  onChange={(v) => patchCurrentCar({ annualTyres: v })}
                  currency
                  placeholder="e.g. 900"
                />
              </FieldRow>

              <FieldRow cols={2}>
                <NumberField
                  label="Fuel"
                  value={inputs.currentCar.annualFuel}
                  onChange={(v) => patchCurrentCar({ annualFuel: v })}
                  currency
                  placeholder="e.g. 2,362"
                />
                <NumberField
                  label="Insurance"
                  value={inputs.currentCar.annualInsurance}
                  onChange={(v) => patchCurrentCar({ annualInsurance: v })}
                  currency
                  placeholder="e.g. 1,000"
                />
              </FieldRow>

              {/* computed total */}
              <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2.5">
                <span className="text-xs font-medium text-slate-500">
                  Total Annual Running Cost
                </span>
                <span className="float-right text-sm font-semibold text-slate-800">
                  {formatCurrency(currentCarRunningTotal)}
                </span>
              </div>
            </>
          )}
        </div>
      </Section>

      {/* ========== f. Car Loan Comparison ========== */}
      <Section title="Car Loan Comparison" icon={<Home size={18} />}>
        <div className="flex flex-col gap-3">
          <ToggleField
            label="Include car loan comparison"
            enabled={inputs.carLoan.enabled}
            onChange={(v) => patchCarLoan({ enabled: v })}
            icon={<Percent size={16} />}
          />

          {inputs.carLoan.enabled && (
            <FieldRow cols={3}>
              <NumberField
                label="Deposit"
                value={inputs.carLoan.deposit}
                onChange={(v) => patchCarLoan({ deposit: v })}
                currency
                placeholder="e.g. 10,000"
              />
              <NumberField
                label="Interest Rate"
                value={inputs.carLoan.interestRate}
                onChange={(v) => patchCarLoan({ interestRate: v })}
                percent
                step={0.001}
                placeholder="e.g. 6.0%"
              />
              <NumberField
                label="Monthly Fee"
                value={inputs.carLoan.monthlyFee}
                onChange={(v) => patchCarLoan({ monthlyFee: v })}
                currency
                placeholder="e.g. 25"
              />
            </FieldRow>
          )}
        </div>
      </Section>

      {/* ========== g. GST Settings ========== */}
      <Section title="GST Settings" icon={<Settings size={18} />}>
        <div className="flex flex-col gap-3">
          <ToggleField
            label="GST savings passed on to you"
            enabled={inputs.gst.gstSavingPassedOn}
            onChange={(v) => patchGst({ gstSavingPassedOn: v })}
            icon={<DollarSign size={16} />}
          />
          <p className="text-xs text-slate-400 leading-relaxed">
            When enabled, the lease provider passes GST savings on the vehicle purchase
            price through to you via reduced lease payments.
          </p>
        </div>
      </Section>
    </div>
  );
}
