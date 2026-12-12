import { describe, expect, it } from "vitest";
import { plainTextToRichText, sanitizeHtml } from "./richText";

describe("sanitizeHtml", () => {
  it("keeps formatting", () => {
    const html = "<p><strong>bold</strong> and <em>italic</em></p><ul><li>item</li></ul>";
    expect(sanitizeHtml(html)).toBe(html);
  });

  it("drops scripts, event handlers and styles", () => {
    const html = `<p style="color:red" onclick="steal()">hi<script>steal()</script><img src=x onerror="steal()"></p>`;
    expect(sanitizeHtml(html)).toBe("<p>hi</p>");
  });

  it("drops javascript: links", () => {
    expect(sanitizeHtml(`<a href="javascript:steal()">click</a>`)).toBe("<a>click</a>");
  });
});

describe("plainTextToRichText", () => {
  it("escapes the text, so a comment can never inject HTML", () => {
    expect(plainTextToRichText(`<img src=x onerror="steal()">`).html).toBe(
      "<p>&lt;img src=x onerror=&quot;steal()&quot;&gt;</p>",
    );
  });

  it("turns every line into a paragraph and trims the text", () => {
    expect(plainTextToRichText("  one\ntwo  ")).toEqual({
      html: "<p>one</p><p>two</p>",
      text: "one\ntwo",
    });
  });
});
