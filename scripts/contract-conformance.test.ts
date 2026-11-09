import { globSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import ts from 'typescript';
import { expect, test } from 'vitest';

// Reads each component's real props type with the TypeScript compiler and
// compares it to the contract: every contract prop exists, required matches
// optionality, enum values match the union, and defaults match the defaults
// the component destructures. No rendering, so the result is deterministic.
const projectRoot = resolve(import.meta.dirname, '..');
// Contract names that differ from the exported component name.
const componentNames: Record<string, string> = { 'Button Icon': 'IconButton' };
// Defaults applied somewhere other than the props destructuring, with why.
const defaultExceptions: Record<string, Record<string, string>> = {
  'Button Icon': { type: 'Forwarded to Button, which defaults it.' },
  Dialog: { size: 'Resolved as size ?? "md" because confirm forces "sm".' },
};

type ContractProp = {
  name: string;
  required: boolean;
  type: unknown;
  default?: string | number | boolean;
};

const config = ts.getParsedCommandLineOfConfigFile(
  resolve(projectRoot, 'tsconfig.app.json'),
  {},
  { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => undefined },
)!;
const contractFiles = globSync('src/components/*/*.contract.json', {
  cwd: projectRoot,
}).sort();
const indexFiles = contractFiles.map((file) =>
  resolve(projectRoot, dirname(file), 'index.ts'),
);
const program = ts.createProgram(indexFiles, config.options);
const checker = program.getTypeChecker();

const literalOf = (node: ts.Expression | undefined) => {
  if (!node) return undefined;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text;
  }
  if (ts.isNumericLiteral(node)) return Number(node.text);
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  return node.getText();
};

// The destructured props parameter of a function component, including one
// wrapped in forwardRef.
const propsPattern = (declaration: ts.Declaration) => {
  let fn: ts.SignatureDeclaration | undefined;
  if (ts.isFunctionDeclaration(declaration)) fn = declaration;
  if (ts.isVariableDeclaration(declaration)) {
    const init = declaration.initializer;
    if (init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init))) {
      fn = init;
    } else if (init && ts.isCallExpression(init)) {
      const [inner] = init.arguments;
      if (
        inner &&
        (ts.isArrowFunction(inner) || ts.isFunctionExpression(inner))
      ) {
        fn = inner;
      }
    }
  }
  const name = fn?.parameters[0]?.name;
  return name && ts.isObjectBindingPattern(name) ? name : undefined;
};

const destructuredDefaults = (pattern: ts.ObjectBindingPattern | undefined) =>
  new Map(
    (pattern?.elements ?? [])
      .filter((element) => element.initializer)
      .map((element) => [
        (element.propertyName ?? element.name).getText(),
        literalOf(element.initializer),
      ]),
  );

const stringLiterals = (type: ts.Type) =>
  (type.isUnion() ? type.types : [type])
    .filter((part) => part.isStringLiteral())
    .map((part) => (part as ts.StringLiteralType).value)
    .sort();

const isOptional = (symbol: ts.Symbol) =>
  (symbol.flags & ts.SymbolFlags.Optional) !== 0;

test.each(contractFiles)('%s matches its component props', (file) => {
  const contract = JSON.parse(readFileSync(resolve(projectRoot, file), 'utf8'));
  const componentName =
    componentNames[contract.name] ?? contract.name.replaceAll(' ', '');
  const index = program.getSourceFile(
    resolve(projectRoot, dirname(file), 'index.ts'),
  )!;
  const exported = checker
    .getExportsOfModule(checker.getSymbolAtLocation(index)!)
    .find((symbol) => symbol.name === componentName);
  expect(exported, `${componentName} export`).toBeDefined();

  const component =
    exported!.flags & ts.SymbolFlags.Alias
      ? checker.getAliasedSymbol(exported!)
      : exported!;
  const declaration = component.valueDeclaration!;
  const [signature] = checker
    .getTypeOfSymbolAtLocation(component, declaration)
    .getCallSignatures();
  const propsType = checker.getTypeOfSymbolAtLocation(
    signature.getParameters()[0],
    declaration,
  );
  const defaults = destructuredDefaults(propsPattern(declaration));
  const problems: string[] = [];

  for (const prop of contract.props as ContractProp[]) {
    const symbol = propsType.getProperty(prop.name);
    if (!symbol) {
      problems.push(`${prop.name} is not a component prop`);
      continue;
    }
    if (prop.required === isOptional(symbol)) {
      problems.push(
        `${prop.name} is ${prop.required ? 'required' : 'optional'} in the contract but not in the component`,
      );
    }
    const type = checker.getNonNullableType(
      checker.getTypeOfSymbolAtLocation(symbol, declaration),
    );
    const contractType = prop.type as { enum?: string[] } | string;
    if (typeof contractType === 'object' && contractType.enum) {
      const values = stringLiterals(type);
      if (values.join() !== [...contractType.enum].sort().join()) {
        problems.push(
          `${prop.name} enum is ${contractType.enum.join(' | ')} in the contract but ${values.join(' | ') || checker.typeToString(type)} in the component`,
        );
      }
    } else if (
      typeof contractType === 'string' &&
      !checker.isTypeAssignableTo(
        type,
        contractType === 'boolean'
          ? checker.getBooleanType()
          : contractType === 'number'
            ? checker.getNumberType()
            : checker.getStringType(),
      )
    ) {
      problems.push(
        `${prop.name} is ${contractType} in the contract but ${checker.typeToString(type)} in the component`,
      );
    }
    if (defaultExceptions[contract.name]?.[prop.name]) continue;
    const initializer = defaults.get(prop.name);
    // An empty initializer means no value; an omitted boolean is false.
    const actual =
      initializer === '' || initializer === '[]' ? undefined : initializer;
    if (
      (actual ?? (prop.default === false ? false : undefined)) !== prop.default
    ) {
      problems.push(
        `${prop.name} defaults to ${JSON.stringify(prop.default)} in the contract but ${JSON.stringify(actual)} in the component`,
      );
    }
  }
  expect(problems).toEqual([]);
});
