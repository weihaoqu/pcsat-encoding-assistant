import { buildStateVarList } from './initGenerator';

export function generateScheduler(config) {
  const { termination } = config;
  const stateVars = buildStateVarList(config);

  let lines = [];

  lines.push(`(* Fairness constraints *)`);
  lines.push(`i1 < ${termination} :-`);
  lines.push(`    Inv(${stateVars}),`);
  lines.push(`    SchTF(${stateVars}),`);
  lines.push(`    i2 < ${termination}.`);
  lines.push(``);
  lines.push(`i2 < ${termination} :-`);
  lines.push(`    Inv(${stateVars}),`);
  lines.push(`    SchFT(${stateVars}),`);
  lines.push(`    i1 < ${termination}.`);
  lines.push(``);
  lines.push(`(* Scheduler disjunction *)`);
  lines.push(`SchTF(${stateVars}),`);
  lines.push(`SchFT(${stateVars}),`);
  lines.push(`SchTT(${stateVars}) :-`);
  lines.push(`    Inv(${stateVars}),`);
  lines.push(`    i1 < ${termination} or i2 < ${termination}.`);

  return lines.join('\n');
}
