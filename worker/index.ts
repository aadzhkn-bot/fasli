import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

const ADMIN_SECRET = "112233";
const OWNER_SECRET = "998877";

function h(str: string) {
  return str.replace(/\[/g, "\x3c").replace(/\]/g, "\x3e");
}

const LOCAL_NUM = "0770" + "785" + "3914";
const INTL_NUM = "964" + "770" + "785" + "3914";
const WA_AD_MSG = encodeURIComponent("السلام عليكم مهندس علوش (شركة code 12)، تواصلت معك بخصوص تصميم وتطوير المواقع والتطبيقات");
const WA_AD_LINK = "whatsapp://send?phone=" + INTL_NUM + "&text=" + WA_AD_MSG;

const SW_REGISTER_SCRIPT = '[script]if("serviceWorker" in navigator){navigator.serviceWorker.register("/panel-sw.js");}[/script]';
const ADMIN_PWA_TAG = '[link rel="manifest" href="/admin-manifest.json"][meta name="theme-color" content="#2563eb"][meta name="apple-mobile-web-app-capable" content="yes"]' + SW_REGISTER_SCRIPT;
const OWNER_PWA_TAG = '[link rel="manifest" href="/owner-manifest.json"][meta name="theme-color" content="#0f172a"][meta name="apple-mobile-web-app-capable" content="yes"]' + SW_REGISTER_SCRIPT;
const CODE12_HEAD_ASSETS =
  '[link href="https://googleapis.com" rel="stylesheet"]' +
  '[style]' +
  '.c12-banner{position:fixed;top:0;left:0;right:0;z-index:999999;height:52px;background:linear-gradient(90deg,#070b19 0%,#17153b 35%,#2e1065 65%,#070b19 100%);color:#ffffff;font-family:"Cairo",system-ui,sans-serif;border-bottom:2px solid #fbbf24;box-shadow:0 4px 15px rgba(0,0,0,0.2);display:flex;align-items:center;overflow:hidden;direction:ltr;}' +
  '.c12-marquee{display:flex;width:max-content;direction:ltr;animation:c12-scroll 22s linear infinite;align-items:center;}' +
  '@keyframes c12-scroll{0%{transform:translateX(-50%);}100%{transform:translateX(0%);}}' +
  '.c12-item{display:inline-flex;align-items:center;gap:10px;padding:0 24px;white-space:nowrap;direction:rtl;}' +
  '.c12-badge{background:rgba(251,191,36,0.16);border:1.5px solid #fbbf24;color:#fbbf24;padding:2px 8px;border-radius:8px;font-family:monospace;font-size:13px;font-weight:900;}' +
  '.c12-text{font-size:14px;font-weight:800;color:#f8fafc;}' +
  '.c12-brand{font-size:15px;font-weight:900;color:#fde047;padding:0 3px;}' +
  '.c12-cta-wa{background:#059669;color:#fff !important;text-decoration:none;font-size:12px;font-weight:800;padding:4px 12px;border-radius:50px;}' +
  '.c12-cta-tel{background:#d97706;color:#fff !important;text-decoration:none;font-size:12px;font-weight:800;padding:4px 12px;border-radius:50px;direction:ltr;}' +
  'body{padding-top:56px !important;}' +
  '[/style]';

const CODE12_SINGLE_ITEM = '[div class="c12-item"][span class="c12-badge"]&lt;/&gt;[/span][span class="c12-text"]تصميم وتطوير [span class="c12-brand"]شركة code 12[/span] | [span class="c12-brand"]مهندس علوش[/span][/span][a href="' + WA_AD_LINK + '" class="c12-cta-wa"]💬 واتساب[/a][a href="tel:' + LOCAL_NUM + '" class="c12-cta-tel"]📞 ' + LOCAL_NUM + '[/a][/div]';
const CODE12_TOP_BAR = '[div class="c12-banner"][div class="c12-marquee"]' + CODE12_SINGLE_ITEM + CODE12_SINGLE_ITEM + CODE12_SINGLE_ITEM + CODE12_SINGLE_ITEM + '[/div][/div]';

