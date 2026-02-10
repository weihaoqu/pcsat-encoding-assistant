import { useState } from 'react';
import { useEncoding, useEncodingDispatch } from '../EncodingContext';

const COMMON_STATE_VARS = [
  { name: 'hit1, hit2', desc: 'Track if k has been processed (bool)', category: 'sensitivity' },
  { name: 'h1, h2', desc: 'Hop counts / path lengths', category: 'robustness' },
  { name: 'j1, j2', desc: 'Inner loop counters', category: 'robustness' },
  { name: 'key1, key2', desc: 'Current key being inserted', category: 'robustness' },
  { name: 'b1, b2', desc: 'Inner loop active (bool)', category: 'robustness' },
  { name: 'bd', desc: 'Sign bit for input difference (bool)', category: 'sensitivity' },
];

const TERMINATION_OPTIONS = [
  { value: 'n', label: 'i < n', desc: 'Standard: iterate n times' },
  { value: 'n - 1', label: 'i < n-1', desc: 'One less: e.g., Kruskal edges' },
];

export default function StateConfig() {
  const config = useEncoding();
  const dispatch = useEncodingDispatch();
  const [customVar, setCustomVar] = useState('');

  const relevantVars = COMMON_STATE_VARS.filter(
    (v) => v.category === config.propertyType || v.category === 'both'
  );

  function toggleStateVar(varName) {
    const current = config.extraState;
    if (current.includes(varName)) {
      dispatch({ type: 'SET_EXTRA_STATE', value: current.filter((v) => v !== varName) });
    } else {
      dispatch({ type: 'SET_EXTRA_STATE', value: [...current, varName] });
    }
  }

  function addCustomVar() {
    if (customVar.trim() && !config.extraState.includes(customVar.trim())) {
      dispatch({ type: 'SET_EXTRA_STATE', value: [...config.extraState, customVar.trim()] });
      setCustomVar('');
    }
  }

  return (
    <div className="space-y-6">
      {/* Extra state variables */}
      <div>
        <h4 className="text-sm font-medium text-slate-300 mb-3">
          Additional State Variables
        </h4>
        <p className="text-xs text-slate-400 mb-4">
          Beyond i1, i2 (counters) and the INPUT/OUTPUT cells, what else do you need to track?
        </p>

        <div className="space-y-2">
          {relevantVars.map((v) => (
            <label
              key={v.name}
              className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                config.extraState.includes(v.name)
                  ? 'bg-violet-500/10 border border-violet-500/30'
                  : 'hover:bg-slate-700/50 border border-transparent'
              }`}
            >
              <input
                type="checkbox"
                checked={config.extraState.includes(v.name)}
                onChange={() => toggleStateVar(v.name)}
                className="accent-violet-500"
              />
              <div>
                <span className="font-mono text-sm text-slate-200">{v.name}</span>
                <span className="text-sm text-slate-400 ml-2">— {v.desc}</span>
              </div>
            </label>
          ))}
        </div>

        <div className="flex gap-2 mt-3">
          <input
            type="text"
            value={customVar}
            onChange={(e) => setCustomVar(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addCustomVar()}
            placeholder="Custom variable name"
            className="flex-1 px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500 font-mono text-sm"
          />
          <button
            onClick={addCustomVar}
            className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-500 text-sm"
          >
            Add
          </button>
        </div>

        {config.extraState.filter((v) => !relevantVars.find((rv) => rv.name === v)).length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {config.extraState
              .filter((v) => !relevantVars.find((rv) => rv.name === v))
              .map((v) => (
                <span
                  key={v}
                  className="inline-flex items-center gap-1 px-2 py-1 bg-slate-700 rounded-md text-sm font-mono"
                >
                  {v}
                  <button
                    onClick={() => toggleStateVar(v)}
                    className="text-slate-400 hover:text-red-400 ml-1"
                  >
                    ×
                  </button>
                </span>
              ))}
          </div>
        )}
      </div>

      {/* Termination */}
      <div>
        <h4 className="text-sm font-medium text-slate-300 mb-3">Loop Termination</h4>
        <div className="space-y-2">
          {TERMINATION_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                config.termination === opt.value
                  ? 'bg-violet-500/10 border border-violet-500/30'
                  : 'hover:bg-slate-700/50 border border-transparent'
              }`}
            >
              <input
                type="radio"
                name="termination"
                value={opt.value}
                checked={config.termination === opt.value}
                onChange={() => dispatch({ type: 'SET_TERMINATION', value: opt.value })}
                className="mt-1 accent-violet-500"
              />
              <div>
                <div className="font-medium text-slate-200 font-mono">{opt.label}</div>
                <div className="text-sm text-slate-400">{opt.desc}</div>
              </div>
            </label>
          ))}
          <div className="flex items-center gap-3 p-3">
            <input
              type="radio"
              name="termination"
              checked={!TERMINATION_OPTIONS.find((o) => o.value === config.termination)}
              onChange={() => dispatch({ type: 'SET_TERMINATION', value: '' })}
              className="accent-violet-500"
            />
            <div className="flex-1">
              <span className="text-sm text-slate-300">Custom: </span>
              <input
                type="text"
                value={TERMINATION_OPTIONS.find((o) => o.value === config.termination) ? '' : config.termination}
                onChange={(e) => dispatch({ type: 'SET_TERMINATION', value: e.target.value })}
                placeholder="e.g., n - 2"
                className="ml-2 px-3 py-1 bg-slate-800 border border-slate-600 rounded text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500 font-mono text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Parameters */}
      <div>
        <h4 className="text-sm font-medium text-slate-300 mb-3">Parameters</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Size variable</label>
            <input
              type="text"
              value={config.sizeVar}
              onChange={(e) => dispatch({ type: 'SET_SIZE_VAR', value: e.target.value })}
              placeholder="n"
              className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-slate-200 font-mono text-sm focus:outline-none focus:border-violet-500"
            />
          </div>
          {config.propertyType === 'robustness' && (
            <div>
              <label className="block text-xs text-slate-400 mb-1">Epsilon variable</label>
              <input
                type="text"
                value={config.epsilonVar}
                onChange={(e) => dispatch({ type: 'SET_EPSILON_VAR', value: e.target.value })}
                placeholder="eps"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-slate-200 font-mono text-sm focus:outline-none focus:border-violet-500"
              />
            </div>
          )}
          {config.propertyType === 'sensitivity' && (
            <div>
              <label className="block text-xs text-slate-400 mb-1">Bins variable (optional)</label>
              <input
                type="text"
                value={config.binsVar}
                onChange={(e) => dispatch({ type: 'SET_BINS_VAR', value: e.target.value })}
                placeholder="m"
                className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-slate-200 font-mono text-sm focus:outline-none focus:border-violet-500"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
