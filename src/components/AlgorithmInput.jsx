import { useEncoding, useEncodingDispatch } from '../EncodingContext';
import examplesData from '../data/examples.json';

export default function AlgorithmInput() {
  const config = useEncoding();
  const dispatch = useEncodingDispatch();

  const filteredExamples = examplesData.examples.filter(
    (ex) => ex.category === config.propertyType
  );

  function loadExample(exampleId) {
    const ex = examplesData.examples.find((e) => e.id === exampleId);
    if (!ex) return;

    dispatch({
      type: 'LOAD_EXAMPLE',
      value: {
        algorithmName: ex.name,
        algorithmCode: ex.algorithm,
        inputCell: {
          index: ex.inputCell.index,
          val1: ex.inputCell.val1,
          val2: ex.inputCell.val2,
          signBit: ex.inputCell.signBit || '',
          precondition: ex.inputCell.precondition,
        },
        outputCell: {
          val1: ex.outputCell.val1,
          val2: ex.outputCell.val2 || '',
          signBit: ex.outputCell.signBit || '',
          bound: ex.outputCell.bound,
        },
        hitEffect: ex.hitEffect.formula,
        missEffect: ex.missEffect.type,
        extraState: ex.stateVariables
          .filter((sv) => sv.changes && !['i1, i2'].includes(sv.name))
          .map((sv) => sv.name),
        termination: ex.termination,
        sizeVar: 'n',
        epsilonVar: ex.parameters.includes('eps') ? 'eps' : '',
        binsVar: ex.parameters.includes('m') ? 'm' : '',
        robustnessType: ex.propertyType === '1-robust' || ex.propertyType === '(n-1)-robust' ? ex.propertyType : '',
        sensitivityMetric: ex.sensitivityMetric || '',
      },
    });
  }

  return (
    <div className="space-y-6">
      {filteredExamples.length > 0 && (
        <div>
          <h4 className="text-sm font-medium text-slate-300 mb-2">Load Example</h4>
          <div className="flex flex-wrap gap-2">
            {filteredExamples.map((ex) => (
              <button
                key={ex.id}
                onClick={() => loadExample(ex.id)}
                className={`px-3 py-1.5 rounded-md text-sm transition-all ${
                  config.algorithmName === ex.name
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                }`}
              >
                {ex.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">
          Algorithm Name
        </label>
        <input
          type="text"
          value={config.algorithmName}
          onChange={(e) =>
            dispatch({ type: 'SET_ALGORITHM', name: e.target.value, code: config.algorithmCode })
          }
          placeholder="e.g., Kruskal MST"
          className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-slate-300 mb-1">
          Pseudocode
        </label>
        <textarea
          value={config.algorithmCode}
          onChange={(e) =>
            dispatch({ type: 'SET_ALGORITHM', name: config.algorithmName, code: e.target.value })
          }
          rows={8}
          placeholder={`e.g.,\nKruskal(G: graph, n: vertices)\n    T := {}, cost := 0\n    for each edge (u,v) in sorted order:\n        if Find(u) != Find(v):\n            T := T + {(u,v)}\n            cost := cost + G[u,v]\n    return cost`}
          className="w-full px-3 py-2 bg-slate-800 border border-slate-600 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono text-sm"
        />
      </div>
    </div>
  );
}
