interface Location {
  start: { line: number; column: number };
  end: { line: number; column: number };
}

interface Comment {
  type: string;
  value: string;
  loc: Location;
}

interface Identifier {
  type: string;
  name?: string;
  loc: Location;
}

interface Declaration {
  id?: Identifier | null;
  params?: Identifier[];
}

interface Report {
  loc: Location;
  message: string;
}

interface RuleOptions {
  allow?: string[];
  deny?: string[];
}

interface Context {
  options: RuleOptions[];
  sourceCode: { getAllComments(): Comment[] };
  report(report: Report): void;
}

const abbreviations: Record<string, string> = {
  arg: "argument",
  args: "arguments",
  btn: "button",
  buf: "buffer",
  cb: "callback",
  cfg: "configuration",
  cmd: "command",
  cnt: "count",
  conf: "configuration",
  config: "configuration",
  ctx: "context",
  cur: "current",
  curr: "current",
  desc: "description",
  dir: "directory",
  dst: "destination",
  elem: "element",
  env: "environment",
  err: "error",
  ev: "event",
  evt: "event",
  id: "identifier",
  idx: "index",
  info: "information",
  msg: "message",
  num: "number",
  obj: "object",
  opt: "option",
  opts: "options",
  pkg: "package",
  pos: "position",
  prev: "previous",
  ptr: "pointer",
  repo: "repository",
  req: "request",
  res: "response",
  resp: "response",
  ret: "result",
  src: "source",
  str: "text",
  tmp: "temporary",
  val: "value",
};

function declaredNames(declaration: Declaration): Identifier[] {
  const names = declaration.id?.type === "Identifier" ? [declaration.id] : [];
  const parameters = (declaration.params ?? []).filter(
    (parameter) => parameter.type === "Identifier",
  );
  return [...names, ...parameters];
}

const noComments = {
  meta: { docs: { description: "Code carries no comments: rename or extract instead." } },
  create(context: Context) {
    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          context.report({
            loc: comment.loc,
            message:
              "no comments in code: rename or extract, and put the reason in the commit body",
          });
        }
      },
    };
  },
};

const unabbreviated = {
  meta: { docs: { description: "Declared names are long and unabbreviated." } },
  create(context: Context) {
    const options = context.options[0] ?? {};
    const allowed = new Set(options.allow ?? []);
    const denied = new Map(Object.entries(abbreviations));
    for (const name of options.deny ?? []) {
      denied.set(name, "the full word");
    }
    const check = (declaration: Declaration) => {
      for (const identifier of declaredNames(declaration)) {
        const name = identifier.name ?? "";
        const replacement = denied.get(name);
        if (replacement !== undefined && !allowed.has(name)) {
          context.report({ loc: identifier.loc, message: `${replacement}, not ${name}` });
        }
      }
    };
    return {
      VariableDeclarator: check,
      FunctionDeclaration: check,
      FunctionExpression: check,
      ArrowFunctionExpression: check,
    };
  },
};

export default {
  meta: { name: "flint" },
  rules: {
    "no-comments": noComments,
    unabbreviated,
  },
};
