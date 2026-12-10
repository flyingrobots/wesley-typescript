// Compares two TypeScript modules token by token, ignoring only the
// spellings listed in the README under "Parity with Wesley's built-in
// emitters". Anything else is a difference, and so are a module with a
// syntax error and a pair of modules with nothing in them.
import ts from "typescript";

export interface ModuleDifference {
  // syntax: a module has a syntax error. empty: neither module holds a
  // statement or a comment. Otherwise the first statement or comment that
  // differs.
  part: "syntax" | "empty" | "statement" | "comment";
  index: number;
  builtIn: string;
  external: string;
}

const Kind = ts.SyntaxKind;
const absent = "(nothing)";
const noSyntaxError = "(no syntax error)";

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
    // `value["name"]` is `value.name`. `value?.["name"]` is neither: it
    // keeps its `?.` token and is compared as written.
    if (
      ts.isElementAccessExpression(node) &&
      node.questionDotToken === undefined &&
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

// Every comment in the module, in source order, after its shebang line if it
// has one. Comments are read from the trivia around each token of the parsed
// tree, because only the parser knows where a template literal or a regular
// expression ends. The trivia readers skip a shebang, so it is read apart.
function commentsOf(source: ts.SourceFile): string[] {
  const text = source.getFullText();
  const found = new Map<number, string>();
  const shebang = ts.getShebang(text);
  if (shebang !== undefined) found.set(-1, shebang);
  const collect = (ranges: readonly ts.CommentRange[] | undefined) => {
    for (const range of ranges ?? []) found.set(range.pos, text.slice(range.pos, range.end));
  };
  const visit = (node: ts.Node): void => {
    const children = node.getChildren(source).filter((child) => !ts.isJSDoc(child));
    if (children.length > 0) {
      children.forEach(visit);
      return;
    }
    collect(ts.getLeadingCommentRanges(text, node.getFullStart()));
    collect(ts.getTrailingCommentRanges(text, node.getEnd()));
  };
  visit(source);
  return [...found.entries()].sort(([left], [right]) => left - right).map(([, comment]) => comment);
}

// The syntax errors the compiler's parser reports for a module.
function syntaxErrorsOf(text: string): string[] {
  const { diagnostics = [] } = ts.transpileModule(text, {
    fileName: "module.ts",
    reportDiagnostics: true,
    compilerOptions: { target: ts.ScriptTarget.Latest, module: ts.ModuleKind.ESNext },
  });
  return diagnostics.map((diagnostic) => ts.flattenDiagnosticMessageText(diagnostic.messageText, " "));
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
  // A module the parser reports an error in is never the same as anything,
  // not even as itself: its tree is the parser's guess.
  const errors = { builtIn: syntaxErrorsOf(builtIn), external: syntaxErrorsOf(external) };
  if (errors.builtIn.length > 0 || errors.external.length > 0) {
    return {
      part: "syntax",
      index: 0,
      builtIn: errors.builtIn[0] ?? noSyntaxError,
      external: errors.external[0] ?? noSyntaxError,
    };
  }
  const parse = (text: string) =>
    ts.createSourceFile("module.ts", text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const sources = { builtIn: parse(builtIn), external: parse(external) };
  const statements = { builtIn: statementsOf(sources.builtIn), external: statementsOf(sources.external) };
  const comments = {
    builtIn: commentsOf(sources.builtIn).filter((comment) => !banner.test(comment)),
    external: commentsOf(sources.external),
  };
  // Two modules with no statement and no comment hold nothing to compare.
  if ([statements.builtIn, statements.external, comments.builtIn, comments.external].every((part) => part.length === 0)) {
    return { part: "empty", index: 0, builtIn: absent, external: absent };
  }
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
