import { useEncoding, useEncodingDispatch } from '../EncodingContext';

const ROBUSTNESS_TYPES = [
  { value: '1-robust', label: '1-robust', desc: 'Output differs by at most ε (e.g., Insertion Sort)' },
  { value: '(n-1)-robust', label: '(N-1)-robust', desc: 'Output differs by at most (N-1)·ε (e.g., Kruskal, Dijkstra)' },
];

const SENSITIVITY_METRICS = [
  { value: 'replace', label: 'Replace metric', desc: 'Datasets differ at exactly one position (D1[k] ≠ D2[k])' },
  { value: 'add-remove', label: 'Add/Remove metric', desc: 'One dataset has one extra element (coming soon)', disabled: true },
];

export default function PropertySelector() {
  const config = useEncoding();
  const dispatch = useEncodingDispatch();

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-slate-200 mb-3">
          What property do you want to verify?
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => dispatch({ type: 'SET_PROPERTY_TYPE', value: 'robustness' })}
            className={`p-4 rounded-lg border-2 text-left transition-all ${
              config.propertyType === 'robustness'
                ? 'border-blue-500 bg-blue-500/10'
                : 'border-slate-600 bg-slate-800/50 hover:border-slate-500'
            }`}
          >
            <div className="font-semibold text-slate-200">Robustness</div>
            <div className="text-sm text-slate-400 mt-1">
              ε-bounded inputs → bounded output difference
            </div>
            <div className="text-xs text-slate-500 mt-2">
              |v<sub>k1</sub> - v<sub>k2</sub>| ≤ ε → |out1 - out2| ≤ f(n)·ε
            </div>
          </button>

          <button
            onClick={() => dispatch({ type: 'SET_PROPERTY_TYPE', value: 'sensitivity' })}
            className={`p-4 rounded-lg border-2 text-left transition-all ${
              config.propertyType === 'sensitivity'
                ? 'border-emerald-500 bg-emerald-500/10'
                : 'border-slate-600 bg-slate-800/50 hover:border-slate-500'
            }`}
          >
            <div className="font-semibold text-slate-200">Sensitivity</div>
            <div className="text-sm text-slate-400 mt-1">
              Neighboring datasets → bounded L1 difference
            </div>
            <div className="text-xs text-slate-500 mt-2">
              D1 ≈ D2 → ||out1 - out2||₁ ≤ S
            </div>
          </button>
        </div>
      </div>

      {config.propertyType === 'robustness' && (
        <div className="pl-4 border-l-2 border-blue-500/30">
          <h4 className="text-sm font-medium text-slate-300 mb-2">Robustness Type</h4>
          <div className="space-y-2">
            {ROBUSTNESS_TYPES.map((t) => (
              <label
                key={t.value}
                className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                  config.robustnessType === t.value
                    ? 'bg-blue-500/10 border border-blue-500/30'
                    : 'hover:bg-slate-700/50 border border-transparent'
                }`}
              >
                <input
                  type="radio"
                  name="robustnessType"
                  value={t.value}
                  checked={config.robustnessType === t.value}
                  onChange={() => dispatch({ type: 'SET_ROBUSTNESS_TYPE', value: t.value })}
                  className="mt-1 accent-blue-500"
                />
                <div>
                  <div className="font-medium text-slate-200">{t.label}</div>
                  <div className="text-sm text-slate-400">{t.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </div>
      )}

      {config.propertyType === 'sensitivity' && (
        <div className="pl-4 border-l-2 border-emerald-500/30">
          <h4 className="text-sm font-medium text-slate-300 mb-2">Sensitivity Metric</h4>
          <div className="space-y-2">
            {SENSITIVITY_METRICS.map((t) => (
              <label
                key={t.value}
                className={`flex items-start gap-3 p-3 rounded-lg transition-all ${
                  t.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                } ${
                  config.sensitivityMetric === t.value
                    ? 'bg-emerald-500/10 border border-emerald-500/30'
                    : 'hover:bg-slate-700/50 border border-transparent'
                }`}
              >
                <input
                  type="radio"
                  name="sensitivityMetric"
                  value={t.value}
                  checked={config.sensitivityMetric === t.value}
                  onChange={() => !t.disabled && dispatch({ type: 'SET_SENSITIVITY_METRIC', value: t.value })}
                  disabled={t.disabled}
                  className="mt-1 accent-emerald-500"
                />
                <div>
                  <div className="font-medium text-slate-200">{t.label}</div>
                  <div className="text-sm text-slate-400">{t.desc}</div>
                </div>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
