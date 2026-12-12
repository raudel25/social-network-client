import DOMPurify from "dompurify";

// Posts, comments and bios are stored with both representations: the HTML to
// display them and the plain text to search and preview them.
export interface RichText {
  html: string;
  text: string;
}

export const EMPTY_RICH_TEXT: RichText = { html: "", text: "" };

const ALLOWED_TAGS = [
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "ul",
  "ol",
  "li",
  "blockquote",
  "code",
  "pre",
  "a",
];

// The HTML comes from other users: only formatting survives, never scripts,
// handlers or styles.
export function sanitizeHtml(html: string): string {
  return DOMPurify.sanitize(html, { ALLOWED_TAGS, ALLOWED_ATTR: ["href"] });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// For plain-text inputs (comments): every line becomes a paragraph.
export function plainTextToRichText(text: string): RichText {
  const trimmed = text.trim();
  const html = trimmed
    .split("\n")
    .map((line) => `<p>${escapeHtml(line)}</p>`)
    .join("");
  return { html, text: trimmed };
}

export const isBlank = (richText: RichText) => richText.text.trim().length === 0;
