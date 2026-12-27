/* ============================================================
   نشر المنتجات على الموقع (GitHub)
   بيستخدم GitHub Contents API — توكن بيتخزن في متصفح جهازك بس
   ============================================================ */

const CFG_KEY = "mohandes_gh_v1";
const GH_DEFAULT = { owner: "khaled-net-usage-app", repo: "mohandes-store", branch: "main" };
const PRODUCTS_PATH = "products.json";

function getCfg() {
  try {
    const c = JSON.parse(localStorage.getItem(CFG_KEY) || "null");
    if (c && c.token) return Object.assign({}, GH_DEFAULT, c);
  } catch (e) {}
  return null;
}
function setCfg(c) {
  try {
    localStorage.setItem(CFG_KEY, JSON.stringify(c));
  } catch (e) {}
}
function clearCfg() {
  try {
    localStorage.removeItem(CFG_KEY);
  } catch (e) {}
}

/* base64 للعربي */
function b64utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function ghHeaders(cfg) {
  return {
    Authorization: "Bearer " + cfg.token,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

/* يتأكد إن الريبو موجود والتوكن شغال */
async function ghCheck(cfg) {
  const url =
    "https://api.github.com/repos/" +
    encodeURIComponent(cfg.owner) +
    "/" +
    encodeURIComponent(cfg.repo);
  const r = await fetch(url, { headers: ghHeaders(cfg), cache: "no-store" });
  if (r.status === 401) throw new Error("التوكن غلط أو انتهت صلاحيته.");
  if (r.status === 404) throw new Error("مش لاقي الريبو. راجع اسم الحساب واسم الريبو.");
  if (!r.ok) throw new Error("GitHub رجّع خطأ (" + r.status + ").");
  const j = await r.json();
  return j;
}

/* ينشر ملف products.json — بيعدّل الملف لو موجود، وينشئه لو مش موجود */
async function ghPublish(cfg, payload, message) {
  const api =
    "https://api.github.com/repos/" +
    encodeURIComponent(cfg.owner) +
    "/" +
    encodeURIComponent(cfg.repo) +
    "/contents/" +
    PRODUCTS_PATH;
  const branch = cfg.branch || "main";

  let sha = null;
  const g = await fetch(api + "?ref=" + encodeURIComponent(branch) + "&t=" + Date.now(), {
    headers: ghHeaders(cfg),
    cache: "no-store",
  });
  if (g.ok) {
    const j = await g.json();
    sha = j.sha;
  } else if (g.status !== 404) {
    if (g.status === 401) throw new Error("التوكن غلط أو انتهت صلاحيته.");
    if (g.status === 403) throw new Error("التوكن مش عنده صلاحية كتابة على الريبو.");
    throw new Error("مش قادر أقرا الملف من GitHub (" + g.status + ").");
  }

  const body = {
    message: message || "تحديث المنتجات من لوحة التحكم",
    content: b64utf8(JSON.stringify(payload, null, 2)),
    branch: branch,
  };
  if (sha) body.sha = sha;

  let p = await fetch(api, {
    method: "PUT",
    headers: { ...ghHeaders(cfg), "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  // لو الملف اتغيّر في نفس اللحظة، بنجيب النسخة الجديدة ونحاول تاني مرة واحدة
  if (p.status === 409) {
    const g2 = await fetch(api + "?ref=" + encodeURIComponent(branch) + "&t=" + Date.now(), {
      headers: ghHeaders(cfg),
      cache: "no-store",
    });
    if (g2.ok) {
      const j2 = await g2.json();
      body.sha = j2.sha;
      p = await fetch(api, {
        method: "PUT",
        headers: { ...ghHeaders(cfg), "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
    }
  }

  if (p.status === 401) throw new Error("التوكن غلط أو انتهت صلاحيته.");
  if (p.status === 403) throw new Error("التوكن مش عنده صلاحية كتابة على الريبو.");
  if (p.status === 409) throw new Error("الملف اتغيّر من مكان تاني. حاول تاني.");
  if (!p.ok) throw new Error("النشر فشل (" + p.status + ").");
  const out = await p.json();
  return out.commit && out.commit.sha ? out.commit.sha : true;
}
