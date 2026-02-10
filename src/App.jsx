import { useState } from 'react';
import { EncodingProvider, useEncoding, useEncodingDispatch } from './EncodingContext';
import PropertySelector from './components/PropertySelector';
import AlgorithmInput from './components/AlgorithmInput';
import CellDefiner from './components/CellDefiner';
import EffectConfigurator from './components/EffectConfigurator';
import StateConfig from './components/StateConfig';
import CodePreview from './components/CodePreview';

const STEPS = [
  { id: 1, title: 'Property', desc: 'Select property type' },
  { id: 2, title: 'Algorithm', desc: 'Describe algorithm' },
  { id: 3, title: 'Cells', desc: 'Define distinguished cells' },
  { id: 4, title: 'Effects', desc: 'Configure HIT/MISS' },
  { id: 5, title: 'State', desc: 'Additional state' },
  { id: 6, title: 'Generate', desc: 'Review & export' },
];

function WizardContent() {
  const [currentStep, setCurrentStep] = useState(1);
  const config = useEncoding();
  const dispatch = useEncodingDispatch();

  function canProceed() {
    switch (currentStep) {
      case 1:
        return config.propertyType && (
          (config.propertyType === 'robustness' && config.robustnessType) ||
          (config.propertyType === 'sensitivity' && config.sensitivityMetric)
        );
      case 2:
        return config.algorithmName;
      case 3:
        return config.inputCell.val1 && config.outputCell.val1 && config.outputCell.bound;
      case 4:
        return config.hitEffect && config.missEffect;
      case 5:
        return config.termination;
      default:
        return true;
    }
  }

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Header */}
      <header className="border-b border-slate-700 bg-slate-900/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-slate-100">PCSAT Encoding Assistant</h1>
              <p className="text-sm text-slate-400">Relational Cell Morphing Encoder</p>
            </div>
            <button
              onClick={() => {
                dispatch({ type: 'RESET' });
                setCurrentStep(1);
              }}
              className="px-3 py-1.5 text-sm text-slate-400 hover:text-slate-200 border border-slate-600 rounded-lg hover:border-slate-500 transition-all"
            >
              Reset
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Step indicator */}
        <nav className="mb-8">
          <div className="flex items-center gap-1">
            {STEPS.map((step, i) => (
              <div key={step.id} className="flex items-center flex-1">
                <button
                  onClick={() => setCurrentStep(step.id)}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all w-full ${
                    currentStep === step.id
                      ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                      : step.id < currentStep
                      ? 'text-emerald-400 hover:bg-slate-800'
                      : 'text-slate-500 hover:bg-slate-800'
                  }`}
                >
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                    currentStep === step.id
                      ? 'bg-blue-600 text-white'
                      : step.id < currentStep
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-700 text-slate-400'
                  }`}>
                    {step.id < currentStep ? '\u2713' : step.id}
                  </span>
                  <div className="hidden md:block text-left">
                    <div className="font-medium">{step.title}</div>
                    <div className="text-xs opacity-60">{step.desc}</div>
                  </div>
                </button>
                {i < STEPS.length - 1 && (
                  <div className={`w-4 h-px flex-shrink-0 ${
                    step.id < currentStep ? 'bg-emerald-600' : 'bg-slate-700'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </nav>

        {/* Main content */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Step content */}
          <div className="lg:col-span-3">
            <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-6">
              <h2 className="text-lg font-semibold text-slate-200 mb-1">
                Step {currentStep}: {STEPS[currentStep - 1].title}
              </h2>
              <p className="text-sm text-slate-400 mb-6">{STEPS[currentStep - 1].desc}</p>

              {currentStep === 1 && <PropertySelector />}
              {currentStep === 2 && <AlgorithmInput />}
              {currentStep === 3 && <CellDefiner />}
              {currentStep === 4 && <EffectConfigurator />}
              {currentStep === 5 && <StateConfig />}
              {currentStep === 6 && <CodePreview />}

              {/* Navigation */}
              <div className="flex justify-between mt-8 pt-4 border-t border-slate-700">
                <button
                  onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                  disabled={currentStep === 1}
                  className="px-4 py-2 text-sm text-slate-400 hover:text-slate-200 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  Back
                </button>
                {currentStep < 6 && (
                  <button
                    onClick={() => setCurrentStep(currentStep + 1)}
                    disabled={!canProceed()}
                    className="px-6 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-500 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  >
                    Next
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Live preview sidebar */}
          <div className="lg:col-span-2">
            <div className="sticky top-24">
              <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-slate-300 mb-3">Live Preview</h3>
                <CodePreview />
              </div>

              {/* Config summary */}
              <div className="mt-4 bg-slate-800/50 border border-slate-700 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-slate-300 mb-3">Configuration</h3>
                <dl className="space-y-2 text-xs">
                  {config.propertyType && (
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Property</dt>
                      <dd className="text-slate-300 font-mono">
                        {config.propertyType === 'robustness' ? config.robustnessType : config.sensitivityMetric}
                      </dd>
                    </div>
                  )}
                  {config.algorithmName && (
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Algorithm</dt>
                      <dd className="text-slate-300">{config.algorithmName}</dd>
                    </div>
                  )}
                  {config.inputCell.val1 && (
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Input Cell</dt>
                      <dd className="text-slate-300 font-mono">
                        {config.inputCell.index}, {config.inputCell.val1}, {config.inputCell.val2}
                      </dd>
                    </div>
                  )}
                  {config.outputCell.val1 && (
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Output Cell</dt>
                      <dd className="text-slate-300 font-mono">
                        {config.outputCell.val1}{config.outputCell.val2 ? ', ' + config.outputCell.val2 : ''}
                      </dd>
                    </div>
                  )}
                  {config.outputCell.bound && (
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Bound</dt>
                      <dd className="text-slate-300 font-mono">{config.outputCell.bound}</dd>
                    </div>
                  )}
                  {config.missEffect && (
                    <div className="flex justify-between">
                      <dt className="text-slate-500">MISS Effect</dt>
                      <dd className="text-slate-300">{config.missEffect}</dd>
                    </div>
                  )}
                  {config.termination && (
                    <div className="flex justify-between">
                      <dt className="text-slate-500">Termination</dt>
                      <dd className="text-slate-300 font-mono">i &lt; {config.termination}</dd>
                    </div>
                  )}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <EncodingProvider>
      <WizardContent />
    </EncodingProvider>
  );
}
