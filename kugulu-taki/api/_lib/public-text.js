// Müşteriye gösterilen ürün metinlerini düzeltir. Yönetim panelindeki kayıtlı veriye dokunmaz.

// Taşların zirkon olduğu tedarikçiden doğrulanınca true yap: panelde yazan "zirkon" metinleri aynen görünür.
const ZIRKON_DOGRULANDI = false;

export function softenStone(text) {
  if (ZIRKON_DOGRULANDI || typeof text !== "string") return text;
  return text
    .replace(/ZİRKON TAŞ/g, "IŞILTILI TAŞ")
    .replace(/ZİRKON/g, "TAŞ")
    // Önünde zaten bir sıfat varsa yalnızca "zirkon" çıkar: "markiz kesim zirkon taşlar" -> "markiz kesim taşlar"
    .replace(/(kesim|markiz|damla|beyaz|pembe|ışıltılı) zirkon (?=taş)/gi, "$1 ")
    .replace(/Zirkon (?=taş)/g, "Işıltılı ")
    .replace(/zirkon (?=taş)/gi, "ışıltılı ")
    .replace(/Zirkon/g, "Taş")
    .replace(/zirkon/g, "taş");
}

// Kaplama ürün gerçek gümüş sanılmasın: "Gümüş Kuğu" -> "Gümüş Renk Kuğu"
export function clarifySilver(text) {
  if (typeof text !== "string") return text;
  return text
    .replace(/(?<!925 |ayar )Gümüş(?=\s+[\p{Lu}&])(?!\s+(?:Renk|Tonlu))/gu, "Gümüş Renk")
    .replace(/(?<!925 |ayar )(gümüş)(?=\s)(?!\s+(?:renk|tonlu))/giu, (m, w, at, all) =>
      /^\s+(Renk|Tonlu)/.test(all.slice(at + w.length)) ? m : m === "GÜMÜŞ" ? "GÜMÜŞ RENK" : `${m} renk`
    );
}

export const publicText = (text) => clarifySilver(softenStone(text));

const FIELDS = ["name", "shortName", "subtitle", "metal", "stoneColor", "description", "seoTitle", "seoDescription"];

export function publicProduct(product) {
  const out = { ...product };
  for (const key of FIELDS) if (typeof out[key] === "string") out[key] = publicText(out[key]);
  for (const key of ["highlights", "imageAlts"]) if (Array.isArray(out[key])) out[key] = out[key].map(publicText);
  return out;
}

export const isAvailable = (p) => p.inStock !== false && (p.stock == null || Number(p.stock) > 0);

// Yayındaki ürünler; stokta olmayanlar sona (kendi aralarındaki sıra korunur)
export function publicProducts(state) {
  return (state.products || [])
    .filter((p) => p.published !== false)
    .map(publicProduct)
    .sort((a, b) => Number(isAvailable(b)) - Number(isAvailable(a)));
}

export function publicSeo(seo) {
  if (!seo) return seo;
  return { ...seo, homeTitle: publicText(seo.homeTitle), homeDescription: publicText(seo.homeDescription) };
}
