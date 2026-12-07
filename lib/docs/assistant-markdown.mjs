/**
 * Turns a docs page's processed MDX text into the plain Markdown Kajtek reads.
 * Kajtek reads a limited number of characters per page and keeps only absolute
 * links, so this drops the MDX the HTML page needs (component wrappers, image
 * placeholders, escapes, table padding) and makes every site link absolute.
 * Fenced code blocks are left as they are (only un-indented with their wrapper).
 *
 * @typedef {{
 *   pageUrl: string,
 *   absolute: (path: string) => string,
 *   locale?: string,
 * }} AssistantMarkdownOptions
 */

const FENCE = /^(\s*)(`{3,}|~{3,})/;
const TAG_LINE = /^<(\/?)([A-Z][\w.]*)((?:\s+[^>]*?)?)\s*(\/?)>$/;
const INLINE_BLOCK = /^<([A-Z][\w.]*)((?:\s+[^>]*?)?)>(.*)<\/\1>$/;
const MDX_COMMENT = /^\{\/\*[\s\S]*\*\/\}$/;
const IMG = /<img\b[^>]*?\/?>/g;
const LINK_TARGET = /\]\(((?:\/|#)[^)\s]*)((?:\s+"[^"]*")?)\)/g;
const TABLE_SEPARATOR_CELL = /^:?-+:?$/;

/** @param {string} text */
function decodeEntities(text) {
  return text
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCodePoint(parseInt(dec, 10)));
}

/** @param {string} attrs @param {string} name */
function attr(attrs, name) {
  const match = new RegExp(`\\b${name}=(?:"([^"]*)"|'([^']*)'|\\{"([^"]*)"\\})`).exec(attrs);
  return match ? decodeEntities(match[1] ?? match[2] ?? match[3] ?? '') : undefined;
}

/** @param {string} target @param {AssistantMarkdownOptions} options */
function absoluteTarget(target, options) {
  if (target.startsWith('#')) return `${options.pageUrl.split('#')[0]}${target}`;
  if (target.startsWith('//')) return target;
  return options.absolute(target);
}

/** @param {string} line */
function compactTableRow(line) {
  const cells = line
    .trim()
    .replace(/^\|/, '')
    .replace(/(?<!\\)\|$/, '')
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim());
  const separator = cells.length > 0 && cells.every((cell) => TABLE_SEPARATOR_CELL.test(cell));
  const row = separator
    ? cells.map((cell) => `${cell.startsWith(':') ? ':' : ''}---${cell.endsWith(':') ? ':' : ''}`)
    : cells;
  return `| ${row.join(' | ')} |`;
}

/** @param {string} line @param {AssistantMarkdownOptions} options */
function inline(line, options) {
  const screenshot = options.locale === 'pl' ? 'Zrzut ekranu' : 'Screenshot';
  let out = line.replace(IMG, (tag) => {
    const alt = attr(tag, 'alt')?.trim();
    return alt ? `_${screenshot}: ${alt}_` : '';
  });
  out = out.replace(LINK_TARGET, (_m, target, title) => `](${absoluteTarget(target, options)}${title})`);
  out = decodeEntities(out.replace(/\\([{}])/g, '$1'));
  if (/^\s*\|.*\|\s*$/.test(out)) out = compactTableRow(out);
  return out.trimEnd();
}

/**
 * @param {string} markdown the page's `getText('processed')` text
 * @param {AssistantMarkdownOptions} options
 * @returns {string}
 */
export function assistantMarkdown(markdown, options) {
  /** @type {string[]} */
  const out = [];
  /** @type {Array<{ name: string, indent: number, card?: { title: string, href?: string, text: string[] } }>} */
  const stack = [];
  /** @type {{ char: string, length: number } | null} */
  let fence = null;
  /** The index in `out` of the last card's list item, to keep the cards one tight list. */
  let lastCardLine = -1;

  const callouts = () => stack.filter((entry) => entry.name === 'Callout').length;
  const card = () => [...stack].reverse().find((entry) => entry.card)?.card;
  const dedent = (/** @type {string} */ line) => {
    const top = stack.at(-1);
    if (!top) return line;
    const leading = /^[ \t]*/.exec(line)?.[0].length ?? 0;
    return line.slice(Math.min(leading, top.indent + 2));
  };
  const emit = (/** @type {string} */ line) => {
    const depth = callouts();
    const quoted = depth > 0 ? `${'>'.repeat(depth)}${line ? ` ${line}` : ''}` : line;
    const blank = quoted.trim() === '' || /^>+$/.test(quoted.trim());
    if (blank && !fence) {
      const last = out.at(-1);
      if (last === undefined || last.trim() === '' || /^>+$/.test(last.trim())) return;
    }
    out.push(quoted);
  };
  const closeCard = (/** @type {{ title: string, href?: string, text: string[] }} */ done) => {
    const label = done.href ? `[${done.title}](${absoluteTarget(done.href, options)})` : done.title;
    const text = done.text.join(' ').trim();
    if (lastCardLine === out.length - 2 && out.at(-1) === '') out.pop();
    lastCardLine = out.length;
    emit(`- ${label}${text ? `: ${text}` : ''}`);
  };
  const open = (/** @type {string} */ name, /** @type {string} */ attrs, /** @type {number} */ indent) => {
    const title = attr(attrs, 'title');
    if (name === 'Card') {
      stack.push({ name, indent, card: { title: title ?? '', href: attr(attrs, 'href'), text: [] } });
      return;
    }
    stack.push({ name, indent });
    if (title) emit(`**${title}**`);
  };
  const close = (/** @type {string} */ name) => {
    const index = stack.map((entry) => entry.name).lastIndexOf(name);
    if (index === -1) return;
    const closed = stack.splice(index);
    if (closed[0].card) closeCard(closed[0].card);
    if (name === 'Callout') {
      while (out.length > 0 && /^>+$/.test(out.at(-1)?.trim() ?? '')) out.pop();
      emit('');
    }
  };

  for (const raw of markdown.split('\n')) {
    if (fence) {
      emit(dedent(raw).trimEnd());
      const match = FENCE.exec(raw);
      if (match && match[2][0] === fence.char && match[2].length >= fence.length && raw.trim() === match[2]) fence = null;
      continue;
    }
    const opening = FENCE.exec(raw);
    if (opening) {
      emit(dedent(raw).trimEnd());
      fence = { char: opening[2][0], length: opening[2].length };
      continue;
    }

    const trimmed = raw.trim();
    const indent = raw.length - raw.trimStart().length;
    if (MDX_COMMENT.test(trimmed)) continue;

    const block = INLINE_BLOCK.exec(trimmed);
    if (block) {
      open(block[1], block[2], indent);
      const current = card();
      const content = inline(block[3].trim(), options);
      if (current) current.text.push(content);
      else emit(content);
      close(block[1]);
      continue;
    }

    const tag = TAG_LINE.exec(trimmed);
    if (tag) {
      const [, closing, name, attrs, selfClosing] = tag;
      if (closing) close(name);
      else {
        open(name, attrs, indent);
        if (selfClosing) close(name);
      }
      continue;
    }

    const line = inline(dedent(raw), options);
    const current = card();
    if (current) {
      if (line.trim()) current.text.push(line.trim());
      continue;
    }
    emit(line);
  }

  return out.join('\n').trim();
}
