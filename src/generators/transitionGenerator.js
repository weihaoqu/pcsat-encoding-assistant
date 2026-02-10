import {
  buildStateVarList,
  buildPrimedStateVarsTF,
  buildPrimedStateVarsFT,
  buildPrimedStateVarsTT,
} from './initGenerator';

function boolPreserve(name) {
  return `(${name}' and ${name} or !${name}' and !${name})`;
}

function buildHitBoolUpdate(config, run) {
  const hitVar = run === 1 ? 'hit1' : 'hit2';
  if (config.extraState.some((v) => v.includes(hitVar))) {
    return `${hitVar}'`;
  }
  return null;
}

function buildHitBoolPreserve(config, run) {
  const hitVar = run === 1 ? 'hit1' : 'hit2';
  if (config.extraState.some((v) => v.includes(hitVar))) {
    return boolPreserve(hitVar);
  }
  return null;
}

function buildEpsilonBound(config, indexExpr) {
  const { outputCell, epsilonVar } = config;
  const sb = outputCell.signBit;
  return [
    `    (${sb}' and 0 <= ${outputCell.val2} - ${outputCell.val1}' and ${outputCell.val2} - ${outputCell.val1}' <= ${indexExpr} * ${epsilonVar}) or`,
    `    (!${sb}' and 0 <= ${outputCell.val1}' - ${outputCell.val2} and ${outputCell.val1}' - ${outputCell.val2} <= ${indexExpr} * ${epsilonVar}).`,
  ].join('\n');
}

function buildEpsilonBoundFT(config, indexExpr) {
  const { outputCell, epsilonVar } = config;
  const sb = outputCell.signBit;
  return [
    `    (${sb}' and 0 <= ${outputCell.val2}' - ${outputCell.val1} and ${outputCell.val2}' - ${outputCell.val1} <= ${indexExpr} * ${epsilonVar}) or`,
    `    (!${sb}' and 0 <= ${outputCell.val1} - ${outputCell.val2}' and ${outputCell.val1} - ${outputCell.val2}' <= ${indexExpr} * ${epsilonVar}).`,
  ].join('\n');
}

function buildEpsilonBoundTT(config, indexExpr) {
  const { outputCell, epsilonVar } = config;
  const sb = outputCell.signBit;
  return [
    `    (${sb}' and 0 <= ${outputCell.val2}' - ${outputCell.val1}' and ${outputCell.val2}' - ${outputCell.val1}' <= ${indexExpr} * ${epsilonVar}) or`,
    `    (!${sb}' and 0 <= ${outputCell.val1}' - ${outputCell.val2}' and ${outputCell.val1}' - ${outputCell.val2}' <= ${indexExpr} * ${epsilonVar}).`,
  ].join('\n');
}

export function generateTF(config) {
  const { propertyType, inputCell, outputCell, hitEffect, missEffect, termination } = config;
  const isRobustness = propertyType === 'robustness';
  const stateVars = buildStateVarList(config);
  const primedVars = buildPrimedStateVarsTF(config);

  let lines = [];
  lines.push(`(* TF Transition - Run 1 steps *)`);
  lines.push(`Inv(${primedVars}) :-`);
  lines.push(`    Inv(${stateVars}),`);
  lines.push(`    SchTF(${stateVars}),`);

  if (isRobustness) {
    lines.push(`    (`);
    lines.push(`        (* HIT - distinguished element *)`);
    lines.push(`        i1 < ${termination} and i1 = ${inputCell.index} and i1' = i1 + 1 and ${hitEffect}`);
    lines.push(`    ) or (`);
    if (missEffect === 'bounded') {
      lines.push(`        (* MISS - other element, bounded by epsilon *)`);
      lines.push(`        i1 < ${termination} and i1 <> ${inputCell.index} and i1' = i1 + 1`);
    } else if (missEffect === 'preserve') {
      lines.push(`        (* MISS - other element, value preserved *)`);
      lines.push(`        i1 < ${termination} and i1 <> ${inputCell.index} and i1' = i1 + 1 and ${outputCell.val1}' = ${outputCell.val1}`);
    }
    lines.push(`    ) or (`);
    lines.push(`        (* Finished *)`);
    lines.push(`        i1 >= ${termination} and i1' = i1 and ${outputCell.val1}' = ${outputCell.val1}`);
    lines.push(`    ),`);
    lines.push(`    (* Epsilon bound *)`);
    lines.push(buildEpsilonBound(config, "i1'"));
  } else {
    // Sensitivity
    const hitBoolUpdate = buildHitBoolUpdate(config, 1);
    const hitBoolPreserve = buildHitBoolPreserve(config, 1);

    lines.push(`    (`);
    lines.push(`        (* HIT *)`);
    lines.push(`        i1 < ${termination} and i1 = ${inputCell.index} and`);
    lines.push(`        i1' = i1 + 1${hitBoolUpdate ? ` and ${hitBoolUpdate}` : ''} and`);
    lines.push(`        ${hitEffect}`);
    lines.push(`    ) or (`);
    lines.push(`        (* MISS - exactly zero change *)`);
    lines.push(`        i1 < ${termination} and i1 <> ${inputCell.index} and`);
    lines.push(`        i1' = i1 + 1${hitBoolPreserve ? ` and\n        ${hitBoolPreserve}` : ''} and`);
    lines.push(`        ${outputCell.val1}' = ${outputCell.val1}`);
    lines.push(`    ) or (`);
    lines.push(`        (* Finished *)`);
    lines.push(`        i1 >= ${termination} and i1' = i1${hitBoolPreserve ? ` and\n        ${hitBoolPreserve}` : ''} and`);
    lines.push(`        ${outputCell.val1}' = ${outputCell.val1}`);
    lines.push(`    ).`);
  }

  return lines.join('\n');
}

