import { CalculationResults } from '../types';
import { formatCurrency } from '../engine';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface Props { results: CalculationResults | null; }

export default function ChartsPanel({ results }: Props) {
  if (!results) return null;

  const chartData = Object.values(results.scenarios).map((s) => ({
    name: s.label.split(' — ').pop() || s.label,
    'Cash Flow': Math.round(s.totalCashFlow),
    'Asset Value': Math.round(s.carAssetValue),
    'Home Loan Interest': Math.round(s.additionalHomeLoanInterest),
    'Net Position': Math.round(s.netPosition),
  }));

  const fyChartData = results.fyBreakdowns.map((fy) => ({
    name: String(fy.fy),
    'Original Tax': Math.round(fy.originalTax),
    'Post-NL Tax': Math.round(fy.postNLTax),
    'Tax Saved': Math.round(fy.originalTax - fy.postNLTax),
  }));

  return (
    <div className="space-y-6">
      {chartData.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Net Position Comparison</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => '$' + (v / 1000).toFixed(0) + 'k'} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Legend />
              <Bar dataKey="Cash Flow" fill="#ef4444" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Asset Value" fill="#22c55e" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Home Loan Interest" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {fyChartData.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Tax Comparison by Financial Year</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={fyChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => '$' + (v / 1000).toFixed(0) + 'k'} />
              <Tooltip formatter={(v: number) => formatCurrency(v)} />
              <Legend />
              <Bar dataKey="Original Tax" fill="#94a3b8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Post-NL Tax" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="Tax Saved" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
