const ALLOWED_TAGS = new Set([
  "p",
  "h1",
  "h2",
  "strong",
  "em",
  "br",
  "ul",
  "ol",
  "li",
]);

const font = "'Helvetica Neue', Helvetica, Arial, sans-serif";

const bodyStyle = `font-family:${font};color:#3a3a3a;font-size:16px;line-height:1.7;text-align:left;`;

const TAG_STYLES: Record<string, string> = {
  h1: `font-family:${font};color:#141414;font-size:32px;font-weight:700;line-height:1.2;letter-spacing:-0.02em;text-align:left;margin:0 0 22px;`,
  h2: `font-family:${font};color:#141414;font-size:24px;font-weight:700;line-height:1.25;letter-spacing:-0.01em;text-align:left;margin:0 0 16px;`,
  p: `${bodyStyle}margin:0 0 18px;`,
  ul: `${bodyStyle}margin:0 0 18px;padding:0 0 0 22px;`,
  ol: `${bodyStyle}margin:0 0 18px;padding:0 0 0 22px;`,
  li: "margin:0 0 6px;",
  strong: "font-weight:700;",
  em: "font-style:italic;",
};

export const EDITOR_INTRO_LETTER_HTML = [
  "<h1>A Season of Shared Purpose</h1>",
  "<p>It is the custom at this time of year to take stock, and so we have. Sport, for all its energy and excitement, rests on a quieter foundation: the people and partnerships.</p>",
  "<p>Across the sporting community this year, athletes, coaches, families, and sports organizations poured their hearts into every season, and we are grateful to have shared in that work alongside them.</p>",
  "<p>Our favorite part of the year? Partnering with Freestyle Canada at mid-year to launch their new app. We built it from the ground up, designed to connect and serve their members in ways that feel native to how the Freestyle Ski community actually moves. It's the kind of work that reminds us why we do this in the first place.</p>",
  "<p>To everyone who joined us on this journey this year, thank you. From our team to yours, we hope your holidays are peaceful, joyful, and full of the moments that matter most.</p>",
  "<p><strong>Aaron Glenn,</strong><br />CEO<br />Ascend App</p>",
].join("");

function decodeEntities(value: string) {
  return value.replace(
    /&(#x?[0-9a-f]+|[a-z]+);/gi,
    (entity, body: string) => {
      const key = body.toLowerCase();
      if (key.startsWith("#x") || key.startsWith("#")) {
        const code = key.startsWith("#x")
          ? Number.parseInt(key.slice(2), 16)
          : Number.parseInt(key.slice(1), 10);
        if (!Number.isInteger(code) || code < 0 || code > 0x10ffff) {
          return entity;
        }
        return String.fromCodePoint(code);
      }

      if (key === "amp") return "&";
      if (key === "lt") return "<";
      if (key === "gt") return ">";
      if (key === "quot") return '"';
      if (key === "apos" || key === "#39") return "'";
      if (key === "nbsp") return " ";
      return entity;
    },
  );
}

/** Keep a small set of formatting tags and drop attributes. */
export function sanitizeEditorHtml(html: string) {
  const withoutDanger = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(
      /<(script|style|iframe|object|embed|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,
      "",
    )
    .replace(/<(script|style|iframe|object|embed|noscript)\b[^>]*\/?>/gi, "");

  return withoutDanger
    .replace(/<\/?([a-zA-Z0-9]+)(\s[^<>]*)?>/g, (match, rawTag: string) => {
      const tag = rawTag.toLowerCase();
      if (!ALLOWED_TAGS.has(tag)) return "";
      if (match.startsWith("</")) return `</${tag}>`;
      if (tag === "br") return "<br />";
      return `<${tag}>`;
    })
    .replace(/<(h1|h2)>(\s|<br \/>)*<\/\1>/gi, "")
    .replace(/(?:<p>(\s|<br \/>)*<\/p>)+$/gi, "")
    .replace(/\u0000/g, "")
    .trim();
}

export function stripHtml(value: string) {
  const withBreaks = value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|h1|h2|li|ul|ol)>/gi, "\n")
    .replace(/<[^>]+>/g, "");

  return decodeEntities(withBreaks)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function normalizeEditorHtml(html: string) {
  const clean = sanitizeEditorHtml(html);
  if (!stripHtml(clean)) return "";
  return clean;
}

export function firstHeadingText(html: string) {
  const match = sanitizeEditorHtml(html).match(/<h[12]>([\s\S]*?)<\/h[12]>/i);
  if (!match) return "";
  return stripHtml(match[1]);
}

/** Plain text for the Ascend template, without repeating a heading stored in the HTML. */
export function plainArticleText(title: string, description: string) {
  const text = stripHtml(description);
  const heading = stripHtml(title).trim();
  if (!heading) return text;
  if (text === heading) return "";
  if (text.startsWith(`${heading}\n`) || text.startsWith(`${heading} `)) {
    return text.slice(heading.length).trim();
  }
  return text;
}

/** Sanitized HTML with inline styles email clients can render. Plain text returns empty. */
export function styleEditorHtml(html: string) {
  const clean = sanitizeEditorHtml(html);
  if (!stripHtml(clean) || !/<\/?[a-z][^>]*>/i.test(clean)) return "";

  return clean.replace(/<\/?([a-z0-9]+)\s*\/?>/gi, (match, rawTag: string) => {
    const tag = rawTag.toLowerCase();
    if (match.startsWith("</")) return `</${tag}>`;
    if (tag === "br") return "<br />";
    const style = TAG_STYLES[tag];
    return style ? `<${tag} style="${style}">` : `<${tag}>`;
  });
}
