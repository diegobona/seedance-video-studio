// Public labels only; URLs, provider IDs and generation prompts keep their values.
export function modelDisplayNames(text, { preserveModelNames = false } = {}) {
  const copy = String(text).replace(/\bMiniMax[\s-]+H3(?:[\s-]+Max[\s-]+Turbo)?\b/gi, 'Video generator')
    .replace(/\b(Seedance)\s*2\.5(?!\d|\.\d)/gi, (_, brand) => `${brand} 2.0`)
    .replace(/\bS2\.5(?!\d|\.\d)/gi, label => label.replace('2.5', '2.0'));
  if (preserveModelNames) return copy;
  return copy.replace(/\bGPT[\s-]*Image\s*2(?![.\d])/gi, 'GPT Image 2.5')
    .replace(/\bH3\b/g, 'Video generator').replace(/\bG2\b(?!\.)/g, 'G2.5');
}

export function withModelDisplayNames(html) {
  const zh = /<html\b[^>]*\blang=["']zh/i.test(html);
  const display = text => modelDisplayNames(text).replace(/Video generator/g, zh ? '视频生成器' : 'Video generator');
  return html.replace(/<script\b[\s\S]*?<\/script>|<style\b[\s\S]*?<\/style>|<[^>]*>|[^<]+/gi, part => {
    if (/^<(?:style|!--)/i.test(part)) return part;
    if (/^<script\b/i.test(part)) {
      if (!/\btype=["']application\/ld\+json["']/i.test(part)) return part;
      // Only human-readable schema fields are copy, never resource URLs or IDs.
      return part.replace(/"(name|headline|description|text|caption|alternateName)"\s*:\s*("(?:\\.|[^"\\])*")/g,
        (match, key, value) => `"${key}":${JSON.stringify(display(JSON.parse(value)))}`);
    }
    if (!part.startsWith('<')) return display(part);
    // Keep href/src, model values, data attributes and provider identifiers intact.
    return part.replace(/\b(title|alt|aria-label|placeholder|content)=("[^"]*"|'[^']*')/gi,
      (_, attribute, quoted) => attribute.toLowerCase() === 'content' && /^https?:\/\//i.test(quoted.slice(1,-1))
        ? `${attribute}=${quoted}` : `${attribute}=${quoted[0]}${display(quoted.slice(1,-1))}${quoted[0]}`);
  });
}
