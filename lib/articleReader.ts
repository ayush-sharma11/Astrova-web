import { JSDOM } from "jsdom";
import { Readability } from "@mozilla/readability";
import DOMPurify from "isomorphic-dompurify";

export interface ReadableArticle {
  title: string;
  byline: string | null;
  siteName: string | null;
  content: string;
  sourceUrl: string;
}

const BLOCKED_HOSTNAME_PATTERNS = [
  /^localhost$/i,
  /^127\./,
  /^10\./,
  /^172\.(1[6-9]|2\d|3[01])\./,
  /^192\.168\./,
  /^169\.254\./,
  /^0\.0\.0\.0$/,
  /^\[?::1\]?$/,
];

// Some sites lay out a byline/timestamp row with flex + gap CSS, e.g.
// `<a>Jane Doe</a><time>Dec 1</time>` with no whitespace between the tags.
// We strip inline styles above, so that gap disappears and the two run
// together visually. Insert a real space after inline runs when the next
// character isn't already whitespace or another tag.
function addInlineSpacing(html: string): string {
  return html.replace(/(<\/(?:a|strong|b|em|time)>)(?=[A-Za-z0-9]|<(?!\/))/g, "$1 ");
}

function isSafeArticleUrl(value: string): boolean {
  try {
    const u = new URL(value);
    if (u.protocol !== "http:" && u.protocol !== "https:") return false;
    return !BLOCKED_HOSTNAME_PATTERNS.some((re) => re.test(u.hostname));
  } catch {
    return false;
  }
}

/**
 * Fetches an article and extracts its readable content server-side, so it
 * can be read inside Astrova instead of leaving the app. Returns an error
 * string instead of throwing — callers always have a "read on the original
 * site instead" fallback, so there's no reason to dead-end on failure.
 */
export async function extractArticle(
  url: string
): Promise<{ article: ReadableArticle } | { error: string }> {
  if (!isSafeArticleUrl(url)) {
    return { error: "That doesn't look like a valid article link." };
  }

  let res: Response;
  try {
    res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; AstrovaWeb/1.0; +reader mode)" },
      next: { revalidate: 3600 },
    });
  } catch {
    return { error: "Couldn't reach that article." };
  }

  if (!res.ok) {
    return { error: "That article couldn't be loaded." };
  }

  const html = await res.text();
  const dom = new JSDOM(html, { url });
  const parsed = new Readability(dom.window.document).parse();

  if (!parsed || !parsed.content) {
    return { error: "Couldn't extract a readable version of this article." };
  }

  DOMPurify.addHook("afterSanitizeAttributes", (node) => {
    if (node.tagName === "A") {
      node.setAttribute("target", "_blank");
      node.setAttribute("rel", "noopener noreferrer");
    }
  });
  // Drop inline style/class from the source site: they carry layout tricks
  // (fixed widths, aspect-ratio spacer padding, light-theme colors) that
  // fight our own article-content styling instead of helping it.
  const content = addInlineSpacing(
    DOMPurify.sanitize(parsed.content, { FORBID_ATTR: ["style", "class", "width", "height"] })
  );
  DOMPurify.removeAllHooks();

  return {
    article: {
      title: parsed.title || "Untitled",
      byline: parsed.byline || null,
      siteName: parsed.siteName || new URL(url).hostname.replace(/^www\./, ""),
      content,
      sourceUrl: url,
    },
  };
}
