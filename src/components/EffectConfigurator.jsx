import { useEncoding, useEncodingDispatch } from '../EncodingContext';

const MISS_EFFECT_OPTIONS = {
  robustness: [
    { value: 'bounded', label: 'Bounded by ε', desc: 'Unknown value, but contribution bounded by epsilon clause' },
    { value: 'preserve', label: 'Preserve value', desc: 'Value at k is preserved (only moved, e.g., sorting)' },
  ],
  sensitivity: [
    { value: 'zero', label: 'Exactly 0 change', desc: 'Same value in both runs → no contribution (replace metric)' },
  ],
};

export default function EffectConfigurator() {
  const config = useEncoding();
  const dispatch = useEncodingDispatch();

  const missOptions = MISS_EFFECT_OPTIONS[config.propertyType] || [];

  return (
    <div className="space-y-8">
      {/* HIT EFFECT */}
      <div className="p-4 rounded-lg border border-green-500/30 bg-green-500/5">
        <h4 className="text-sm font-semibold text-green-400 uppercase tracking-wide mb-2">
          HIT Effect — When i = k (accessing distinguished cell)
        </h4>
        <p className="text-xs text-slate-400 mb-4">
          Use the explicit values ({config.inputCell.val1 || 'val1'}, {config.inputCell.val2 || 'val2'}) in formulas.
          This is where you specify what happens when the loop processes the distinguished element.
        </p>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">
            HIT formula (run 1)
          </label>
          <textarea
            value={config.hitEffect}
            onChange={(e) => dispatch({ type: 'SET_HIT_EFFECT', value: e.target.value })}
            rows={3}
            placeholder={
              config.propertyType === 'robustness'
                ? `e.g., c1' = c1 + wk1`
                : `e.g., l1' = l1 + 1 if dk1 <> dk2`
            }
            className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-green-500 font-mono text-sm"
          />
          <p className="text-xs text-slate-500 mt-1">
            Describe the effect using PCSAT syntax. Use primed variables for next state.
          </p>
        </div>
      </div>

      {/* MISS EFFECT */}
      <div className="p-4 rounded-lg border border-orange-500/30 bg-orange-500/5">
        <h4 className="text-sm font-semibold text-orange-400 uppercase tracking-wide mb-2">
          MISS Effect — When i ≠ k (accessing other cells)
        </h4>
        <p className="text-xs text-slate-400 mb-4">
          Values at other positions are unknown/abstracted. How does the output change?
        </p>

        <div className="space-y-2">
          {missOptions.map((opt) => (
            <label
              key={opt.value}
              className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-all ${
                config.missEffect === opt.value
                  ? 'bg-orange-500/10 border border-orange-500/30'
                  : 'hover:bg-slate-700/50 border border-transparent'
              }`}
            >
              <input
                type="radio"
                name="missEffect"
                value={opt.value}
                checked={config.missEffect === opt.value}
                onChange={() => dispatch({ type: 'SET_MISS_EFFECT', value: opt.value })}
                className="mt-1 accent-orange-500"
              />
              <div>
                <div className="font-medium text-slate-200">{opt.label}</div>
                <div className="text-sm text-slate-400">{opt.desc}</div>
              </div>
            </label>
          ))}

          <label
            className={`flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-all ${
              !['bounded', 'preserve', 'zero'].includes(config.missEffect) && config.missEffect
                ? 'bg-orange-500/10 border border-orange-500/30'
                : 'hover:bg-slate-700/50 border border-transparent'
            }`}
          >
            <input
              type="radio"
              name="missEffect"
              value="custom"
              checked={!['bounded', 'preserve', 'zero', ''].includes(config.missEffect)}
              onChange={() => dispatch({ type: 'SET_MISS_EFFECT', value: 'custom: ' })}
              className="mt-1 accent-orange-500"
            />
            <div className="flex-1">
              <div className="font-medium text-slate-200">Custom</div>
              {!['bounded', 'preserve', 'zero', ''].includes(config.missEffect) && (
                <input
                  type="text"
                  value={config.missEffect.replace('custom: ', '')}
                  onChange={(e) => dispatch({ type: 'SET_MISS_EFFECT', value: 'custom: ' + e.target.value })}
                  placeholder="Custom MISS formula"
                  className="mt-2 w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-orange-500 font-mono text-sm"
                />
              )}
            </div>
          </label>
        </div>
      </div>
    </div>
  );
}
