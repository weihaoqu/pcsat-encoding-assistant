import { generateInit } from './initGenerator';
import { generateTF, generateFT, generateTT } from './transitionGenerator';
import { generateScheduler } from './schedulerGenerator';
import { generateGoal } from './goalGenerator';

export function generateFullEncoding(config) {
  if (!config.propertyType || !config.inputCell.val1 || !config.outputCell.val1) {
    return '(* Please fill in all required fields to generate encoding *)';
  }

  const parts = [];

  // Header comment
  parts.push(generateHeader(config));
  parts.push('');

  // Initialization
  parts.push(generateInit(config));
  parts.push('');

  // TF Transition
  parts.push(generateTF(config));
  parts.push('');

  // FT Transition
  parts.push(generateFT(config));
  parts.push('');

  // TT Transition
  parts.push(generateTT(config));
  parts.push('');

  // Scheduler
  parts.push(generateScheduler(config));
  parts.push('');

  // Goal
  parts.push(generateGoal(config));

  return parts.join('\n');
}

function generateHeader(config) {
  const { algorithmName, algorithmCode, propertyType, robustnessType, sensitivityMetric, inputCell, outputCell } = config;

  let propertyLabel = '';
  if (propertyType === 'robustness') {
    propertyLabel = robustnessType || 'robustness';
  } else {
    propertyLabel = `L1 Sensitivity (${sensitivityMetric || 'replace'})`;
  }

  let lines = [];

  if (algorithmCode) {
    lines.push(`(*`);
    algorithmCode.split('\n').forEach((l) => lines.push(l));
    lines.push(`*)`);
    lines.push(``);
  }

  lines.push(`(*`);
  lines.push(`PROPERTY: ${propertyLabel}`);
  lines.push(``);
  lines.push(`TWO DISTINGUISHED CELLS:`);
  lines.push(`1. INPUT CELL: ${inputCell.index}, ${inputCell.val1}, ${inputCell.val2}`);
  lines.push(`   - Precondition: ${inputCell.precondition || 'N/A'}`);
  lines.push(`   - NEVER CHANGE`);
  lines.push(``);
  lines.push(`2. OUTPUT CELL: ${outputCell.val1}${outputCell.val2 ? ', ' + outputCell.val2 : ''}`);
  lines.push(`   - Bound: ${outputCell.bound || 'N/A'}`);
  lines.push(`   - CAN CHANGE`);
  lines.push(`*)`);

  return lines.join('\n');
}
