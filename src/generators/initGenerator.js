export function generateInit(config) {
  const { propertyType, inputCell, outputCell, termination, sizeVar, epsilonVar, binsVar } = config;
  const isRobustness = propertyType === 'robustness';
  const stateVars = buildStateVarList(config);

  let lines = [];
  lines.push(`(* Initialization *)`);
  lines.push(`Inv(${stateVars}) :-`);
  lines.push(`    i1 = 0, i2 = 0,`);

  // Parameters
  lines.push(`    ${sizeVar} > 0,`);
  if (isRobustness && epsilonVar) {
    lines.push(`    0 <= ${epsilonVar},`);
  }

  // Valid index
  lines.push(`    0 <= ${inputCell.index}, ${inputCell.index} < ${sizeVar},`);

  // Extra parameter constraints
  if (binsVar) {
    lines.push(`    ${binsVar} > 0,`);
  }

  // Input precondition
  if (isRobustness && inputCell.signBit) {
    lines.push(`    (* INPUT precondition *)`);
    lines.push(`    (${inputCell.signBit} and 0 <= ${inputCell.val2} - ${inputCell.val1} and ${inputCell.val2} - ${inputCell.val1} <= ${epsilonVar}) or`);
    lines.push(`    (!${inputCell.signBit} and 0 <= ${inputCell.val1} - ${inputCell.val2} and ${inputCell.val1} - ${inputCell.val2} <= ${epsilonVar}),`);
  } else if (!isRobustness) {
    lines.push(`    (* INPUT: valid bin values *)`);
    lines.push(`    0 <= ${inputCell.val1}, 0 <= ${inputCell.val2},`);
    if (binsVar) {
      lines.push(`    ${inputCell.val1} < ${binsVar}, ${inputCell.val2} < ${binsVar},`);
    }
  }

  // Extra state initialization
  const extraState = config.extraState;
  const hasHitVars = extraState.some((v) => v.includes('hit'));
  if (hasHitVars) {
    lines.push(`    !hit1, !hit2,`);
  }

  // Output initial
  if (isRobustness) {
    lines.push(`    (* OUTPUT initial *)`);
    lines.push(`    ${outputCell.val1} = 0, ${outputCell.val2} = 0.`);
  } else {
    lines.push(`    (* OUTPUT initial *)`);
    lines.push(`    ${outputCell.val1} = 0.`);
  }

  return lines.join('\n');
}

export function buildStateVarList(config) {
  const { propertyType, inputCell, outputCell, epsilonVar, sizeVar, binsVar, extraState } = config;
  const isRobustness = propertyType === 'robustness';

  let vars = ['i1', 'i2'];

  // Input cell
  vars.push(inputCell.index);
  vars.push(inputCell.val1);
  vars.push(inputCell.val2);
  if (inputCell.signBit) {
    vars.push(`${inputCell.signBit}:bool`);
  }

  // Extra state (hit1, hit2, h1, h2, etc.)
  for (const sv of extraState) {
    const names = sv.split(',').map((s) => s.trim());
    for (const name of names) {
      if (['hit1', 'hit2', 'b1', 'b2'].includes(name) || name === 'bd') {
        vars.push(`${name}:bool`);
      } else {
        vars.push(name);
      }
    }
  }

  // Output cell
  vars.push(outputCell.val1);
  if (isRobustness && outputCell.val2) {
    vars.push(outputCell.val2);
  }
  if (isRobustness && outputCell.signBit) {
    vars.push(`${outputCell.signBit}:bool`);
  }

  // Parameters
  vars.push(sizeVar);
  if (isRobustness && epsilonVar) {
    vars.push(epsilonVar);
  }
  if (binsVar) {
    vars.push(binsVar);
  }

  return vars.join(', ');
}