function getCookie(request: Request, name: string): string | null {
  const cookieHeader = request.headers.get("Cookie");
  if (!cookieHeader) return null;
  for (const c of cookieHeader.split(";")) {
    const trimmed = c.trim();
    if (trimmed.startsWith(name + "=")) return decodeURIComponent(trimmed.substring(name.length + 1));
  }
  return null;
}
const worker = {
  async fetch(request: Request, env: Cloudflare.Env & { DB: D1Database }, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    const url = new URL(request.url);

    if (url.pathname === "/panel-sw.js") {
      return new Response("self.addEventListener('fetch', function(e) {});", { headers: { "Content-Type": "application/javascript; charset=utf-8" } });
    }

    if (url.pathname === "/archive-manifest.json") {
      const iconSvg = encodeURIComponent('<svg xmlns="http://w3.org" viewBox="0 0 512 512"><rect width="512" height="512" rx="115" fill="#1e3a8a"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="240" fill="#ffffff">🗂️</text></svg>');
      return new Response(JSON.stringify({ id: "/smart-archive-code12", name: "نظام الأرشفة الإلكترونية", short_name: "الأرشفة", start_url: "/archive", scope: "/archive", display: "standalone", background_color: "#f4f6f9", theme_color: "#1e3a8a", icons: [{ src: "data:image/svg+xml," + iconSvg, sizes: "512x512", type: "image/svg+xml", purpose: "any" }] }), { headers: { "Content-Type": "application/manifest+json; charset=utf-8" } });
    }

    if (url.pathname === "/admin-manifest.json") {
      const iconSvg = encodeURIComponent('<svg xmlns="http://w3.org" viewBox="0 0 512 512"><rect width="512" height="512" rx="110" fill="#1e40af"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="240" fill="#ffffff">⚙️</text></svg>');
      return new Response(JSON.stringify({ id: "/admin-app-code12", name: "إدارة فصلي والأرشفة", short_name: "الإدارة", start_url: "/admin", scope: "/admin", display: "standalone", background_color: "#f1f5f9", theme_color: "#2563eb", icons: [{ src: "data:image/svg+xml," + iconSvg, sizes: "512x512", type: "image/svg+xml", purpose: "any" }] }), { headers: { "Content-Type": "application/manifest+json; charset=utf-8" } });
    }

    if (url.pathname === "/owner-manifest.json") {
      const iconSvg = encodeURIComponent('<svg xmlns="http://w3.org" viewBox="0 0 512 512"><rect width="512" height="512" rx="110" fill="#0f172a"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="240" fill="#fbbf24">👑</text></svg>');
      return new Response(JSON.stringify({ id: "/owner-app-code12", name: "المالك الأعلى", short_name: "المالك", start_url: "/owner", scope: "/owner", display: "standalone", background_color: "#0f172a", theme_color: "#0f172a", icons: [{ src: "data:image/svg+xml," + iconSvg, sizes: "512x512", type: "image/svg+xml", purpose: "any" }] }), { headers: { "Content-Type": "application/manifest+json; charset=utf-8" } });
    }
    if (url.pathname === "/archive-style.css") {
      const css = `
        :root { color-scheme: light only !important; }
        * { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }
        body { font-family: "Cairo", system-ui, -apple-system, sans-serif; background-color: #f4f6f9 !important; color: #1e293b !important; line-height: 1.5; padding-bottom: 2rem; }
        nav.main-arch-nav { background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); color: #ffffff; padding: 1.1rem 1.25rem; box-shadow: 0 4px 15px rgba(15, 23, 42, 0.15); position: sticky; top: 52px; z-index: 100; }
        nav.main-arch-nav > div { max-width: 1050px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; }
        nav.main-arch-nav > div > div { display: flex; align-items: center; gap: 10px; }
        nav.main-arch-nav svg { width: 28px; height: 28px; color: #60a5fa; flex-shrink: 0; }
        nav.main-arch-nav h1 { font-size: 1.15rem; font-weight: 800; color: #ffffff; }
        nav.main-arch-nav span, nav.main-arch-nav a { background-color: rgba(96, 165, 250, 0.25); border: 1px solid rgba(96, 165, 250, 0.4); color: #bfdbfe; padding: 5px 12px; border-radius: 20px; font-size: 0.75rem; font-weight: 700; text-decoration: none; }
        main { max-width: 1050px; margin: 1.25rem auto; padding: 0 1rem; display: grid; grid-template-columns: 1fr; gap: 1.25rem; }
        @media (min-width: 900px) { main { grid-template-columns: 380px 1fr; align-items: start; } }
        main > section:first-child, section.lg\\:col-span-2 > div { background-color: #ffffff !important; padding: 1.35rem; border-radius: 18px; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04); border: 1px solid #e2e8f0; }
        h2 { font-size: 1.1rem; color: #0f172a; font-weight: 800; margin-bottom: 1.1rem; padding-bottom: 0.65rem; border-bottom: 2px solid #f1f5f9; display: flex; align-items: center; justify-content: space-between; }
        form > div { margin-bottom: 1rem; }
        .grid-cols-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem; }
        label { display: block; font-size: 0.82rem; font-weight: 700; color: #475569; margin-bottom: 0.4rem; }
        input[type="text"], input[type="date"], select { width: 100%; height: 46px; padding: 0 0.85rem; border: 1.5px solid #cbd5e1; border-radius: 12px; font-family: inherit; font-size: 0.92rem; color: #0f172a; background-color: #f8fafc; }
        input:focus, select:focus { outline: none; border-color: #2563eb; background-color: #ffffff; box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.15); }
        input[type="file"] { width: 100%; padding: 0.75rem; background-color: #eff6ff; border: 1.5px dashed #3b82f6; border-radius: 12px; font-size: 0.85rem; color: #1e40af; cursor: pointer; }
        input[type="file"]::file-selector-button { background-color: #2563eb; color: white; border: none; padding: 0.45rem 0.9rem; border-radius: 8px; font-weight: 700; font-size: 0.8rem; margin-left: 10px; cursor: pointer; }
        form p { font-size: 0.74rem; color: #64748b; margin-top: 0.35rem; }
        button[type="submit"], #searchBtn { width: 100%; height: 48px; background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%); color: #ffffff; font-family: inherit; font-size: 1rem; font-weight: 800; border: none; border-radius: 12px; cursor: pointer; box-shadow: 0 6px 15px rgba(37, 99, 235, 0.25); }
      `;
      return new Response(css, { headers: { "Content-Type": "text/css; charset=utf-8" } });
    }
    let binding = ctx.props?.CONNECTORS;
    if (import.meta.env.DEV && !binding && env.CONNECTORS) {
      const preview = env.CONNECTORS;
      const expiresAt = Date.now() + 60_000;
      binding = {
        async getContext() {
          if (Date.now() >= expiresAt) return { status: "request_context_expired" };
          return preview.getContext?.() ?? { status: "binding_unavailable" };
        },
        async invoke(connectorId, actionName, args) {
          if (Date.now() >= expiresAt) {
            return { status: "request_context_expired", message: "This request has expired. Please try again." };
          }
          return preview.invoke(connectorId, actionName, args);
        },
      };
    }

    const response = await runWithConnectorBinding(binding, () => handler.fetch(request, env, ctx));

    const contentType = response.headers.get("content-type") || "";
    if (contentType.includes("text/html")) {
      let html = await response.text();
      const headAssets = h(CODE12_HEAD_ASSETS);
      const topBar = h(CODE12_TOP_BAR).replace(/"/g, '\\"');
      const adminMalazemScript = url.pathname.startsWith("/admin") ? `<script>
        (function(){
          const ML_API = ["https:", "", "malazem-store-f4m.pages.dev", "api"].join("/");
          const ML_PASS = "${ADMIN_SECRET}";
          let mlList = [];

          async function loadMlCodes() {
            try {
              const r = await fetch(ML_API + "?action=list_licenses&pass=" + ML_PASS);
              const d = await r.json();
              mlList = d.licenses || [];
              renderMlSection();
            } catch(e) {}
          }

          function getExpiryDate() {
            const sel = document.querySelector("select");
            const txt = sel ? sel.options[sel.selectedIndex].text : "";
            let days = 30;
            if (txt.includes("يوم") && !txt.includes("30")) days = parseInt(txt) || 30;
            else if (txt.includes("سنة") || txt.includes("سنوي")) days = 365;
            else if (txt.includes("3") || txt.includes("فصل")) days = 90;
            const dt = new Date();
            dt.setDate(dt.getDate() + days);
            return dt.toISOString().split("T")[0];
          }
          window.genMlCode = async function() {
            const code = "ML-" + Math.floor(100000 + Math.random() * 900000);
            const exp = getExpiryDate();
            await fetch(ML_API + "?action=generate_code", {
              method: "POST",
              body: JSON.stringify({ pass: ML_PASS, code: code, expires_at: exp })
            });
            loadMlCodes();
          };

          window.mlAction = async function(act, id, val) {
            if (act === "delete" && !confirm("حذف كود الملازم؟")) return;
            const payload = { pass: ML_PASS, id: id };
            if (act === "toggle") payload.is_active = val;
            if (act === "renew") payload.expires_at = getExpiryDate();
            await fetch(ML_API + "?action=" + act + "_code", {
              method: "POST",
              body: JSON.stringify(payload)
            });
            loadMlCodes();
          };
          function renderMlSection() {
            const box = document.getElementById("c12-ml-cards");
            if (!box) return;
            const cnt = document.getElementById("c12-ml-cnt");
            if (cnt) cnt.innerText = mlList.length;
            box.innerHTML = mlList.map(l => \`
              <div style="background:#fff;border:1.5px solid #cbd5e1;border-radius:16px;padding:12px;margin-top:10px;box-shadow:0 2px 8px rgba(0,0,0,0.04);">
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <strong style="font-size:14px;color:#0f172a;">\${l.teacher_name ? "👤 " + l.teacher_name : "⏳ بانتظار التفعيل..."}</strong>
                  <span style="background:#059669;color:#fff;padding:2px 10px;border-radius:12px;font-size:11px;font-weight:800;">📚 ملازم</span>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin:8px 0;">
                  <button onclick="navigator.clipboard.writeText('\${l.code}');alert('تم نسخ: \${l.code}')" style="background:#f8fafc;border:1px solid #cbd5e1;padding:4px 10px;border-radius:8px;font-size:12px;font-weight:800;cursor:pointer;">📋 نسخ</button>
                  <strong style="font-family:monospace;font-size:16px;color:#059669;direction:ltr;">\${l.code}</strong>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;">
                  <div style="display:flex;gap:6px;">
                    <button onclick="mlAction('delete',\${l.id})" style="background:#ef4444;color:#fff;border:none;border-radius:8px;padding:5px 9px;cursor:pointer;">🗑️</button>
                    <button onclick="mlAction('toggle',\${l.id},\${l.is_active==1?0:1})" style="background:\${l.is_active==1?'#d97706':'#16a34a'};color:#fff;border:none;border-radius:8px;padding:5px 9px;cursor:pointer;">\${l.is_active==1?'⛔':'▶️'}</button>
                    <button onclick="mlAction('renew',\${l.id})" style="background:#2563eb;color:#fff;border:none;border-radius:8px;padding:5px 9px;cursor:pointer;">🔄</button>
                  </div>
                  <span style="font-size:12px;font-weight:800;color:\${l.is_active==1?'#16a34a':'#dc2626'};">\${l.is_active==1?'مفعّل 🟢':'موقوف 🔴'} | 📅 \${l.expires_at || 'مفتوح'}</span>
                </div>
              </div>
            \`).join("");
          }
          setInterval(() => {
            const arBtn = Array.from(document.querySelectorAll("button")).find(b => b.textContent.includes("-AR"));
            if (arBtn && !document.getElementById("c12-ml-gen-btn")) {
              const btn = document.createElement("button");
              btn.id = "c12-ml-gen-btn";
              btn.type = "button";
              btn.innerHTML = "📚 كود ملازم (ML-)";
              btn.style.cssText = "width:100%;margin-top:8px;padding:12px;border-radius:14px;border:none;background:linear-gradient(135deg,#059669,#047857);color:#fff;font-weight:900;font-size:15px;cursor:pointer;box-shadow:0 4px 12px rgba(5,150,105,0.25);";
              btn.onclick = window.genMlCode;
              arBtn.parentElement.parentElement.insertAdjacentElement("afterend", btn);

              const wrap = document.createElement("div");
              wrap.id = "c12-ml-wrap";
              wrap.style.cssText = "margin-top:16px;padding-top:12px;border-top:2px dashed #cbd5e1;";
              wrap.innerHTML = '<div style="font-weight:900;font-size:14px;color:#059669;margin-bottom:6px;">📚 اشتراكات متجر الملازم (<span id="c12-ml-cnt">0</span>)</div><div id="c12-ml-cards"></div>';
              const mainCard = btn.closest("div[class]") || btn.parentElement;
              mainCard.appendChild(wrap);
              loadMlCodes();
            }
          }, 800);
        })();
      </script>` : "";
      const injectScript = `<script>
        (function(){
          function addC12(){
            if(!document.querySelector('.c12-banner')){
              var div = document.createElement('div');
              div.innerHTML = "${topBar}";
              document.documentElement.appendChild(div.firstChild);
            }
          }
          addC12();
          setInterval(addC12, 1000);
        })();
      </script>` + adminMalazemScript;

      if (html.includes("</head>")) {
        html = html.replace("</head>", headAssets + injectScript + "</head>");
      }

      const newHeaders = new Headers(response.headers);
      newHeaders.delete("content-length");
      return new Response(html, {
        status: response.status,
        statusText: response.statusText,
        headers: newHeaders,
      });
    }

    return response;
  },
};

export default worker;
