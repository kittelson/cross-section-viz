// oxlint JS plugin for naming rules that oxlint has no built-in rule for.
// See docs/conventions.md.

const upperSnakePattern = /^[A-Z][A-Z0-9]*(_[A-Z0-9]+)*$/;

function collectIdentifiers(pattern, out) {
  switch (pattern.type) {
    case 'Identifier':
      out.push(pattern);
      break;
    case 'ObjectPattern':
      for (const property of pattern.properties) {
        collectIdentifiers(
          property.type === 'RestElement' ? property.argument : property.value,
          out,
        );
      }
      break;
    case 'ArrayPattern':
      for (const element of pattern.elements) {
        if (element) collectIdentifiers(element, out);
      }
      break;
    case 'RestElement':
      collectIdentifiers(pattern.argument, out);
      break;
    case 'AssignmentPattern':
      collectIdentifiers(pattern.left, out);
      break;
  }
}

function getExportedLocalNames(program) {
  const names = new Set();
  for (const statement of program.body) {
    if (statement.type === 'ExportNamedDeclaration' && !statement.source) {
      for (const specifier of statement.specifiers) {
        names.add(specifier.local.name);
      }
    }
  }
  return names;
}

function getExportedConstIdentifiers(program) {
  const listedExports = getExportedLocalNames(program);
  const identifiers = [];
  for (const statement of program.body) {
    const isExported = statement.type === 'ExportNamedDeclaration';
    const declaration = isExported ? statement.declaration : statement;
    if (declaration?.type !== 'VariableDeclaration') continue;
    if (declaration.kind !== 'const') continue;
    for (const declarator of declaration.declarations) {
      const bound = [];
      collectIdentifiers(declarator.id, bound);
      for (const identifier of bound) {
        if (isExported || listedExports.has(identifier.name)) {
          identifiers.push(identifier);
        }
      }
    }
  }
  return identifiers;
}

const upperCaseExportedConstants = {
  meta: {
    type: 'suggestion',
    docs: { description: 'Exported constants must be UPPER_SNAKE_CASE.' },
  },
  create(context) {
    return {
      Program(program) {
        for (const identifier of getExportedConstIdentifiers(program)) {
          if (!upperSnakePattern.test(identifier.name)) {
            context.report({
              node: identifier,
              message: `Exported constant '${identifier.name}' should be UPPER_SNAKE_CASE.`,
            });
          }
        }
      },
    };
  },
};

export default {
  meta: { name: 'naming' },
  rules: { 'upper-case-exported-constants': upperCaseExportedConstants },
};
