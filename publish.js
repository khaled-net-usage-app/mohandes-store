/* ============================================================
   نشر المنتجات على الموقع (GitHub)
   بيستخدم GitHub Contents API — توكن بيتخزن في متصفح جهازك بس

   الصور: كل صورة منتج بتترفع ملف لوحدها في مجلد img/
   والمنتج بيشاور على اسم الملف (زي img/m1-63eb5995.jpg).
   اسم الملف فيه بصمة الصورة، فلو غيّرت صورة منتج بيتعمل ملف جديد
   ومفيش خطر إن صورة منتج تانية تتغيّر معاها.
   ============================================================ */

const CFG_KEY = "mohandes_gh_v1";
const GH_DEFAULT = { owner: "khaled-net-usage-app", repo: "mohandes-store", branch: "main" };
const PRODUCTS_PATH = "products.json";
const IMG_DIR = "img";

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

/* ---------- أدوات ---------- */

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

function isDataImg(s) {
  return typeof s === "string" && s.slice(0, 5) === "data:";
}

function dataUrlToBytes(dataUrl) {
  const i = dataUrl.indexOf(",");
  const bin = atob(dataUrl.slice(i + 1));
  const out = new Uint8Array(bin.length);
  for (let k = 0; k < bin.length; k++) out[k] = bin.charCodeAt(k);
  return out;
}

function bytesToB64(bytes) {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

/* بصمة قصيرة للصورة (مش تشفير، مجرد اسم ملف مختلف لكل صورة) */
function shortHash(bytes) {
  let h = 0x811c9dc5;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = (h + ((h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24))) >>> 0;
  }
  return ("0000000" + h.toString(16)).slice(-8);
}

function safeName(s) {
  const out = String(s || "p").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 40);
  return out || "p";
}

/* مسار الملف في الريبو لصورة منتج */
function imgPathFor(product, bytes) {
  return IMG_DIR + "/" + safeName(product.id) + "-" + shortHash(bytes) + ".jpg";
}

/* ---------- GitHub ---------- */

function ghHeaders(cfg) {
  return {
    Authorization: "Bearer " + cfg.token,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

function ghBase(cfg) {
  return (
    "https://api.github.com/repos/" +
    encodeURIComponent(cfg.owner) +
    "/" +
    encodeURIComponent(cfg.repo)
  );
}

function ghContentsUrl(cfg, path) {
  const parts = String(path).split("/").map(encodeURIComponent);
  return ghBase(cfg) + "/contents/" + parts.join("/");
}

function ghBranch(cfg) {
  return cfg.branch || "main";
}

function ghErr(status) {
  if (status === 401) return new Error("التوكن غلط أو انتهت صلاحيته.");
  if (status === 403) return new Error("التوكن مش عنده صلاحية كتابة على الريبو.");
  if (status === 409) return new Error("الملف اتغيّر من مكان تاني. حاول تاني.");
  if (status === 422) return new Error("GitHub رفض الملف (422).");
  return new Error("GitHub رجّع خطأ (" + status + ").");
}

/* يتأكد إن الريبو موجود والتوكن شغال */
async function ghCheck(cfg) {
  const r = await fetch(ghBase(cfg), { headers: ghHeaders(cfg), cache: "no-store" });
  if (r.status === 401) throw new Error("التوكن غلط أو انتهت صلاحيته.");
  if (r.status === 404) throw new Error("مش لاقي الريبو. راجع اسم الحساب واسم الريبو.");
  if (!r.ok) throw new Error("GitHub رجّع خطأ (" + r.status + ").");
  return r.json();
}

/* يجيب sha الملف، أو null لو مش موجود */
async function ghFileSha(cfg, path) {
  const r = await fetch(ghContentsUrl(cfg, path) + "?ref=" + encodeURIComponent(ghBranch(cfg)), {
    headers: ghHeaders(cfg),
    cache: "no-store",
  });
  if (r.status === 404) return null;
  if (!r.ok) throw ghErr(r.status);
  const j = await r.json();
  return j.sha || null;
}

/* ينشئ أو يعدّل ملف في الريبو */
async function ghPutFile(cfg, path, b64, message) {
  const sha = await ghFileSha(cfg, path);
  const body = { message: message || "تحديث من لوحة التحكم", content: b64, branch: ghBranch(cfg) };
  if (sha) body.sha = sha;
  const r = await fetch(ghContentsUrl(cfg, path), {
    method: "PUT",
    headers: { ...ghHeaders(cfg), "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!r.ok) throw ghErr(r.status);
  return true;
}

/* لو الصورة لسه مدمجة جوه المنتج: بنرفعها ملف ونرجّع اسم الملف.
   لو الصورة أصلًا ملف، بنرجّعها زي ما هي. */
async function ghEnsureImage(cfg, product) {
  const img = product.image || "";
  if (!isDataImg(img)) return img;
  const bytes = dataUrlToBytes(img);
  const path = imgPathFor(product, bytes);
  const sha = await ghFileSha(cfg, path);
  if (!sha) await ghPutFile(cfg, path, bytesToB64(bytes), "صورة منتج: " + (product.name || product.id));
  return path;
}

/* ينشر ملف products.json — بيعدّل الملف لو موجود، وينشئه لو مش موجود */
async function ghPublish(cfg, payload, message) {
  const api = ghContentsUrl(cfg, PRODUCTS_PATH);
  const branch = ghBranch(cfg);

  let sha = null;
  const g = await fetch(api + "?ref=" + encodeURIComponent(branch), {
    headers: ghHeaders(cfg),
    cache: "no-store",
  });
  if (g.ok) {
    const j = await g.json();
    sha = j.sha;
  } else if (g.status !== 404) {
    throw ghErr(g.status);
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
    const g2 = await fetch(api + "?ref=" + encodeURIComponent(branch), {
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

  if (!p.ok) throw ghErr(p.status);
  const out = await p.json();
  return out.commit && out.commit.sha ? out.commit.sha : true;
}
