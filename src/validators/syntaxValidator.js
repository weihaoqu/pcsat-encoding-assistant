export function validateEncoding(code) {
  const warnings = [];
  const errors = [];

  if (!code || code.includes('Please fill in')) {
    return { errors: [], warnings: [] };
  }

  // Check for boolean assignment (b' = b)
  const boolAssignPattern = /(\w+)'\s*=\s*\1(?!\s*[\+\-\*])/g;
  let match;
  while ((match = boolAssignPattern.exec(code)) !== null) {
    const varName = match[1];
    if (['hit1', 'hit2', 'b1', 'b2', 'bk', 'bc', 'bv', 'bd'].includes(varName)) {
      errors.push({
        type: 'syntax',
        message: `Boolean assignment "${varName}' = ${varName}" is not allowed in PCSAT`,
        fix: `Use "(${varName}' and ${varName} or !${varName}' and !${varName})" instead`,
        line: getLineNumber(code, match.index),
      });
    }
  }

  // Check for wrong operators
  if (code.includes('!=')) {
    errors.push({
      type: 'syntax',
      message: 'Use "<>" instead of "!=" for not-equal',
      fix: 'Replace "!=" with "<>"',
    });
  }

  if (/&&/.test(code) && !/\(\*.*&&.*\*\)/.test(code)) {
    errors.push({
      type: 'syntax',
      message: 'Use "and" instead of "&&"',
      fix: 'Replace "&&" with "and"',
    });
  }

  if (/\|\|/.test(code) && !/\(\*.*\|\|.*\*\)/.test(code)) {
    errors.push({
      type: 'syntax',
      message: 'Use "or" instead of "||"',
      fix: 'Replace "||" with "or"',
    });
  }

  // Check for missing :bool annotations
  const boolVars = ['hit1', 'hit2', 'b1', 'b2', 'bk', 'bc', 'bv', 'bd'];
  const invPattern = /Inv\([^)]+\)/g;
  while ((match = invPattern.exec(code)) !== null) {
    const invArgs = match[0];
    for (const bv of boolVars) {
      if (invArgs.includes(bv) && !invArgs.includes(`${bv}:bool`) && !invArgs.includes(`${bv}':bool`)) {
        warnings.push({
          type: 'syntax',
          message: `Boolean variable "${bv}" should have ":bool" annotation in Inv(...)`,
          line: getLineNumber(code, match.index),
        });
        break; // Only warn once per Inv
      }
    }
  }

  // Structure checks
  // Check for missing Finished case
  const transitionBlocks = code.split(/\(\* (?:TF|FT|TT) Transition/);
  for (let i = 1; i < transitionBlocks.length; i++) {
    const block = transitionBlocks[i].split('(*')[0]; // rough boundary
    if (!block.includes('Finished') && !block.includes('finished') && !block.includes('>= ')) {
      warnings.push({
        type: 'structure',
        message: 'Transition block may be missing a "Finished" case (i >= termination)',
      });
    }
  }

  // Check goal uses 'or' not 'and'
  const goalSection = code.split('Goal')[1];
  if (goalSection) {
    const goalLine = goalSection.split('\n').find((l) => l.includes('>') && !l.startsWith('(*'));
    if (goalLine && goalLine.includes('and') && !goalLine.includes('or')) {
      errors.push({
        type: 'semantic',
        message: 'Violation goal should use "or" not "and" (x > bound OR y > bound)',
        fix: 'Using "and" makes the goal trivially UNSAT',
      });
    }
  }

  return { errors, warnings };
}

function getLineNumber(code, index) {
  return code.substring(0, index).split('\n').length;
}
