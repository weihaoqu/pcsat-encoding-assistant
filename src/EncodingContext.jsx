import { createContext, useContext, useReducer } from 'react';
import { DEFAULT_CONFIG } from './data/defaults';

const EncodingContext = createContext(null);
const EncodingDispatchContext = createContext(null);

function encodingReducer(state, action) {
  switch (action.type) {
    case 'SET_PROPERTY_TYPE':
      return {
        ...state,
        propertyType: action.value,
        robustnessType: '',
        sensitivityMetric: '',
        missEffect: action.value === 'sensitivity' ? 'zero' : '',
      };
    case 'SET_ROBUSTNESS_TYPE':
      return { ...state, robustnessType: action.value };
    case 'SET_SENSITIVITY_METRIC':
      return { ...state, sensitivityMetric: action.value };
    case 'SET_ALGORITHM':
      return {
        ...state,
        algorithmName: action.name,
        algorithmCode: action.code,
      };
    case 'SET_INPUT_CELL':
      return {
        ...state,
        inputCell: { ...state.inputCell, ...action.value },
      };
    case 'SET_OUTPUT_CELL':
      return {
        ...state,
        outputCell: { ...state.outputCell, ...action.value },
      };
    case 'SET_HIT_EFFECT':
      return { ...state, hitEffect: action.value };
    case 'SET_MISS_EFFECT':
      return { ...state, missEffect: action.value };
    case 'SET_EXTRA_STATE':
      return { ...state, extraState: action.value };
    case 'SET_TERMINATION':
      return { ...state, termination: action.value };
    case 'SET_SIZE_VAR':
      return { ...state, sizeVar: action.value };
    case 'SET_EPSILON_VAR':
      return { ...state, epsilonVar: action.value };
    case 'SET_BINS_VAR':
      return { ...state, binsVar: action.value };
    case 'LOAD_EXAMPLE':
      return { ...state, ...action.value };
    case 'RESET':
      return { ...DEFAULT_CONFIG };
    case 'SET_FIELD':
      return { ...state, [action.field]: action.value };
    default:
      return state;
  }
}

export function EncodingProvider({ children }) {
  const [config, dispatch] = useReducer(encodingReducer, DEFAULT_CONFIG);

  return (
    <EncodingContext.Provider value={config}>
      <EncodingDispatchContext.Provider value={dispatch}>
        {children}
      </EncodingDispatchContext.Provider>
    </EncodingContext.Provider>
  );
}

export function useEncoding() {
  return useContext(EncodingContext);
}

export function useEncodingDispatch() {
  return useContext(EncodingDispatchContext);
}