export function generateFT(config) {
  const { propertyType, inputCell, outputCell, hitEffect, missEffect, termination } = config;
  const isRobustness = propertyType === 'robustness';
  const stateVars = buildStateVarList(config);
  const primedVars = buildPrimedStateVarsFT(config);

  let lines = [];
  lines.push(`(* FT Transition - Run 2 steps *)`);
  lines.push(`Inv(${primedVars}) :-`);
  lines.push(`    Inv(${stateVars}),`);
  lines.push(`    SchFT(${stateVars}),`);

  if (isRobustness) {
    // Mirror TF for run 2
    const hitEffectR2 = hitEffect
      .replace(new RegExp(outputCell.val1 + "'", 'g'), outputCell.val2 + "'")
      .replace(new RegExp(outputCell.val1 + '(?!\')', 'g'), outputCell.val2)
      .replace(new RegExp(inputCell.val1, 'g'), inputCell.val2);

    lines.push(`    (`);
    lines.push(`        (* HIT - distinguished element *)`);
    lines.push(`        i2 < ${termination} and i2 = ${inputCell.index} and i2' = i2 + 1 and ${hitEffectR2}`);
    lines.push(`    ) or (`);
    if (missEffect === 'bounded') {
      lines.push(`        (* MISS - other element, bounded by epsilon *)`);
      lines.push(`        i2 < ${termination} and i2 <> ${inputCell.index} and i2' = i2 + 1`);
    } else if (missEffect === 'preserve') {
      lines.push(`        (* MISS - other element, value preserved *)`);
      lines.push(`        i2 < ${termination} and i2 <> ${inputCell.index} and i2' = i2 + 1 and ${outputCell.val2}' = ${outputCell.val2}`);
    }
    lines.push(`    ) or (`);
    lines.push(`        (* Finished *)`);
    lines.push(`        i2 >= ${termination} and i2' = i2 and ${outputCell.val2}' = ${outputCell.val2}`);
    lines.push(`    ),`);
    lines.push(`    (* Epsilon bound *)`);
    lines.push(buildEpsilonBoundFT(config, "i2'"));
  } else {
    // Sensitivity - FT
    const hitBoolUpdate = buildHitBoolUpdate(config, 2);
    const hitBoolPreserve = buildHitBoolPreserve(config, 2);

    // Mirror hit effect for run 2
    const hitEffectR2 = hitEffect
      .replace(/hit1/g, 'hit2_tmp')
      .replace(/hit2/g, 'hit1')
      .replace(/hit2_tmp/g, 'hit2')
      .replace(new RegExp(inputCell.val1, 'g'), inputCell.val2);

    lines.push(`    (`);
    lines.push(`        (* HIT *)`);
    lines.push(`        i2 < ${termination} and i2 = ${inputCell.index} and`);
    lines.push(`        i2' = i2 + 1${hitBoolUpdate ? ` and ${hitBoolUpdate}` : ''} and`);
    lines.push(`        ${hitEffectR2}`);
    lines.push(`    ) or (`);
    lines.push(`        (* MISS - exactly zero change *)`);
    lines.push(`        i2 < ${termination} and i2 <> ${inputCell.index} and`);
    lines.push(`        i2' = i2 + 1${hitBoolPreserve ? ` and\n        ${hitBoolPreserve}` : ''} and`);
    lines.push(`        ${outputCell.val1}' = ${outputCell.val1}`);
    lines.push(`    ) or (`);
    lines.push(`        (* Finished *)`);
    lines.push(`        i2 >= ${termination} and i2' = i2${hitBoolPreserve ? ` and\n        ${hitBoolPreserve}` : ''} and`);
    lines.push(`        ${outputCell.val1}' = ${outputCell.val1}`);
    lines.push(`    ).`);
  }

  return lines.join('\n');
}

