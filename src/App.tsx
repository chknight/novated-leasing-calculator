import { useState, useMemo, useEffect } from 'react';
import { CalculatorInputs, DEFAULT_INPUTS } from './types';
import { calculate } from './engine';
import InputPanel from './components/InputPanel';
import ResultsPanel from './components/ResultsPanel';
import ChartsPanel from './components/ChartsPanel';
import { Car, Calculator } from 'lucide-react';

export default function App() {
  const [inputs, setInputs] = useState<CalculatorInputs>(() => {
    try {
      const saved = localStorage.getItem('nl-calc-inputs');
      return saved ? JSON.parse(saved) : DEFAULT_INPUTS;
    } catch { return DEFAULT_INPUTS; }
  });

  useEffect(() => {
    localStorage.setItem('nl-calc-inputs', JSON.stringify(inputs));
  }, [inputs]);

  const results = useMemo(() => calculate(inputs), [inputs]);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
          <div className="bg-blue-600 text-white p-2 rounded-lg">
            <Calculator size={24} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-gray-900">Novated Lease Calculator</h1>
            <p className="text-xs text-gray-500">Compare EV & ICE vehicle financing options</p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Input Panel */}
          <div className="lg:col-span-4">
            <InputPanel inputs={inputs} onChange={setInputs} />
          </div>

          {/* Results */}
          <div className="lg:col-span-8">
            <ResultsPanel results={results} vehicleType={inputs.vehicleType} />
            
            {results && (
              <div className="mt-6">
                <ChartsPanel results={results} />
              </div>
            )}

            {/* Disclaimer */}
            <div className="mt-6 bg-amber-50 border border-amber-200 rounded-lg p-4 text-xs text-amber-700">
              <p className="font-semibold mb-1">Disclaimer</p>
              <p>This calculator provides estimates only based on the input parameters and current Australian tax rules. Actual figures may vary based on your specific NL provider, employer payroll practices, state regulations, and individual circumstances. Always consult a qualified financial advisor before making decisions.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
