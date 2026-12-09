// Read-only gallery projection. Images are matched by article and media ID.
// This is not publication approval; never infer review or rights from file existence.
export function galleryEntries(articles, media, category = '', query = '') {
  const q = String(query).normalize('NFKC').trim().toLowerCase();
  return articles.filter(a => a.question && (!category || a.category === category)).flatMap(a => {
    const m = media[a.id];
    if (!m || m.articleId !== a.id || !a.mediaIds?.includes(m.assetId) || m.path !== `assets/web/${m.assetId}.webp`) return [];
    const searchable = [a.title, a.category, a.unit, m.alt].join(' ').normalize('NFKC').toLowerCase();
    return !q || searchable.includes(q) ? [{article: a, media: m}] : [];
  });
}
