const MARKER_RE = /^<!--\s*(ko|jp|ja|es)\s*-->$/i;
const YOUTUBE_RE = /^::youtube\[([A-Za-z0-9_-]{11})(?:\s+([^\]]+))?\]$/;

const KNOWN_HTML_TAGS = new Set([
  'a', 'abbr', 'b', 'blockquote', 'br', 'button', 'caption', 'cite', 'code', 'col', 'colgroup',
  'dd', 'del', 'details', 'dfn', 'div', 'dl', 'dt', 'em', 'figcaption', 'figure', 'h1', 'h2',
  'h3', 'h4', 'h5', 'h6', 'hr', 'i', 'iframe', 'img', 'ins', 'kbd', 'li', 'mark', 'ol', 'p',
  'picture', 'pre', 'q', 'rp', 'rt', 'ruby', 's', 'samp', 'section', 'small', 'source', 'span',
  'strong', 'sub', 'summary', 'sup', 'table', 'tbody', 'td', 'tfoot', 'th', 'thead', 'time', 'tr',
  'u', 'ul', 'var', 'video', 'wbr',
]);

function escapeUnknownHtmlInInline(node) {
  if (!node || !Array.isArray(node.children)) return node;
  const nextChildren = [];
  for (const child of node.children) {
    const processed = escapeUnknownHtmlInInline(child);
    if (processed.type === 'delete') {
      nextChildren.push({ type: 'text', value: '~' });
      nextChildren.push(...(processed.children || []));
      nextChildren.push({ type: 'text', value: '~' });
    } else if (processed.type === 'html' && typeof processed.value === 'string') {
      const trimmed = processed.value.trim();
      const tagMatch = trimmed.match(/^<\/?([a-zA-Z][a-zA-Z0-9-]*)(?=[\s/>])/);
      if (tagMatch && !KNOWN_HTML_TAGS.has(tagMatch[1].toLowerCase())) {
        // Preserve tour/album titles in angle brackets like <RUN IT SEOUL SPECIAL> or <XX : COSMOS>
        nextChildren.push({ type: 'text', value: processed.value });
      } else {
        nextChildren.push(processed);
      }
    } else {
      nextChildren.push(processed);
    }
  }
  node.children = nextChildren;
  return node;
}

function transformInlineEmbeds(nodes) {
  return nodes.map((rawNode) => {
    const node = escapeUnknownHtmlInInline(rawNode);
    if (
      node.type === 'paragraph' &&
      node.children?.length === 1 &&
      node.children[0].type === 'text'
    ) {
      const m = node.children[0].value.trim().match(YOUTUBE_RE);
      if (m) {
        const videoId = m[1];
        const title = (m[2] || 'Official K-Pop Video').replace(/"/g, '&quot;');
        return {
          type: 'html',
          value: `<div class="lite-yt" data-yt-id="${videoId}" data-yt-title="${title}" role="button" tabindex="0" aria-label="Play YouTube video: ${title}"><img src="https://i.ytimg.com/vi/${videoId}/hqdefault.jpg" alt="${title}" loading="lazy" decoding="async" width="480" height="360" /><span class="lite-yt-play" aria-hidden="true">▶</span><span class="lite-yt-badge">YouTube</span></div>`,
        };
      }
    }
    return node;
  });
}

export function remarkBilingual() {
  return (tree) => {
    const children = tree.children;
    const sections = { en: [] };
    let currentLang = 'en';

    for (const node of children) {
      if (node.type === 'html') {
        const match = node.value.trim().match(MARKER_RE);
        if (match) {
          const raw = match[1].toLowerCase();
          currentLang = raw === 'ja' ? 'jp' : raw;
          if (!sections[currentLang]) {
            sections[currentLang] = [];
          }
          continue;
        }
      }
      sections[currentLang].push(node);
    }

    const newChildren = [];
    for (const [lang, nodes] of Object.entries(sections)) {
      if (nodes.length === 0) continue;
      newChildren.push({ type: 'html', value: `<!--kpop-lang-start:${lang}-->` });
      newChildren.push(...transformInlineEmbeds(nodes));
      newChildren.push({ type: 'html', value: `<!--kpop-lang-end:${lang}-->` });
    }

    tree.children = newChildren;
  };
}
