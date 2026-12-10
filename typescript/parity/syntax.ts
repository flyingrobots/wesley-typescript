// Compares two TypeScript modules token by token, ignoring only the
// spellings listed in the README under "Parity with Wesley's built-in
// emitters". Anything else is a difference.
import ts from "typescript";

export interface ModuleDifference {
  part: "statement" | "comment";
  index: number;
  builtIn: string;
  external: string;
}

const Kind = ts.SyntaxKind;
const absent = "(nothing)";

// The built-in codec emitter separates sections with a bare `//` line and a
// `// ─── type Name ───` banner. The compiler printer keeps neither.
const banner = /^\/\/(?: ─── .+ ───)?$/u;

function isIdentifierName(text: string): boolean {
  const points = [...text].map((character) => character.codePointAt(0) ?? 0);
  const [first, ...rest] = points;
  return first !== undefined &&
    ts.isIdentifierStart(first, ts.ScriptTarget.Latest) &&
    rest.every((point) => ts.isIdentifierPart(point, ts.ScriptTarget.Latest));
}

interface Statement {
  shape: string;
  text: string;
}

function statementsOf(source: ts.SourceFile): Statement[] {
  const shape = (node: ts.Node): string => {
    // Quote style: a string is its value.
    if (ts.isStringLiteral(node)) return `StringLiteral(${JSON.stringify(node.text)})`;
    // A leading bar makes a union of one member; it is that member.
    const [onlyMember, ...otherMembers] = ts.isUnionTypeNode(node) ? node.types : [];
    if (onlyMember !== undefined && otherMembers.length === 0) return shape(onlyMember);
    // `value["name"]` is `value.name`.
    if (
      ts.isElementAccessExpression(node) &&
      ts.isStringLiteral(node.argumentExpression) &&
      isIdentifierName(node.argumentExpression.text)
    ) {
      return `PropertyAccessExpression(${shape(node.expression)} DotToken(.) Identifier(${node.argumentExpression.text}))`;
    }
    let children = node.getChildren(source);
    if (children.length === 0) return `${Kind[node.kind]}(${node.getText(source)})`;
    // The separator after a member of an interface or object type.
    const last = children.at(-1)?.kind;
    if (ts.isTypeElement(node) && (last === Kind.SemicolonToken || last === Kind.CommaToken)) {
      children = children.slice(0, -1);
    }
    // Parentheses around arrow-function parameters.
    if (ts.isArrowFunction(node)) {
      children = children.filter(
        (child) => child.kind !== Kind.OpenParenToken && child.kind !== Kind.CloseParenToken,
      );
    }
    if (node.kind === Kind.SyntaxList) {
      // Commas between and after list items, and a bar before the first union member.
      children = children.filter((child) => child.kind !== Kind.CommaToken);
      if (children[0]?.kind === Kind.BarToken) children = children.slice(1);
    }
    const quotedName =
      (ts.isPropertySignature(node) || ts.isPropertyAssignment(node)) &&
      ts.isStringLiteral(node.name) &&
      isIdentifierName(node.name.text)
        ? node.name
        : undefined;
    const parts = children.map((child) =>
      child === quotedName ? `Identifier(${quotedName.text})` : shape(child),
    );
    return `${Kind[node.kind]}(${parts.join(" ")})`;
  };
  return source.statements.map((statement) => ({
    shape: shape(statement),
    text: statement.getText(source),
  }));
}

function commentsOf(text: string): string[] {
  const comments: string[] = [];
  const scanner = ts.createScanner(ts.ScriptTarget.Latest, false, ts.LanguageVariant.Standard, text);
  for (let kind = scanner.scan(); kind !== Kind.EndOfFileToken; kind = scanner.scan()) {
    if (kind === Kind.SingleLineCommentTrivia || kind === Kind.MultiLineCommentTrivia) {
      comments.push(scanner.getTokenText());
    }
  }
  return comments;
}

function firstDifference(
  part: ModuleDifference["part"],
  builtIn: readonly string[],
  external: readonly string[],
  shown: (side: "builtIn" | "external", index: number) => string | undefined,
): ModuleDifference | undefined {
  const length = Math.max(builtIn.length, external.length);
  for (let index = 0; index < length; index += 1) {
    if (builtIn[index] !== external[index]) {
      return {
        part,
        index,
        builtIn: shown("builtIn", index) ?? absent,
        external: shown("external", index) ?? absent,
      };
    }
  }
  return undefined;
}

export function compareModules(builtIn: string, external: string): ModuleDifference | undefined {
  const parse = (text: string) =>
    statementsOf(ts.createSourceFile("module.ts", text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS));
  const statements = { builtIn: parse(builtIn), external: parse(external) };
  const comments = {
    builtIn: commentsOf(builtIn).filter((comment) => !banner.test(comment)),
    external: commentsOf(external),
  };
  return (
    firstDifference(
      "statement",
      statements.builtIn.map((statement) => statement.shape),
      statements.external.map((statement) => statement.shape),
      (side, index) => statements[side][index]?.text,
    ) ??
    firstDifference("comment", comments.builtIn, comments.external, (side, index) => comments[side][index])
  );
}