export function buildPrimedStateVarsTF(config) {
  const { propertyType, inputCell, outputCell, epsilonVar, sizeVar, binsVar, extraState } = config;
  const isRobustness = propertyType === 'robustness';

  let vars = ["i1'", 'i2'];

  // Input cell - never changes
  vars.push(inputCell.index);
  vars.push(inputCell.val1);
  vars.push(inputCell.val2);
  if (inputCell.signBit) {
    vars.push(`${inputCell.signBit}:bool`);
  }

  // Extra state
  for (const sv of extraState) {
    const names = sv.split(',').map((s) => s.trim());
    for (const name of names) {
      if (name.endsWith('1') || name === 'bd') {
        // Run 1 variables get primed in TF
        if (['hit1', 'b1'].includes(name)) {
          vars.push(`${name}':bool`);
        } else if (name === 'bd') {
          vars.push(`${name}:bool`);
        } else {
          vars.push(`${name}'`);
        }
      } else {
        // Run 2 variables stay in TF
        if (['hit2', 'b2'].includes(name)) {
          vars.push(`${name}:bool`);
        } else {
          vars.push(name);
        }
      }
    }
  }

  // Output cell
  vars.push(`${outputCell.val1}'`);
  if (isRobustness && outputCell.val2) {
    vars.push(outputCell.val2);
  }
  if (isRobustness && outputCell.signBit) {
    vars.push(`${outputCell.signBit}':bool`);
  }

  // Parameters
  vars.push(sizeVar);
  if (isRobustness && epsilonVar) {
    vars.push(epsilonVar);
  }
  if (binsVar) {
    vars.push(binsVar);
  }

  return vars.join(', ');
}

export function buildPrimedStateVarsFT(config) {
  const { propertyType, inputCell, outputCell, epsilonVar, sizeVar, binsVar, extraState } = config;
  const isRobustness = propertyType === 'robustness';

  let vars = ['i1', "i2'"];

  vars.push(inputCell.index);
  vars.push(inputCell.val1);
  vars.push(inputCell.val2);
  if (inputCell.signBit) {
    vars.push(`${inputCell.signBit}:bool`);
  }

  for (const sv of extraState) {
    const names = sv.split(',').map((s) => s.trim());
    for (const name of names) {
      if (name.endsWith('2')) {
        if (['hit2', 'b2'].includes(name)) {
          vars.push(`${name}':bool`);
        } else {
          vars.push(`${name}'`);
        }
      } else if (name === 'bd') {
        vars.push(`${name}:bool`);
      } else {
        if (['hit1', 'b1'].includes(name)) {
          vars.push(`${name}:bool`);
        } else {
          vars.push(name);
        }
      }
    }
  }

  vars.push(outputCell.val1);
  if (isRobustness && outputCell.val2) {
    vars.push(`${outputCell.val2}'`);
  }
  if (isRobustness && outputCell.signBit) {
    vars.push(`${outputCell.signBit}':bool`);
  }

  vars.push(sizeVar);
  if (isRobustness && epsilonVar) {
    vars.push(epsilonVar);
  }
  if (binsVar) {
    vars.push(binsVar);
  }

  return vars.join(', ');
}

export function buildPrimedStateVarsTT(config) {
  const { propertyType, inputCell, outputCell, epsilonVar, sizeVar, binsVar, extraState } = config;
  const isRobustness = propertyType === 'robustness';

  let vars = ["i1'", "i2'"];

  vars.push(inputCell.index);
  vars.push(inputCell.val1);
  vars.push(inputCell.val2);
  if (inputCell.signBit) {
    vars.push(`${inputCell.signBit}:bool`);
  }

  for (const sv of extraState) {
    const names = sv.split(',').map((s) => s.trim());
    for (const name of names) {
      if (['hit1', 'hit2', 'b1', 'b2'].includes(name)) {
        vars.push(`${name}':bool`);
      } else if (name === 'bd') {
        vars.push(`${name}:bool`);
      } else {
        vars.push(`${name}'`);
      }
    }
  }

  vars.push(`${outputCell.val1}'`);
  if (isRobustness && outputCell.val2) {
    vars.push(`${outputCell.val2}'`);
  }
  if (isRobustness && outputCell.signBit) {
    vars.push(`${outputCell.signBit}':bool`);
  }

  vars.push(sizeVar);
  if (isRobustness && epsilonVar) {
    vars.push(epsilonVar);
  }
  if (binsVar) {
    vars.push(binsVar);
  }

  return vars.join(', ');
}
