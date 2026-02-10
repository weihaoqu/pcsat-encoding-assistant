import { buildStateVarList } from './initGenerator';

export function generateGoal(config) {
  const { propertyType, outputCell, termination } = config;
  const isRobustness = propertyType === 'robustness';
  const stateVars = buildStateVarList(config);
  const bound = outputCell.bound;

  let lines = [];

  lines.push(`(* Goal: Violation should be UNSAT *)`);

  if (isRobustness) {
    lines.push(`${outputCell.val1} - ${outputCell.val2} > ${bound} or ${outputCell.val2} - ${outputCell.val1} > ${bound} :-`);
  } else {
    lines.push(`${outputCell.val1} > ${bound} :-`);
  }

  lines.push(`    Inv(${stateVars}),`);
  lines.push(`    ${termination} <= i1, ${termination} <= i2.`);

  // Test queries
  lines.push(``);
  lines.push(`(*`);
  lines.push(`(* Test: Bound achievable - should be SAT *)`);
  if (isRobustness) {
    lines.push(`${outputCell.val1} - ${outputCell.val2} <= ${bound} and ${outputCell.val2} - ${outputCell.val1} <= ${bound} :-`);
  } else {
    lines.push(`${outputCell.val1} <= ${bound} :-`);
  }
  lines.push(`    Inv(${stateVars}),`);
  lines.push(`    ${termination} <= i1, ${termination} <= i2.`);
  lines.push(`*)`);

  return lines.join('\n');
}
