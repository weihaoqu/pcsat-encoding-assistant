import { useEncoding, useEncodingDispatch } from '../EncodingContext';

function FieldRow({ label, value, onChange, placeholder, hint }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-300 mb-1">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono text-sm"
      />
      {hint && <p className="text-xs text-slate-500 mt-1">{hint}</p>}
    </div>
  );
}

export default function CellDefiner() {
  const config = useEncoding();
  const dispatch = useEncodingDispatch();

  const isRobustness = config.propertyType === 'robustness';
  const isSensitivity = config.propertyType === 'sensitivity';

  return (
    <div className="space-y-8">
      {/* INPUT CELL */}
      <div className="p-4 rounded-lg border border-amber-500/30 bg-amber-500/5">
        <h4 className="text-sm font-semibold text-amber-400 uppercase tracking-wide mb-4">
          Input Cell — What differs between inputs
        </h4>
        <p className="text-xs text-slate-400 mb-4">
          These values are universally quantified and NEVER change during execution.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FieldRow
            label="Index variable"
            value={config.inputCell.index}
            onChange={(v) => dispatch({ type: 'SET_INPUT_CELL', value: { index: v } })}
            placeholder="k"
            hint="Symbolic index of the distinguished cell"
          />
          <FieldRow
            label="Value in run 1"
            value={config.inputCell.val1}
            onChange={(v) => dispatch({ type: 'SET_INPUT_CELL', value: { val1: v } })}
            placeholder={isRobustness ? 'wk1' : 'dk1'}
            hint="Value at index k in first run"
          />
          <FieldRow
            label="Value in run 2"
            value={config.inputCell.val2}
            onChange={(v) => dispatch({ type: 'SET_INPUT_CELL', value: { val2: v } })}
            placeholder={isRobustness ? 'wk2' : 'dk2'}
            hint="Value at index k in second run"
          />
          {isRobustness && (
            <FieldRow
              label="Sign bit"
              value={config.inputCell.signBit}
              onChange={(v) => dispatch({ type: 'SET_INPUT_CELL', value: { signBit: v } })}
              placeholder="bk"
              hint="Boolean for |val1 - val2| direction"
            />
          )}
        </div>
        <div className="mt-4">
          <FieldRow
            label="Precondition"
            value={config.inputCell.precondition}
            onChange={(v) => dispatch({ type: 'SET_INPUT_CELL', value: { precondition: v } })}
            placeholder={isRobustness ? '|wk1 - wk2| ≤ ε' : 'D1 and D2 differ only at position k'}
            hint="Constraint on input cell values"
          />
        </div>
      </div>

      {/* OUTPUT CELL */}
      <div className="p-4 rounded-lg border border-cyan-500/30 bg-cyan-500/5">
        <h4 className="text-sm font-semibold text-cyan-400 uppercase tracking-wide mb-4">
          Output Cell — What to bound
        </h4>
        <p className="text-xs text-slate-400 mb-4">
          These values CAN change during execution. The goal is to bound their difference.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FieldRow
            label="Value in run 1"
            value={config.outputCell.val1}
            onChange={(v) => dispatch({ type: 'SET_OUTPUT_CELL', value: { val1: v } })}
            placeholder={isRobustness ? 'c1' : 'l1'}
            hint={isSensitivity ? 'L1 difference tracker' : 'Output value in run 1'}
          />
          {isRobustness && (
            <FieldRow
              label="Value in run 2"
              value={config.outputCell.val2}
              onChange={(v) => dispatch({ type: 'SET_OUTPUT_CELL', value: { val2: v } })}
              placeholder="c2"
              hint="Output value in run 2"
            />
          )}
          {isRobustness && (
            <FieldRow
              label="Sign bit"
              value={config.outputCell.signBit}
              onChange={(v) => dispatch({ type: 'SET_OUTPUT_CELL', value: { signBit: v } })}
              placeholder="bc"
              hint="Boolean for output difference direction"
            />
          )}
          <FieldRow
            label="Bound"
            value={config.outputCell.bound}
            onChange={(v) => dispatch({ type: 'SET_OUTPUT_CELL', value: { bound: v } })}
            placeholder={isRobustness ? '(n-1)*eps' : '2'}
            hint="Maximum allowed difference"
          />
        </div>
      </div>
    </div>
  );
}
