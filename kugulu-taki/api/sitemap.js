import { loadCmsState } from "./_lib/cms-defaults.js";

const SITE = "https://www.kugulutaki.com";

export default async function handler(req, res) {
  const state = await loadCmsState();
  const today = new Date().toISOString().slice(0, 10);

  const staticUrls = [
    {
      loc: `${SITE}/`,
      priority: "1.0",
      changefreq: "weekly",
      images: [
        `${SITE}/public/images/logo.png?v=10`,
        `${SITE}/public/images/kugulu-kolye-koleksiyon-vitrin.jpg`
      ]
    },
    { loc: `${SITE}/kugulu-kolye`, priority: "0.95", changefreq: "weekly" },
    { loc: `${SITE}/kategori/gumus-kugu-kolyeler`, priority: "0.9", changefreq: "weekly" },
    { loc: `${SITE}/kategori/gold-kugu-kolyeler`, priority: "0.9", changefreq: "weekly" },
    { loc: `${SITE}/kategori/pembe-tasli-kugu-kolyeler`, priority: "0.9", changefreq: "weekly" },
    { loc: `${SITE}/kategori/markiz-tasli-kugu-kolyeler`, priority: "0.9", changefreq: "weekly" },
    { loc: `${SITE}/kugu-kolyesinin-anlami`, priority: "0.85", changefreq: "monthly" },
    { loc: `${SITE}/sertifika`, priority: "0.8", changefreq: "monthly" },
    { loc: `${SITE}/kugulu-kolye-hediye-rehberi`, priority: "0.85", changefreq: "monthly" },
    { loc: `${SITE}/kugulu-kolye-secim-rehberi`, priority: "0.85", changefreq: "monthly" },
    { loc: `${SITE}/siparis-takip`, priority: "0.75", changefreq: "monthly" },
    { loc: `${SITE}/hakkimizda`, priority: "0.6", changefreq: "monthly" },
    { loc: `${SITE}/iletisim`, priority: "0.6", changefreq: "monthly" },
    { loc: `${SITE}/kargo-ve-iade`, priority: "0.6", changefreq: "monthly" },
    { loc: `${SITE}/gizlilik-politikasi`, priority: "0.5", changefreq: "monthly" }
  ];

  const productUrls = (state.products || [])
    .filter((p) => p.published !== false && p.slug)
    .map((p) => ({
      loc: `${SITE}/urun/${p.slug}`,
      priority: "0.9",
      changefreq: "weekly"
    }));

  const allUrls = [...staticUrls, ...productUrls];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${allUrls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>${(u.images || [])
      .map((img) => `\n    <image:image><image:loc>${img.replace(/&/g, "&amp;")}</image:loc></image:image>`)
      .join("")}
  </url>`
  )
  .join("\n")}
</urlset>`;

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
  return res.status(200).send(xml);
}
