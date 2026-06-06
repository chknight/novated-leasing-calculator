import { CalculationResults } from '../types';
import { formatCurrency, formatPercent } from '../engine';
import { TrendingUp, TrendingDown, DollarSign, Battery, Calendar, AlertTriangle } from 'lucide-react';

interface Props { results: CalculationResults | null; vehicleType: 'EV' | 'ICE'; }

function MetricCard({ label, value, color }: { label: string; value: string; color?: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className={'text-xl font-bold ' + (color || 'text-gray-900')}>{value}</p>
    </div>
  );
}

export default function ResultsPanel({ results, vehicleType }: Props) {
  if (!results) return null;
  const r = results;

  const bestScenario = Object.values(r.scenarios).reduce((best, s) =>
    s.netPosition > best.netPosition ? s : best
  );

  return (
    <div className="space-y-6">
      <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
        <TrendingUp size={20} className="text-blue-600" /> Results Summary
      </h2>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <MetricCard label="Total Lease (Post-Tax)" value={formatCurrency(r.totalPostTaxImpact)} color="text-red-600" />
        <MetricCard label="Residual Value" value={formatCurrency(r.residualValuePayable)} color="text-orange-600" />
        <MetricCard label="Tax Saved" value={formatCurrency(r.totalPreTaxSacrifice - r.totalPostTaxImpact)} color="text-green-600" />
        <MetricCard label="Fortnightly Impact" value={formatCurrency(r.totalPostTaxImpact / (r.fortnights || 1))} color="text-blue-600" />
      </div>

      {/* Summary Comparison Table */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center gap-2">
          <DollarSign size={16} className="text-blue-600" />
          <h3 className="text-sm font-semibold text-gray-700">Scenario Comparison (@ End of Lease)</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="text-left px-4 py-2 font-medium text-gray-600">Metric</th>
                {Object.values(r.scenarios).map((s) => (
                  <th key={s.label} className={'text-right px-4 py-2 font-medium ' + (s === bestScenario ? 'text-blue-600' : 'text-gray-600')}>
                    {s.label} {s === bestScenario && <span className="ml-1 text-xs bg-blue-600 text-white px-1.5 py-0.5 rounded-full">Best</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                { label: 'Extra Cash From Sale', key: 'extraCashFromSale' },
                { label: 'Upfront Cost', key: 'upfrontCost' },
                { label: 'State Rebate', key: 'stateRebate' },
                { label: 'Lease / Loan Payments', key: 'leaseLoanPayments' },
                { label: 'Running Costs', key: 'runningCosts' },
                ...(vehicleType === 'EV' ? [{ label: 'Charging Delta', key: 'chargingDelta' }] : []),
                { label: 'Residual Value', key: 'residualValue' },
              ].map((row) => (
                <tr key={row.key} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-4 py-2 text-gray-600">{row.label}</td>
                  {Object.values(r.scenarios).map((s) => {
                    const val = (s as any)[row.key] as number;
                    return (
                      <td key={s.label} className={'text-right px-4 py-2 font-mono ' + (val >= 0 ? 'text-green-600' : 'text-red-600')}>
                        {formatCurrency(val)}
                      </td>
                    );
                  })}
                </tr>
              ))}
              <tr className="border-t-2 border-gray-300 font-bold">
                <td className="px-4 py-3 text-gray-800">= Total Cash Flow</td>
                {Object.values(r.scenarios).map((s) => (
                  <td key={s.label} className={'text-right px-4 py-3 font-mono ' + (s.totalCashFlow >= 0 ? 'text-green-600' : 'text-red-600')}>
                    {formatCurrency(s.totalCashFlow)}
                  </td>
                ))}
              </tr>
              <tr className="border-b border-gray-200">
                <td className="px-4 py-2 text-gray-600">Car Asset Value</td>
                {Object.values(r.scenarios).map((s) => (
                  <td key={s.label} className="text-right px-4 py-2 font-mono text-green-600">{formatCurrency(s.carAssetValue)}</td>
                ))}
              </tr>
              <tr className="border-b border-gray-200">
                <td className="px-4 py-2 text-gray-600">Home Loan Interest</td>
                {Object.values(r.scenarios).map((s) => (
                  <td key={s.label} className={'text-right px-4 py-2 font-mono ' + (s.additionalHomeLoanInterest >= 0 ? 'text-green-600' : 'text-red-600')}>
                    {formatCurrency(s.additionalHomeLoanInterest)}
                  </td>
                ))}
              </tr>
              <tr className="border-t-2 border-blue-500 bg-blue-50">
                <td className="px-4 py-3 text-gray-800 font-bold">Net Position</td>
                {Object.values(r.scenarios).map((s) => (
                  <td key={s.label} className={'text-right px-4 py-3 font-mono text-lg font-bold ' + (s.netPosition >= 0 ? 'text-green-600' : 'text-red-600')}>
                    {formatCurrency(s.netPosition)}
                    {s === bestScenario && <TrendingUp size={16} className="inline ml-1 text-blue-600" />}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Electricity Details (EV only) */}
      {r.electricity && (
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3"><Battery size={16} className="text-green-600" /><h3 className="text-sm font-semibold text-gray-700">Electricity Details</h3></div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            <div><span className="text-gray-500">kWh/year:</span><p className="font-mono font-semibold">{r.electricity.kwhPerYear.toFixed(0)} kWh</p></div>
            <div><span className="text-gray-500">Actual Cost:</span><p className="font-mono font-semibold text-red-600">{formatCurrency(r.electricity.actualChargingCost)}/yr</p></div>
            <div><span className="text-gray-500">ATO Claim (0.042/km):</span><p className="font-mono font-semibold text-green-600">{formatCurrency(r.electricity.atoClaimMethod)}/yr</p></div>
            <div><span className="text-gray-500">Charging Delta:</span><p className={'font-mono font-semibold ' + (r.electricity.chargingDelta >= 0 ? 'text-green-600' : 'text-red-600')}>{formatCurrency(r.electricity.chargingDelta)}/yr</p></div>
          </div>
        </div>
      )}

      {/* FY Breakdown */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center gap-2">
          <Calendar size={16} className="text-blue-600" /><h3 className="text-sm font-semibold text-gray-700">Year-by-Year Breakdown</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left px-3 py-2 text-gray-600">FY</th>
              <th className="text-right px-3 py-2 text-gray-600">Original Income</th>
              <th className="text-right px-3 py-2 text-gray-600">Original Tax</th>
              <th className="text-right px-3 py-2 text-gray-600">Post-NL Income</th>
              <th className="text-right px-3 py-2 text-gray-600">Post-NL Tax</th>
              <th className="text-right px-3 py-2 text-gray-600">Take-Home Impact/pay</th>
            </tr></thead>
            <tbody>
              {r.fyBreakdowns.map((fy) => (
                <tr key={fy.fy} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-3 py-2 font-medium">{fy.fy}</td>
                  <td className="text-right px-3 py-2 font-mono">{formatCurrency(fy.originalIncome)}</td>
                  <td className="text-right px-3 py-2 font-mono text-red-600">{formatCurrency(fy.originalTax)}</td>
                  <td className="text-right px-3 py-2 font-mono">{formatCurrency(fy.postNLIncome)}</td>
                  <td className="text-right px-3 py-2 font-mono text-red-600">{formatCurrency(fy.postNLTax)}</td>
                  <td className="text-right px-3 py-2 font-mono text-blue-600">{fy.takeHomeImpactPerPay > 0 ? formatCurrency(fy.takeHomeImpactPerPay) : '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjusted Taxable Income */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
        <div className="px-4 py-3 bg-gray-50 border-b border-gray-200 flex items-center gap-2">
          <AlertTriangle size={16} className="text-amber-600" /><h3 className="text-sm font-semibold text-gray-700">Adjusted Taxable Income</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr className="border-b border-gray-200 bg-gray-50">
              <th className="text-left px-3 py-2 text-gray-600">FY</th>
              <th className="text-right px-3 py-2 text-gray-600">Post-NL Income</th>
              <th className="text-right px-3 py-2 text-gray-600">Reportable FBT</th>
              <th className="text-right px-3 py-2 text-gray-600">Adjusted Taxable Income</th>
            </tr></thead>
            <tbody>
              {r.adjustedTaxableIncome.map((row) => (
                <tr key={row.fy} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="px-3 py-2 font-medium">{row.fy}</td>
                  <td className="text-right px-3 py-2 font-mono">{formatCurrency(row.taxableIncomePostNL)}</td>
                  <td className="text-right px-3 py-2 font-mono text-amber-600">{formatCurrency(row.reportableFBT)}</td>
                  <td className="text-right px-3 py-2 font-mono font-semibold">{formatCurrency(row.adjustedTaxableIncome)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2 text-xs text-gray-500 bg-gray-50">
          Adjusted Taxable Income affects Child Care Subsidy, Medicare Levy Surcharge, and other means-tested benefits.
        </div>
      </div>

      {/* Super Impact */}
      {r.superImpact.length > 0 && (
        <div className="bg-white border border-amber-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3"><AlertTriangle size={16} className="text-amber-600" /><h3 className="text-sm font-semibold text-amber-700">Super Guarantee Impact</h3></div>
          <p className="text-xs text-amber-600 mb-3">Your employer calculates Super Guarantee on post-NL income. This means you lose SG contributions.</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
            {r.superImpact.map((si) => (
              <div key={si.fy}><span className="text-gray-500">FY {si.fy}:</span><p className="font-mono font-semibold text-red-600">{formatCurrency(si.lossInSG)}</p></div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
