export type TokenKind = "k" | "s" | "n" | "c" | "f" | "t" | "p";
export type Token = readonly [TokenKind, string];
export type Line = readonly Token[];

const KEYWORDS = new Set([
  "package",
  "import",
  "func",
  "return",
  "for",
  "range",
  "if",
  "else",
  "continue",
  "var",
  "const",
  "type",
  "struct",
  "nil",
  "err",
  "class",
  "extends",
  "final",
  "required",
  "this",
  "super",
  "override",
  "export",
  "default",
  "async",
  "await",
  "function",
  "let",
  "new",
  "true",
  "false",
  "null",
]);

const PATTERN =
  /(\/\/.*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)|(\b\d+(?:\.\d+)?\b)|(@?[A-Za-z_][A-Za-z0-9_]*)|(\s+)|([^\sA-Za-z0-9_"'`]+)/gy;

function classify(word: string, rest: string): TokenKind {
  if (KEYWORDS.has(word) || word.startsWith("@")) return "k";
  if (/^\s*\(/.test(rest)) return "f";
  if (/^[A-Z]/.test(word)) return "t";
  return "p";
}

export function highlight(code: string): Line[] {
  return code.split("\n").map((source) => {
    const line: Token[] = [];
    PATTERN.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = PATTERN.exec(source))) {
      const [text, comment, str, num, word] = match;
      const kind: TokenKind = comment
        ? "c"
        : str
          ? "s"
          : num
            ? "n"
            : word
              ? classify(word, source.slice(PATTERN.lastIndex))
              : "p";
      const last = line.at(-1);
      if (last && last[0] === kind && kind === "p") line[line.length - 1] = ["p", last[1] + text];
      else line.push([kind, text]);
    }
    return line;
  });
}
