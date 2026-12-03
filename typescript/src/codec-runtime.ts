import type ts from "typescript";

import {
  call,
  constant,
  f,
  id,
  K,
  keyword,
  method,
  nullType,
  parameter,
  ref,
  str,
} from "./codec-ast.ts";

const exports = [f.createModifier(K.ExportKeyword)];
const typeT = () => f.createTypeParameterDeclaration(undefined, "T");
const item = () => ref("T");
const input = () => ref("Uint8Array");
const result = () => ref("Result", [item()]);
const nullable = () => f.createUnionTypeNode([item(), nullType()]);
const list = () => f.createArrayTypeNode(item());

export function runtimePort(module: string): ts.Statement[] {
  const imported = f.createNamedImports([
    f.createImportSpecifier(false, id("Writer"), id("RuntimeWriter")),
    f.createImportSpecifier(false, id("Reader"), id("RuntimeReader")),
    f.createImportSpecifier(false, id("CodecError"), id("RuntimeCodecError")),
  ]);
  return [
    f.createImportDeclaration(
      undefined,
      f.createImportClause(false, undefined, imported),
      str(module),
    ),
    f.createTypeAliasDeclaration(
      exports,
      "Result",
      [typeT()],
      f.createUnionTypeNode([
        f.createTypeLiteralNode([
          property("ok", f.createLiteralTypeNode(f.createTrue())),
          property("value", item()),
        ]),
        f.createTypeLiteralNode([
          property("ok", f.createLiteralTypeNode(f.createFalse())),
          property("error", ref("CodecError")),
        ]),
      ]),
    ),
    f.createInterfaceDeclaration(exports, "CodecError", undefined, undefined, [
      f.createPropertySignature(
        [f.createModifier(K.ReadonlyKeyword)],
        "message",
        undefined,
        keyword(K.StringKeyword),
      ),
    ]),
    writerPort(),
    readerPort(),
    taggedResult(true, "ok", "value", item()),
    taggedResult(false, "err", "error", ref("CodecError")),
    codecErrorFromUnknown(),
    decodeWithBoundary(),
  ];
}

function property(name: string, type: ts.TypeNode): ts.PropertySignature {
  return f.createPropertySignature(undefined, name, undefined, type);
}

function writerPort(): ts.InterfaceDeclaration {
  const voidType = () => keyword(K.VoidKeyword);
  const number = () => keyword(K.NumberKeyword);
  const callback = () =>
    f.createFunctionTypeNode(
      undefined,
      [parameter("writer", ref("Writer")), parameter("value", item())],
      voidType(),
    );
  return f.createInterfaceDeclaration(exports, "Writer", undefined, undefined, [
    signature("writeU32Le", voidType(), [parameter("value", number())]),
    signature("writeI32Le", voidType(), [parameter("value", number())]),
    signature("writeF32Le", voidType(), [parameter("value", number())]),
    signature("writeBool", voidType(), [
      parameter("value", keyword(K.BooleanKeyword)),
    ]),
    signature("writeString", voidType(), [
      parameter("value", keyword(K.StringKeyword)),
    ]),
    signature(
      "writeOption",
      voidType(),
      [parameter("value", nullable()), parameter("write", callback())],
      [typeT()],
    ),
    signature(
      "writeList",
      voidType(),
      [parameter("value", list()), parameter("write", callback())],
      [typeT()],
    ),
    signature("finish", input()),
  ]);
}

function readerPort(): ts.InterfaceDeclaration {
  const number = () => keyword(K.NumberKeyword);
  return f.createInterfaceDeclaration(exports, "Reader", undefined, undefined, [
    signature("readU32Le", number()),
    signature("readI32Le", number()),
    signature("readF32Le", number()),
    signature("readBool", keyword(K.BooleanKeyword)),
    signature("readString", keyword(K.StringKeyword)),
    signature(
      "readOption",
      nullable(),
      [parameter("read", readCallback())],
      [typeT()],
    ),
    signature(
      "readList",
      list(),
      [parameter("read", readCallback())],
      [typeT()],
    ),
    signature("remaining", number()),
  ]);
}

function signature(
  name: string,
  type: ts.TypeNode,
  args: ts.ParameterDeclaration[] = [],
  generics?: ts.TypeParameterDeclaration[],
): ts.MethodSignature {
  return f.createMethodSignature(
    undefined,
    name,
    undefined,
    generics,
    args,
    type,
  );
}

function readCallback(): ts.FunctionTypeNode {
  return f.createFunctionTypeNode(
    undefined,
    [parameter("reader", ref("Reader"))],
    item(),
  );
}

function taggedResult(
  success: boolean,
  name: string,
  member: string,
  type: ts.TypeNode,
): ts.FunctionDeclaration {
  const value = f.createObjectLiteralExpression([
    f.createPropertyAssignment(
      "ok",
      success ? f.createTrue() : f.createFalse(),
    ),
    f.createShorthandPropertyAssignment(member),
  ]);
  return f.createFunctionDeclaration(
    undefined,
    undefined,
    name,
    [typeT()],
    [parameter(member, type)],
    result(),
    f.createBlock([f.createReturnStatement(value)], true),
  );
}

export function runtimeError(message: ts.Expression): ts.Expression {
  return f.createNewExpression(id("RuntimeCodecError"), undefined, [message]);
}

function codecErrorFromUnknown(): ts.FunctionDeclaration {
  const instanceOf = (name: string) =>
    f.createBinaryExpression(id("error"), K.InstanceOfKeyword, id(name));
  return f.createFunctionDeclaration(
    undefined,
    undefined,
    "codecErrorFromUnknown",
    undefined,
    [parameter("error", keyword(K.UnknownKeyword))],
    ref("CodecError"),
    f.createBlock(
      [
        f.createIfStatement(
          instanceOf("RuntimeCodecError"),
          f.createBlock([f.createReturnStatement(id("error"))], true),
        ),
        f.createIfStatement(
          instanceOf("Error"),
          f.createBlock(
            [
              f.createReturnStatement(
                runtimeError(
                  f.createPropertyAccessExpression(id("error"), "message"),
                ),
              ),
            ],
            true,
          ),
        ),
        f.createReturnStatement(runtimeError(call("String", id("error")))),
      ],
      true,
    ),
  );
}

function decodeWithBoundary(): ts.FunctionDeclaration {
  const body = f.createTryStatement(
    f.createBlock(
      [
        constant(
          "r",
          f.createNewExpression(id("RuntimeReader"), undefined, [id("b")]),
        ),
        constant("value", call("read", id("r"))),
        f.createIfStatement(
          f.createBinaryExpression(
            method("r", "remaining"),
            K.GreaterThanToken,
            f.createNumericLiteral(0),
          ),
          f.createBlock(
            [
              f.createReturnStatement(
                call("err", runtimeError(str("trailing bytes after decode"))),
              ),
            ],
            true,
          ),
        ),
        f.createReturnStatement(call("ok", id("value"))),
      ],
      true,
    ),
    f.createCatchClause(
      "error",
      f.createBlock(
        [
          f.createReturnStatement(
            call("err", call("codecErrorFromUnknown", id("error"))),
          ),
        ],
        true,
      ),
    ),
    undefined,
  );
  return f.createFunctionDeclaration(
    undefined,
    undefined,
    "decodeWithBoundary",
    [typeT()],
    [parameter("b", input()), parameter("read", readCallback())],
    result(),
    f.createBlock([body], true),
  );
}
