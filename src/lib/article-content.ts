const entities: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (character) => entities[character]);

export const headingId = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const inline = (text: string): string => {
  const tokens = /(\[([^\]]+)\]\(((?:https:\/\/|\/(?!\/)|#)[^\s)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*)/g;
  let html = "";
  let offset = 0;

  for (const match of text.matchAll(tokens)) {
    const [, token, label, url, bold, emphasis] = match;
    html += escapeHtml(text.slice(offset, match.index));
    if (label) {
      html += '<a href="' + escapeHtml(url) + '">' + escapeHtml(label) + '</a>';
    } else {
      const tag = bold ? "strong" : "em";
      html += '<' + tag + '>' + escapeHtml(bold ?? emphasis) + '</' + tag + '>';
    }
    offset = match.index + token.length;
  }

  return html + escapeHtml(text.slice(offset));
};

export const renderArticleContent = (blocks: string[]) => {
  const html: string[] = [];
  let openList: "ul" | "ol" | undefined;

  for (const block of blocks) {
    const bullet = block.match(/^(-|\d+\.)\s(.+)$/);
    const list = bullet ? (bullet[1] === "-" ? "ul" : "ol") : undefined;
    if (openList !== list) {
      if (openList) html.push('</' + openList + '>');
      if (list) html.push('<' + list + '>');
      openList = list;
    }

    const heading = block.match(/^(#{2,3}) (.+)$/);
    const image = block.match(/^!\[([^\]]*)\]\((\/[^\s)]+)\)$/);
    if (bullet) {
      html.push('<li>' + inline(bullet[2]) + '</li>');
    } else if (heading) {
      const tag = 'h' + heading[1].length;
      html.push('<' + tag + ' id="' + headingId(heading[2]) + '">' + escapeHtml(heading[2]) + '</' + tag + '>');
    } else if (image) {
      const alt = escapeHtml(image[1]);
      const caption = alt ? '<figcaption>' + alt + '</figcaption>' : '';
      html.push('<figure><img src="' + escapeHtml(image[2]) + '" alt="' + alt + '" loading="lazy" width="320">' + caption + '</figure>');
    } else if (block.startsWith("Arabic: ")) {
      html.push('<p><strong>Arabic</strong> <span lang="ar" dir="rtl">' + escapeHtml(block.slice(8)) + '</span></p>');
    } else {
      html.push('<p>' + inline(block) + '</p>');
    }
  }

  if (openList) html.push('</' + openList + '>');
  return html.join("\n");
};
