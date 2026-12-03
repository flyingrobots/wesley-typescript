import ts from "typescript";

export const { factory: f, SyntaxKind: K } = ts;

export const ref = (name: string, args?: ts.TypeNode[]) =>
  f.createTypeReferenceNode(name, args);
export const id = (name: string) => f.createIdentifier(name);
export const str = (text: string) => f.createStringLiteral(text);
export const keyword = (kind: ts.KeywordTypeSyntaxKind) =>
  f.createKeywordTypeNode(kind);
export const nullType = () => f.createLiteralTypeNode(f.createNull());

export function call(name: string, ...args: ts.Expression[]): ts.Expression {
  return f.createCallExpression(id(name), undefined, args);
}

export function method(
  target: string,
  name: string,
  ...args: ts.Expression[]
): ts.Expression {
  return f.createCallExpression(
    f.createPropertyAccessExpression(id(target), name),
    undefined,
    args,
  );
}

export function parameter(
  name: string,
  type?: ts.TypeNode,
): ts.ParameterDeclaration {
  return f.createParameterDeclaration(
    undefined,
    undefined,
    name,
    undefined,
    type,
    undefined,
  );
}

export function arrow(names: string[], body: ts.Expression): ts.Expression {
  return f.createArrowFunction(
    undefined,
    undefined,
    names.map((name) => parameter(name)),
    undefined,
    f.createToken(K.EqualsGreaterThanToken),
    body,
  );
}

export function publicFunction(
  name: string,
  args: ts.ParameterDeclaration[],
  result: ts.TypeNode,
  statements: ts.Statement[],
): ts.FunctionDeclaration {
  return f.createFunctionDeclaration(
    [f.createModifier(K.ExportKeyword)],
    undefined,
    name,
    undefined,
    args,
    result,
    f.createBlock(statements, true),
  );
}

export function constant(
  name: string,
  value: ts.Expression,
): ts.VariableStatement {
  return f.createVariableStatement(
    undefined,
    f.createVariableDeclarationList(
      [f.createVariableDeclaration(name, undefined, undefined, value)],
      ts.NodeFlags.Const,
    ),
  );
}

export function propertyKey(name: string): ts.PropertyName {
  return name === "__proto__"
    ? f.createComputedPropertyName(str(name))
    : str(name);
}
