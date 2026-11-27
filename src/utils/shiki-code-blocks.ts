// Shiki transformer for blog code blocks (replaces Expressive Code).
//
// Fence options it understands:
//   ```shell output={2-4}       → shell lines get a ❯ prompt, except output lines
//   ... {cursor}                → blinking cursor at that spot (end of line)
//   ```diff lang="toml"         → +/- lines highlighted as TOML with diff markers
//   ```toml title="file.toml"   → caption shows the title instead of the language
//
// Every block is wrapped in <figure class="code-block"> with a caption and a
// copy button (wired up by the script in pages/blog/[id].astro).

type Hast = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: Hast[];
  value?: string;
};

type BlockState = {
  label: string;
  terminal: boolean;
  outputLines: Set<number>;
  diff: Map<number, "add" | "remove">;
  cursorLine?: number;
};

const SHELLS = new Set(["shell", "sh", "bash", "zsh", "console"]);
const CURSOR = "{cursor}";

// Per-block state lives on `this.meta`, the one object Shiki shares between all
// hooks of a single code block (`this.options` is a copy in later hooks).
type Context = { meta: { siteCodeBlock?: BlockState } };

const parseLineRanges = (value: string | undefined) => {
  const lines = new Set<number>();
  for (const part of value?.split(",") ?? []) {
    const [start, end = start] = part.split("-").map(Number);
    for (let n = start; n <= end; n++) lines.add(n);
  }
  return lines;
};

const element = (
  tagName: string,
  properties: Record<string, unknown>,
  children: Hast[] = [],
): Hast => ({ type: "element", tagName, properties, children });

const addClass = (node: Hast, className: string) => {
  const props = (node.properties ??= {});
  const current = props.class;
  props.class = [current, className].filter(Boolean).join(" ");
};

export function codeBlocks() {
  return {
    name: "site-code-blocks",

    preprocess(
      this: Context,
      code: string,
      options: { lang: string; meta?: { __raw?: string } },
    ) {
      const meta = options.meta?.__raw ?? "";
      let lines = code.split("\n");

      // ```diff lang="toml": strip the +/- markers and highlight as TOML.
      const diff = new Map<number, "add" | "remove">();
      if (options.lang === "diff") {
        const realLang = meta.match(/lang="([^"]+)"/)?.[1];
        if (realLang) {
          options.lang = realLang;
          lines = lines.map((line, i) => {
            const match = line.match(/^([+-]) ?(.*)$/);
            if (!match) return line;
            diff.set(i + 1, match[1] === "+" ? "add" : "remove");
            return match[2];
          });
        }
      }

      let cursorLine: number | undefined;
      lines = lines.map((line, i) => {
        if (!line.includes(CURSOR)) return line;
        cursorLine = i + 1;
        return line.replace(` ${CURSOR}`, "").replace(CURSOR, "");
      });

      const terminal = SHELLS.has(options.lang);
      this.meta.siteCodeBlock = {
        label:
          meta.match(/title="([^"]+)"/)?.[1] ??
          (terminal ? "bash" : options.lang),
        terminal,
        outputLines: parseLineRanges(meta.match(/output=\{([^}]+)\}/)?.[1]),
        diff,
        cursorLine,
      };

      return lines.join("\n");
    },

    line(this: Context, node: Hast, line: number) {
      const state = this.meta.siteCodeBlock;
      if (!state) return;
      if (state.terminal && !state.outputLines.has(line)) {
        addClass(node, "is-command");
      }
      const diff = state.diff.get(line);
      if (diff) addClass(node, `is-diff is-${diff}`);
      if (state.cursorLine === line) addClass(node, "has-cursor");
    },

    root(this: Context, root: Hast) {
      const state = this.meta.siteCodeBlock;
      const pre = root.children?.find((child) => child.tagName === "pre");
      if (!state || !pre) return;

      const figure = element(
        "figure",
        { class: state.terminal ? "code-block is-terminal" : "code-block" },
        [
          element("figcaption", { class: "code-block__bar" }, [
            element("span", { class: "code-block__label" }, [
              { type: "text", value: state.label },
            ]),
            element("button", { type: "button", class: "code-block__copy" }, [
              { type: "text", value: "Copy" },
            ]),
          ]),
          pre,
        ],
      );
      root.children = root.children!.map((child) =>
        child === pre ? figure : child,
      );
    },
  };
}
