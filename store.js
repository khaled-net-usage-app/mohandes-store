/* تخزين بسيط على الجهاز — بيحفظ المنتجات والطلبات في المتصفح */
const KEY_P = "mohandes_products_v1";
const KEY_O = "mohandes_orders_v1";

function loadProducts() {
  try {
    const raw = localStorage.getItem(KEY_P);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return SEED_PRODUCTS.map((p) => ({ ...p }));
}
function saveProducts(list) {
  try {
    localStorage.setItem(KEY_P, JSON.stringify(list));
  } catch (e) {}
}
function loadOrders() {
  try {
    const raw = localStorage.getItem(KEY_O);
    if (raw) return JSON.parse(raw);
  } catch (e) {}
  return SEED_ORDERS.map((o) => ({ ...o }));
}
function saveOrders(list) {
  try {
    localStorage.setItem(KEY_O, JSON.stringify(list));
  } catch (e) {}
}

/* رسالة الواتساب اللي بتتبعت مع الطلب */
function orderLink(product) {
  const txt =
    "السلام عليكم 👋\n" +
    "عايز أطلب من " + SHOP.name + ":\n" +
    "• " + product.name + (product.model ? " (" + product.model + ")" : "") + "\n" +
    (product.price ? "السعر: " + product.price + " جنيه\n" : "") +
    "الطلب من الموقع";
  return "https://wa.me/" + SHOP.whatsapp + "?text=" + encodeURIComponent(txt);
}
function waLink(text) {
  return "https://wa.me/" + SHOP.whatsapp + "?text=" + encodeURIComponent(text || "");
}
function egp(n) {
  return Number(n || 0).toLocaleString("en-US");
}

/* بيانات الموقع المنشورة (لو موجودة). لو مفيش، بنرجع للنسخة المحلية.
   الملف بقى صغير، فبنخلي المتصفح يستخدم النسخة المخزنة ويطابقها مع السيرفر
   (لو مفيش تغيير بيرجع ٣٠٤ من غير ما ينزّل حاجة، ولو فيه تغيير بينزل الجديد على طول). */
async function loadPublished() {
  try {
    const r = await fetch("products.json", { cache: "no-cache" });
    if (!r.ok) return null;
    const j = await r.json();
    if (j && Array.isArray(j.products)) return j;
  } catch (e) {}
  return null;
}