export function generateTT(config) {
  const { propertyType, inputCell, outputCell, hitEffect, missEffect, termination, epsilonVar } = config;
  const isRobustness = propertyType === 'robustness';
  const stateVars = buildStateVarList(config);
  const primedVars = buildPrimedStateVarsTT(config);

  let lines = [];
  lines.push(`(* TT Transition - Both runs step *)`);
  lines.push(`Inv(${primedVars}) :-`);
  lines.push(`    Inv(${stateVars}),`);
  lines.push(`    SchTT(${stateVars}),`);

  if (isRobustness) {
    const hitR2 = hitEffect
      .replace(new RegExp(outputCell.val1 + "'", 'g'), outputCell.val2 + "'")
      .replace(new RegExp(outputCell.val1 + '(?!\')', 'g'), outputCell.val2)
      .replace(new RegExp(inputCell.val1, 'g'), inputCell.val2);

    lines.push(`    (`);
    lines.push(`        (* HIT-HIT *)`);
    lines.push(`        i1 < ${termination} and i2 < ${termination} and i1 = ${inputCell.index} and i2 = ${inputCell.index} and`);
    lines.push(`        i1' = i1 + 1 and i2' = i2 + 1 and`);
    lines.push(`        ${hitEffect} and ${hitR2}`);
    lines.push(`    ) or (`);
    lines.push(`        (* HIT-MISS *)`);
    lines.push(`        i1 < ${termination} and i2 < ${termination} and i1 = ${inputCell.index} and i2 <> ${inputCell.index} and`);
    lines.push(`        i1' = i1 + 1 and i2' = i2 + 1 and`);
    lines.push(`        ${hitEffect}`);
    lines.push(`    ) or (`);
    lines.push(`        (* MISS-HIT *)`);
    lines.push(`        i1 < ${termination} and i2 < ${termination} and i1 <> ${inputCell.index} and i2 = ${inputCell.index} and`);
    lines.push(`        i1' = i1 + 1 and i2' = i2 + 1 and`);
    lines.push(`        ${hitR2}`);
    lines.push(`    ) or (`);
    lines.push(`        (* MISS-MISS *)`);
    lines.push(`        i1 < ${termination} and i2 < ${termination} and i1 <> ${inputCell.index} and i2 <> ${inputCell.index} and`);
    lines.push(`        i1' = i1 + 1 and i2' = i2 + 1`);
    lines.push(`    ) or (`);
    lines.push(`        (* Finished-Finished *)`);
    lines.push(`        i1 >= ${termination} and i2 >= ${termination} and`);
    lines.push(`        i1' = i1 and i2' = i2 and`);
    lines.push(`        ${outputCell.val1}' = ${outputCell.val1} and ${outputCell.val2}' = ${outputCell.val2}`);
    lines.push(`    ),`);
    lines.push(`    (* Epsilon bound *)`);
    lines.push(buildEpsilonBoundTT(config, "i1'"));
  } else {
    // Sensitivity TT - simplified
    const hitBoolPreserve1 = buildHitBoolPreserve(config, 1);
    const hitBoolPreserve2 = buildHitBoolPreserve(config, 2);
    const bothPreserve = [hitBoolPreserve1, hitBoolPreserve2].filter(Boolean).join(' and\n        ');

    lines.push(`    (`);
    lines.push(`        (* HIT-HIT: both process k *)`);
    lines.push(`        i1 < ${termination} and i2 < ${termination} and i1 = ${inputCell.index} and i2 = ${inputCell.index} and`);
    lines.push(`        i1' = i1 + 1 and i2' = i2 + 1 and`);
    lines.push(`        hit1' and hit2' and`);
    lines.push(`        ${outputCell.val1}' = 0`);
    lines.push(`    ) or (`);
    lines.push(`        (* MISS-MISS: same value in both runs *)`);
    lines.push(`        i1 < ${termination} and i2 < ${termination} and i1 <> ${inputCell.index} and i2 <> ${inputCell.index} and`);
    lines.push(`        i1' = i1 + 1 and i2' = i2 + 1 and`);
    if (bothPreserve) lines.push(`        ${bothPreserve} and`);
    lines.push(`        ${outputCell.val1}' = ${outputCell.val1}`);
    lines.push(`    ) or (`);
    lines.push(`        (* Finished-Finished *)`);
    lines.push(`        i1 >= ${termination} and i2 >= ${termination} and`);
    lines.push(`        i1' = i1 and i2' = i2 and`);
    if (bothPreserve) lines.push(`        ${bothPreserve} and`);
    lines.push(`        ${outputCell.val1}' = ${outputCell.val1}`);
    lines.push(`    ).`);
  }

  return lines.join('\n');
}
