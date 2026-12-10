import { loadCmsState } from "./_lib/cms-defaults.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0");
  res.setHeader("CDN-Cache-Control", "no-store");
  res.setHeader("Vercel-CDN-Cache-Control", "no-store");
  const state = await loadCmsState();

  const publishedProducts = (state.products || [])
    .filter((p) => p.published !== false)
    .map((p) => ({
      ...p,
      url: `/urun/${p.slug}`
    }));

  return res.status(200).json({
    products: publishedProducts,
    categories: (state.categories || []).filter((c) => c.active !== false),
    homepage: state.homepage,
    seo: state.seo,
    pages: state.pages,
    settings: state.settings
  });
}
