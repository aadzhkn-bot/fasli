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
        section.lg\\:col-span-2 { display: flex; flex-direction: column; gap: 1.25rem; }
        section.lg\\:col-span-2 > div:first-child { display: flex; flex-direction: column; gap: 0.75rem; padding: 1rem; }
        @media (min-width: 600px) { section.lg\\:col-span-2 > div:first-child { flex-direction: row; } section.lg\\:col-span-2 > div:first-child select { width: 180px; flex-shrink: 0; } #searchBtn { width: auto; padding: 0 24px; } }
        #docCount { background-color: #dbeafe; color: #1e40af; padding: 4px 12px; border-radius: 20px; font-size: 0.8rem; font-weight: 800; }
        #documentsList > div { border: 1px solid #e2e8f0; border-radius: 14px; padding: 1.1rem; margin-bottom: 0.85rem; background-color: #f8fafc; display: flex; flex-direction: column; gap: 0.9rem; }
      `;
      return new Response(css, { headers: { "Content-Type": "text/css; charset=utf-8", "Cache-Control": "no-store" } });
    }

    if (url.pathname === "/firebase-config.js") {
      const fb = `
        const host = "https://gstatic.com";
        const path = "/firebasejs/10.12.2/";
        const { initializeApp } = await import("https://" + host + path + "firebase-app.js");
        const { getFirestore } = await import("https://" + host + path + "firebase-firestore.js");
        const firebaseConfig = {
          apiKey: "AIzaSyCyHqnFBhBdrELPYpZCaWcuM2UowOOVaqQ",
          authDomain: "https://firebaseapp.com",
          projectId: "kazmkazm-3c585",
          storageBucket: "kazmkazm-3c585.firebasestorage.app",
          messagingSenderId: "831692315388",
          appId: "1:831692315388:web:3948a9c0b3293639611579"
        };
        const app = initializeApp(firebaseConfig);
        export const db = getFirestore(app);
      `;
      return new Response(fb, { headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-store" } });
    }
    if (url.pathname === "/owner") {
      let alertMsg = "";
      if (request.method === "POST") {
        const formData = await request.formData();
        const password = formData.get("password");
        const action = formData.get("action");
        if (password !== OWNER_SECRET) {
          alertMsg = h('[div style="background:#fee2e2;color:#dc2626;padding:14px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]❌ الرمز السري للمالك غير صحيح[/div]');
        } else if (action === "admin_on" || action === "admin_off") {
          const val = action === "admin_on" ? "on" : "off";
          await env.DB.prepare("INSERT INTO site_settings (key, value) VALUES ('admin_panel_status', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(val).run();
          alertMsg = val === "off"
            ? h('[div style="background:#fef3c7;color:#d97706;padding:14px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]🔒 تم إطفاء واجهة الإدارة (/admin)[/div]')
            : h('[div style="background:#dcfce7;color:#16a34a;padding:14px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]⚡ تم تشغيل واجهة الإدارة (/admin)[/div]');
        } else if (action === "site_on" || action === "site_off") {
          const val = action === "site_on" ? "on" : "off";
          await env.DB.prepare("INSERT INTO site_settings (key, value) VALUES ('status', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(val).run();
          alertMsg = val === "off"
            ? h('[div style="background:#fef3c7;color:#d97706;padding:14px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]⛔ تم إيقاف التطبيقات بالكامل[/div]')
            : h('[div style="background:#dcfce7;color:#16a34a;padding:14px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]✅ تم تشغيل التطبيقات بالكامل[/div]');
        }
      }

      let adminPanelStatus = "مفتوحة 🟢";
      let siteStatus = "تعمل 🟢";
      try {
        const aRow = await env.DB.prepare("SELECT value FROM site_settings WHERE key = 'admin_panel_status'").first<{ value: string }>();
        if (aRow?.value === "off") adminPanelStatus = "مقفلة 🔴";
        const sRow = await env.DB.prepare("SELECT value FROM site_settings WHERE key = 'status'").first<{ value: string }>();
        if (sRow?.value === "off") siteStatus = "متوقفة 🔴";
      } catch (e) {}

      const ownerPage = h(
        '[!DOCTYPE html][html lang="ar" dir="rtl"][head][meta charset="UTF-8"][meta name="viewport" content="width=device-width,initial-scale=1"][title]لوحة المالك[/title]' + OWNER_PWA_TAG +
        '[style]*{box-sizing:border-box;}body{font-family:"Cairo",system-ui,sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;background:#0f172a;color:#f8fafc;padding:16px;}.card{background:#1e293b;padding:24px 18px;border-radius:24px;max-width:440px;width:100%;text-align:center;border:1px solid #334155;}.stats{display:flex;justify-content:center;gap:8px;margin-bottom:16px;}.badge{padding:6px 12px;border-radius:50px;font-size:13px;background:#0f172a;border:1px solid #334155;}input{width:100%;padding:14px;border:2px solid #475569;background:#0f172a;color:white;border-radius:12px;font-size:16px;text-align:center;margin-bottom:14px;}.btns{display:flex;gap:8px;margin-bottom:12px;}button{flex:1;padding:14px;border:none;border-radius:12px;font-size:15px;font-weight:bold;color:white;cursor:pointer;}.btn-on{background:#16a34a;}.btn-off{background:#dc2626;}[/style]' +
        CODE12_HEAD_ASSETS + '[/head][body]' + CODE12_TOP_BAR + '[div class="card"][h2]👑 لوحة المالك العليا[/h2][div class="stats"][span class="badge"]الإدارة: ' + adminPanelStatus + '[/span][span class="badge"]التطبيقات: ' + siteStatus + '[/span][/div]' + alertMsg +
        '[form method="POST"][input type="password" name="password" placeholder="الرمز السري للمالك" required][div class="btns"][button type="submit" name="action" value="admin_on" class="btn-on"]⚡ تشغيل الإدارة[/button][button type="submit" name="action" value="admin_off" class="btn-off"]🔒 إطفاء الإدارة[/button][/div][div class="btns"][button type="submit" name="action" value="site_on" class="btn-on"]✅ تشغيل التطبيقات[/button][button type="submit" name="action" value="site_off" class="btn-off"]⛔ إيقاف التطبيقات[/button][/div][/form][a href="/admin" style="color:#38bdf8;font-size:14px;"]الانتقال للإدارة ←[/a][/div][/body][/html]'
      );
      return new Response(ownerPage, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }
    if (url.pathname === "/admin") {
      try {
        const adminLockRow = await env.DB.prepare("SELECT value FROM site_settings WHERE key = 'admin_panel_status'").first<{ value: string }>();
        if (adminLockRow?.value === "off") {
          return new Response(h('[!DOCTYPE html][html lang="ar" dir="rtl"][head][meta charset="UTF-8"][title]مقفلة[/title]' + ADMIN_PWA_TAG + CODE12_HEAD_ASSETS + '[/head][body style="background:#0f172a;color:white;display:flex;justify-content:center;align-items:center;height:100vh;text-align:center;"]' + CODE12_TOP_BAR + '[div][h2]🔒 تم إطفاء لوحة الإدارة من قبل المالك[/h2][/div][/body][/html]'), { status: 403, headers: { "Content-Type": "text/html; charset=utf-8" } });
        }
      } catch (e) {}

      let alertMsg = "";
      if (request.method === "POST") {
        const formData = await request.formData();
        const password = formData.get("password");
        const action = formData.get("action");
        const targetCode = formData.get("target_code")?.toString();

        if (password !== ADMIN_SECRET) {
          alertMsg = h('[div style="background:#fee2e2;color:#dc2626;padding:12px;border-radius:12px;margin-bottom:14px;font-weight:bold;"]❌ كلمة سر الإدارة غير صحيحة[/div]');
        } else if (action === "on" || action === "off") {
          await env.DB.prepare("INSERT INTO site_settings (key, value) VALUES ('status', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(action).run();
          alertMsg = action === "off"
            ? h('[div style="background:#fef3c7;color:#d97706;padding:12px;border-radius:12px;margin-bottom:14px;font-weight:bold;"]⛔ تم إيقاف التطبيقات بالكامل[/div]')
            : h('[div style="background:#dcfce7;color:#16a34a;padding:12px;border-radius:12px;margin-bottom:14px;font-weight:bold;"]✅ تم تفعيل التطبيقات بنجاح[/div]');
        } else if (action === "generate_code" || action === "generate_fasli") {
          const planType = formData.get("plan_type")?.toString() || "monthly";
          const prefix = action === "generate_fasli" ? "F-" : "AR-";
          const appName = action === "generate_fasli" ? "فصلي" : "الأرشفة";
          const newCode = prefix + Math.floor(100000 + Math.random() * 900000);
          let expiresAt = "";
          let planLabel = "مفتوح (دائم)";
          if (planType === "monthly") {
            expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
            planLabel = "شهري (" + expiresAt + ")";
          } else if (planType === "yearly") {
            expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
            planLabel = "سنوي (" + expiresAt + ")";
          }
          await env.DB.prepare("INSERT INTO access_codes (code, status, device_token, created_at, teacher_name, expires_at) VALUES (?, 'unused', '', datetime('now'), '', ?)").bind(newCode, expiresAt).run();
          alertMsg = h('[div style="background:#dbeafe;color:#1e40af;padding:14px;border-radius:14px;margin-bottom:14px;border:1px solid #93c5fd;"][div style="font-size:13px;margin-bottom:6px;"]🎟️ كود ' + appName + ' الجديد (' + planLabel + '):[/div][div style="display:flex;align-items:center;justify-content:center;gap:8px;background:white;padding:8px;border-radius:10px;"][span style="font-size:22px;font-weight:900;letter-spacing:2px;"]' + newCode + '[/span][button type="button" onclick="copyCodeText(\'' + newCode + '\', this)" style="flex:none;background:#2563eb;color:white;padding:6px 12px;border-radius:8px;font-size:13px;"]📋 نسخ[/button][/div][/div]');
        } else if (action === "revoke_all") {
          await env.DB.prepare("DELETE FROM access_codes").run();
          alertMsg = h('[div style="background:#fee2e2;color:#dc2626;padding:12px;border-radius:12px;margin-bottom:14px;font-weight:bold;"]🗑️ تم إلغاء جميع الأكواد[/div]');
        } else if (action === "reset_device" && targetCode) {
          await env.DB.prepare("UPDATE access_codes SET status = 'unused', device_token = '' WHERE code = ?").bind(targetCode).run();
          alertMsg = h('[div style="background:#e0f2fe;color:#0369a1;padding:12px;border-radius:12px;margin-bottom:14px;font-weight:bold;"]🔄 تم تصفير الجهاز للكود (' + targetCode + ')[/div]');
        } else if (action === "pause_single" && targetCode) {
          await env.DB.prepare("UPDATE access_codes SET status = 'paused' WHERE code = ?").bind(targetCode).run();
          alertMsg = h('[div style="background:#fef3c7;color:#d97706;padding:12px;border-radius:12px;margin-bottom:14px;font-weight:bold;"]⏸️ تم إيقاف الكود (' + targetCode + ')[/div]');
        } else if (action === "resume_single" && targetCode) {
          const row = await env.DB.prepare("SELECT device_token FROM access_codes WHERE code = ?").bind(targetCode).first<{ device_token: string }>();
          await env.DB.prepare("UPDATE access_codes SET status = ? WHERE code = ?").bind(row?.device_token ? "used" : "unused", targetCode).run();
          alertMsg = h('[div style="background:#dcfce7;color:#16a34a;padding:12px;border-radius:12px;margin-bottom:14px;font-weight:bold;"]▶️ تم تشغيل الكود (' + targetCode + ')[/div]');
        } else if (action === "delete_single" && targetCode) {
          await env.DB.prepare("DELETE FROM access_codes WHERE code = ?").bind(targetCode).run();
          alertMsg = h('[div style="background:#fee2e2;color:#dc2626;padding:12px;border-radius:12px;margin-bottom:14px;font-weight:bold;"]🗑️ تم حذف الكود (' + targetCode + ')[/div]');
        }
      }
      let currentStatus = "مفعّلة 🟢";
      let statusColor = "#16a34a";
      let unusedCount = 0;
      let activeUsersCount = 0;
      let fasliCount = 0;
      let archiveCount = 0;
      let codesListHtml = "";

      try {
        const row = await env.DB.prepare("SELECT value FROM site_settings WHERE key = 'status'").first<{ value: string }>();
        if (row?.value === "off") { currentStatus = "متوقفة 🔴"; statusColor = "#dc2626"; }
        const uRes = await env.DB.prepare("SELECT COUNT(*) as c FROM access_codes WHERE status = 'unused'").first<{ c: number }>();
        const aRes = await env.DB.prepare("SELECT COUNT(*) as c FROM access_codes WHERE status = 'used'").first<{ c: number }>();
        unusedCount = uRes?.c || 0;
        activeUsersCount = aRes?.c || 0;

        const todayStr = new Date().toISOString().split("T")[0];
        const allCodes = await env.DB.prepare("SELECT code, status, teacher_name, expires_at FROM access_codes ORDER BY created_at DESC").all<{ code: string; status: string; teacher_name: string; expires_at: string }>();
        if (allCodes.results && allCodes.results.length > 0) {
          codesListHtml = allCodes.results.map(item => {
            const isFasli = item.code.startsWith("F-");
            if (isFasli) fasliCount++; else archiveCount++;
            const isExpired = item.expires_at && item.expires_at < todayStr;
            const isPaused = item.status === "paused";
            const appTag = isFasli ? "🎓 فصلي" : "🗂️ أرشفة";
            const appTypeAttr = isFasli ? "fasli" : "archive";
            const rowStyle = isFasli ? "background:#f5f3ff;border:1.5px solid #c4b5fd;border-right:5px solid #7c3aed;" : "background:#eff6ff;border:1.5px solid #bfdbfe;border-right:5px solid #2563eb;";
            const tagStyle = isFasli ? "background:#7c3aed;color:#ffffff;" : "background:#2563eb;color:#ffffff;";
            const codeColor = isFasli ? "#6d28d9" : "#1d4ed8";
            const tName = item.teacher_name ? ("👤 " + item.teacher_name) : "⏳ بانتظار التفعيل...";
            const expText = item.expires_at ? ("📅 " + item.expires_at) : "♾️ مفتوح";
            let stateLabel = item.status === "used" ? "🟢 مفعل" : (isPaused ? "🔴 متوقف" : "🔵 جاهز");
            if (isExpired) stateLabel = "⚠️ منتهي";
            const toggleAction = isPaused ? "resume_single" : "pause_single";
            const toggleText = isPaused ? "▶️" : "⛔";
            const toggleBg = isPaused ? "#16a34a" : "#d97706";

            return '[div class="code-row" data-app="' + appTypeAttr + '" style="' + rowStyle + '"][div style="text-align:right;"][div style="font-weight:bold;font-size:14px;margin-bottom:3px;"]' + tName + ' [span style="font-size:11px;padding:2px 8px;border-radius:6px;font-weight:bold;' + tagStyle + '"]' + appTag + '[/span][/div][div style="display:flex;align-items:center;gap:6px;margin:4px 0;"][strong style="font-size:16px;letter-spacing:1px;color:' + codeColor + ';"]' + item.code + '[/strong][button type="button" onclick="copyCodeText(\'' + item.code + '\',this)" style="background:white;color:' + codeColor + ';border:1px solid currentColor;padding:2px 8px;font-size:12px;border-radius:6px;flex:none;"]📋 نسخ[/button][/div][small style="font-size:11px;color:#475569;font-weight:600;"]' + stateLabel + ' | ' + expText + '[/small][/div][div style="display:flex;gap:4px;"][button type="submit" name="action" value="reset_device" data-code="' + item.code + '" onclick="document.getElementById(\'targetCodeInput\').value=this.dataset.code;return confirm(\'تصفير الجهاز؟\')" style="background:#0284c7;padding:8px;font-size:13px;border-radius:8px;"]🔄[/button][button type="submit" name="action" value="' + toggleAction + '" data-code="' + item.code + '" onclick="document.getElementById(\'targetCodeInput\').value=this.dataset.code" style="background:' + toggleBg + ';padding:8px;font-size:13px;border-radius:8px;"]' + toggleText + '[/button][button type="submit" name="action" value="delete_single" data-code="' + item.code + '" onclick="document.getElementById(\'targetCodeInput\').value=this.dataset.code;return confirm(\'حذف الكود؟\')" style="background:#ef4444;padding:8px;font-size:13px;border-radius:8px;"]🗑️[/button][/div][/div]';
          }).join("");
        } else {
          codesListHtml = '[p style="color:#94a3b8;font-size:14px;"]لا توجد أكواد حالياً[/p]';
        }
      } catch (e) {}

      const adminPage = h(
        '[!DOCTYPE html][html lang="ar" dir="rtl"][head][meta charset="UTF-8"][meta name="viewport" content="width=device-width,initial-scale=1"][title]إدارة فصلي والأرشفة[/title]' + ADMIN_PWA_TAG +
        '[style]*{box-sizing:border-box;}body{font-family:"Cairo",system-ui,sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;background:#f1f5f9;color:#1e293b;padding:16px;}.card{background:white;padding:24px 18px;border-radius:24px;box-shadow:0 12px 30px rgba(0,0,0,0.08);max-width:460px;width:100%;text-align:center;}.stats{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-bottom:16px;}.badge{padding:5px 10px;border-radius:50px;font-size:12px;font-weight:bold;background:#f8fafc;border:1px solid #e2e8f0;}input[type="password"],select{width:100%;padding:13px;border:2px solid #cbd5e1;border-radius:12px;font-size:15px;text-align:center;margin-bottom:10px;background:white;}.btns{display:flex;gap:8px;margin-bottom:10px;}button{flex:1;padding:14px 8px;border:none;border-radius:12px;font-size:15px;font-weight:bold;color:white;cursor:pointer;}.btn-on{background:#16a34a;}.btn-off{background:#dc2626;}.btn-del{background:#64748b;width:100%;font-size:14px;padding:11px;}.codes-box{margin-top:18px;border-top:1px solid #e2e8f0;padding-top:14px;}.code-row{display:flex;justify-content:space-between;align-items:center;padding:12px;border-radius:14px;margin-bottom:10px;}.filter-tabs{display:flex;gap:6px;margin-bottom:12px;}.tab-btn{padding:8px;font-size:13px;border-radius:10px;background:#e2e8f0;color:#334155;border:none;cursor:pointer;font-weight:bold;}.tab-btn.active{background:#0f172a;color:#ffffff;}[/style]' +
        '[script]function copyCodeText(txt,btn){navigator.clipboard.writeText(txt).then(function(){var old=btn.innerText;btn.innerText="✅ تم";setTimeout(function(){btn.innerText=old;},1500);});}function filterApps(type,btn){document.querySelectorAll(".tab-btn").forEach(function(b){b.classList.remove("active");});btn.classList.add("active");document.querySelectorAll(".code-row").forEach(function(row){if(type==="all"||row.dataset.app===type){row.style.display="flex";}else{row.style.display="none";}});}[/script]' +
        CODE12_HEAD_ASSETS + '[/head][body]' + CODE12_TOP_BAR + '[div class="card"][h2 style="margin:0 0 12px;"]لوحة إدارة فصلي والأرشفة[/h2][div class="stats"][span class="badge" style="color:' + statusColor + '"]' + currentStatus + '[/span][span class="badge" style="color:#7c3aed;background:#f5f3ff;border-color:#ddd6fe;"]🎓 فصلي: ' + fasliCount + '[/span][span class="badge" style="color:#2563eb;background:#eff6ff;border-color:#bfdbfe;"]🗂️ أرشفة: ' + archiveCount + '[/span][span class="badge"]جاهزة: ' + unusedCount + ' | مفعلة: ' + activeUsersCount + '[/span][/div]' + alertMsg +
        '[form method="POST"][input type="hidden" name="target_code" id="targetCodeInput"][input type="password" name="password" placeholder="كلمة سر الإدارة" required][select name="plan_type"][option value="monthly"]📅 شهري (30 يوم)[/option][option value="yearly"]📆 سنوي (365 يوم)[/option][option value="unlimited"]♾️ مفتوح (دائم)[/option][/select][div class="btns"][button type="submit" name="action" value="generate_fasli" style="background:#7c3aed;"]🎓 كود فصلي (F-)[/button][button type="submit" name="action" value="generate_code" style="background:#2563eb;"]🗂️ كود أرشفة (AR-)[/button][/div][div class="btns"][button type="submit" name="action" value="on" class="btn-on"]✅ تشغيل[/button][button type="submit" name="action" value="off" class="btn-off"]⛔ إيقاف[/button][/div][button type="submit" name="action" value="revoke_all" class="btn-del" onclick="return confirm(\'إلغاء جميع الأكواد؟\')"]🗑️ إلغاء الكل[/button][div class="codes-box"][div class="filter-tabs"][button type="button" class="tab-btn active" onclick="filterApps(\'all\',this)"]الكل (' + (fasliCount + archiveCount) + ')[/button][button type="button" class="tab-btn" onclick="filterApps(\'fasli\',this)" style="color:#6d28d9;"]🎓 فصلي (' + fasliCount + ')[/button][button type="button" class="tab-btn" onclick="filterApps(\'archive\',this)" style="color:#1d4ed8;"]🗂️ الأرشفة (' + archiveCount + ')[/button][/div]' + codesListHtml + '[/div][/form][/div][/body][/html]'
      );
      return new Response(adminPage, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }
    try {
      const row = await env.DB.prepare("SELECT value FROM site_settings WHERE key = 'status'").first<{ value: string }>();
      if (row?.value === "off") {
        return new Response(h('[!DOCTYPE html][html lang="ar" dir="rtl"][head][meta charset="UTF-8"][title]متوقف[/title]' + CODE12_HEAD_ASSETS + '[/head][body style="font-family:Cairo,sans-serif;display:flex;justify-content:center;align-items:center;height:100vh;background:#0f172a;color:white;text-align:center;"]' + CODE12_TOP_BAR + '[div][div style="font-size:60px;"]⛔[/div][h1 style="color:#f87171;"]تم إيقاف المنصة[/h1][p]عذراً، النظام متوقف حالياً من قبل الإدارة.[/p][/div][/body][/html]'), { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });
      }
    } catch (e) {}

    if (url.pathname === "/activate-device" && request.method === "POST") {
      const formData = await request.formData();
      const teacherName = formData.get("teacher_name")?.toString().trim() || "";
      const accessCode = formData.get("access_code")?.toString().trim().toUpperCase() || "";
      const todayStr = new Date().toISOString().split("T")[0];

      const codeRow = await env.DB.prepare("SELECT * FROM access_codes WHERE code = ?").bind(accessCode).first<{ status: string; expires_at: string }>();
      if (!codeRow || codeRow.status !== "unused" || (codeRow.expires_at && codeRow.expires_at < todayStr)) {
        return Response.redirect(url.origin + "/?err=invalid", 302);
      }

      const newToken = crypto.randomUUID();
      await env.DB.prepare("UPDATE access_codes SET status = 'used', device_token = ?, teacher_name = ? WHERE code = ?").bind(newToken, teacherName, accessCode).run();
      const targetRedirect = accessCode.startsWith("AR-") ? "/archive" : "/";

      return new Response(null, {
        status: 302,
        headers: {
          "Location": targetRedirect,
          "Set-Cookie": `device_token=${encodeURIComponent(newToken)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000`
        }
      });
    }

    const token = getCookie(request, "device_token");
    let isAuthorized = false;
    if (token) {
      const todayStr = new Date().toISOString().split("T")[0];
      const userRow = await env.DB.prepare("SELECT status, expires_at FROM access_codes WHERE device_token = ?").bind(token).first<{ status: string; expires_at: string }>();
      if (userRow && userRow.status === "used" && (!userRow.expires_at || userRow.expires_at >= todayStr)) {
        isAuthorized = true;
      }
    }

    if (!isAuthorized) {
      const loginError = url.searchParams.get("err") ? h('[div style="background:#fee2e2;color:#dc2626;padding:10px;border-radius:10px;margin-bottom:12px;font-weight:bold;"]❌ الكود غير صحيح أو مستخدم أو منتهي الصلاحية[/div]') : "";
      const waUrl = "whatsapp://send?phone=" + INTL_NUM + "&text=" + encodeURIComponent("السلام عليكم، أرجو تزويدي بكود تفعيل من الإدارة");
      const lockPage = h(
        '[!DOCTYPE html][html lang="ar" dir="rtl"][head][meta charset="UTF-8"][meta name="viewport" content="width=device-width,initial-scale=1"][title]الدخول بإذن الإدارة[/title]' +
        '[style]*{box-sizing:border-box;}body{font-family:"Cairo",system-ui,sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;background:radial-gradient(circle at top,#1e3a8a,#090d16);color:#f8fafc;padding:20px;}.box{background:rgba(30,41,59,0.85);backdrop-filter:blur(16px);padding:32px 22px;border-radius:24px;box-shadow:0 20px 40px rgba(0,0,0,0.4);max-width:400px;width:100%;border:1px solid rgba(255,255,255,0.12);text-align:center;}input{width:100%;padding:14px;border:1.5px solid #475569;background:#0f172a;color:white;border-radius:12px;font-size:16px;text-align:center;margin-bottom:12px;}button{width:100%;padding:15px;border:none;border-radius:12px;font-size:17px;font-weight:bold;color:white;background:linear-gradient(135deg,#2563eb,#1d4ed8);cursor:pointer;margin-bottom:14px;}.wa-btn{display:block;padding:12px;background:#16a34a;color:white;text-decoration:none;border-radius:12px;font-weight:bold;margin-top:8px;}[/style]' +
        CODE12_HEAD_ASSETS + '[/head][body]' + CODE12_TOP_BAR + '[div class="box"][div style="font-size:50px;"]🔐[/div][h1 style="font-size:22px;margin:8px 0;"]الدخول بإذن الإدارة[/h1][p style="color:#94a3b8;font-size:14px;margin-bottom:16px;"]أدخل اسمك وكود التفعيل (فصلي أو الأرشفة):[/p]' + loginError +
        '[form method="POST" action="/activate-device"][input type="text" name="teacher_name" placeholder="الاسم الكامل" required][input type="text" name="access_code" placeholder="كود التفعيل (F- أو AR-)" style="text-transform:uppercase;letter-spacing:2px;font-weight:bold;" required][button type="submit"]تفعيل والدخول ←[/button][/form]' +
        '[a href="' + waUrl + '" class="wa-btn"]💬 طلب كود عبر واتساب[/a][/div][/body][/html]'
      );
      return new Response(lockPage, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }
    if (url.pathname === "/archive") {
      const originalArchiveHtml = h(
        '[!DOCTYPE html][html lang="ar" dir="rtl"][head]' +
        '[meta charset="UTF-8"][meta name="viewport" content="width=device-width, initial-scale=1.0"]' +
        '[title]نظام الأرشفة الإلكترونية الذكي[/title]' +
        '[link rel="manifest" href="/archive-manifest.json"]' +
        '[script src="https://tailwindcss.com"][/script]' +
        '[link rel="stylesheet" href="/archive-style.css"]' +
        CODE12_HEAD_ASSETS +
        '[/head][body class="text-gray-800 bg-gray-100"]' + CODE12_TOP_BAR +
        '[nav class="main-arch-nav bg-blue-900 text-white shadow-lg"]' +
        '[div class="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center"]' +
        '[div class="flex items-center space-x-3 space-x-reverse"]' +
        '[svg class="w-8 h-8 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"][path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"][/path][/svg]' +
        '[h1 class="text-xl font-bold"]نظام الأرشفة الإلكترونية[/h1][/div]' +
        '[div style="display:flex;gap:8px;align-items:center;"][a href="/" class="text-xs bg-blue-700 px-3 py-1 rounded-full"]🎓 فصلي[/a][span class="text-xs bg-blue-700 px-3 py-1 rounded-full"]نسخة الويب والموبايل[/span][/div][/div][/nav]' +
        '[main class="max-w-7xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6"]' +
        '[section class="bg-white p-6 rounded-xl shadow-md h-fit"]' +
        '[h2 class="text-lg font-bold text-blue-900 mb-4 border-b pb-2"]أرشفة وثيقة جديدة[/h2]' +
        '[form id="archiveForm" class="space-y-4"]' +
        '[div][label class="block text-sm font-semibold mb-1"]عنوان الوثيقة / الموضوع *[/label][input type="text" id="docTitle" required placeholder="مثال: كتاب رسمي بخصوص الصيانة" class="w-full border border-gray-300 rounded-lg p-2.5"][/div]' +
        '[div class="grid grid-cols-2 gap-3"][div][label class="block text-sm font-semibold mb-1"]رقم الصادر/الوارد *[/label][input type="text" id="docRef" required placeholder="مثال: 1045/أ" class="w-full border border-gray-300 rounded-lg p-2.5"][/div][div][label class="block text-sm font-semibold mb-1"]تاريخ الوثيقة *[/label][input type="date" id="docDate" required class="w-full border border-gray-300 rounded-lg p-2.5"][/div][/div]' +
        '[div][label class="block text-sm font-semibold mb-1"]القسم / الإدارة *[/label][select id="docDept" class="w-full border border-gray-300 rounded-lg p-2.5"][option value="الإدارة العامة"]الإدارة العامة[/option][option value="الموارد البشرية"]الموارد البشرية[/option][option value="الحسابات والمالية"]الحسابات والمالية[/option][option value="الشؤون القانونية"]الشؤون القانونية[/option][option value="تقنية المعلومات"]تقنية المعلومات[/option][/select][/div]' +
        '[div][label class="block text-sm font-semibold mb-1"]الملف (PDF أو صورة من الكاميرا) *[/label][input type="file" id="docFile" accept="image/*,.pdf" capture="environment" required class="w-full text-sm text-gray-500"][p class="text-xs text-gray-400 mt-1"]على الموبايل: يمكنك التصوير مباشرة بالكاميرا أو اختيار ملف.[/p][/div]' +
        '[button type="submit" class="w-full bg-blue-700 hover:bg-blue-800 text-white font-bold py-3 rounded-lg transition duration-200 shadow"]حفظ في الأرشيف[/button][/form][/section]' +
        '[section class="lg:col-span-2 space-y-4"]' +
        '[div class="bg-white p-4 rounded-xl shadow-md flex flex-col sm:flex-row gap-3"]' +
        '[input type="text" id="searchInput" placeholder="اكتب عنوان أو رقم الوثيقة ثم اضغط موافق..." class="flex-1 border border-gray-300 rounded-lg p-2.5"]' +
        '[select id="filterDept" class="border border-gray-300 rounded-lg p-2.5"][option value=""]كل الأقسام[/option][option value="الإدارة العامة"]الإدارة العامة[/option][option value="الموارد البشرية"]الموارد البشرية[/option][option value="الحسابات والمالية"]الحسابات والمالية[/option][option value="الشؤون القانونية"]الشؤون القانونية[/option][option value="تقنية المعلومات"]تقنية المعلومات[/option][/select]' +
        '[button type="button" id="searchBtn" style="background-color: #1d4ed8; color: white;" class="font-bold px-6 py-2.5 rounded-lg shadow cursor-pointer"]موافق[/button][/div]' +
        '[div class="bg-white p-6 rounded-xl shadow-md"][div class="flex justify-between items-center mb-4 border-b pb-2"][h2 class="text-lg font-bold text-blue-900"]الوثائق المؤرشفة[/h2][span id="docCount" class="bg-gray-200 text-gray-700 text-xs font-bold px-2.5 py-1 rounded-full"]0 وثيقة[/span][/div][div id="documentsList" class="space-y-3"][/div][/div][/section][/main]' +
        '[script type="module" src="/archive-app.js"][/script][/body][/html]'
      );

      return new Response(originalArchiveHtml, {
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
      });
    }
    if (url.pathname === "/archive-app.js") {
      const appJsPart1 = `
        import { db } from '/firebase-config.js';
        const host = "https://gstatic.com";
        const path = "/firebasejs/10.12.2/";
        const { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy } = await import("https://" + host + path + "firebase-firestore.js");

        const form = document.getElementById('archiveForm');
        const listContainer = document.getElementById('documentsList');
        const searchInput = document.getElementById('searchInput');
        const filterDept = document.getElementById('filterDept');
        const searchBtn = document.getElementById('searchBtn');
        const docCount = document.getElementById('docCount');
        const submitBtn = form.querySelector('button[type="submit"]');

        let allArchives = [];
        let hasSearched = false;

        const c1 = "https://cloudflare.com";
        const l = document.createElement('link');
        l.rel = 'stylesheet';
        l.href = c1 + 'cropperjs/1.6.1/cropper.min.css';
        document.head.appendChild(l);

        const s1 = document.createElement('script');
        s1.src = c1 + 'cropperjs/1.6.1/cropper.min.js';
        document.head.appendChild(s1);

        const s2 = document.createElement('script');
        s2.src = c1 + 'html5-qrcode/2.3.8/html5-qrcode.min.js';
        document.head.appendChild(s2);

        const scanQrBtn = document.createElement('button');
        scanQrBtn.type = 'button';
        scanQrBtn.innerHTML = '📷 مسح QR';
        scanQrBtn.style.cssText = "background-color:#0f766e;color:white;font-weight:bold;padding:12px 16px;border-radius:12px;cursor:pointer;white-space:nowrap;border:none;";
        searchBtn.parentNode.appendChild(scanQrBtn);

        const modal = document.createElement('div');
        modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.92);z-index:9999999;display:none;flex-direction:column;padding:15px;";
        modal.innerHTML = '<div style="color:white;display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><b style="font-size:15px;">حدد حواف الورقة فقط</b><label style="font-size:13px;color:white;"><input type="checkbox" id="autoWhite" checked> تبييض كـ PDF</label></div><div style="flex:1;overflow:hidden;display:flex;align-items:center;justify-content:center;background:#111;"><img id="cropImg" style="max-width:100%;max-height:100%;display:block;"></div><div style="display:flex;gap:8px;margin-top:12px;"><button type="button" id="rotBtn" style="background:#4b5563;color:white;padding:12px;border-radius:8px;font-weight:bold;border:none;">تدوير</button><button type="button" id="canBtn" style="background:#dc2626;color:white;padding:12px;border-radius:8px;font-weight:bold;border:none;">إلغاء</button><button type="button" id="okBtn" style="flex:1;background:#16a34a;color:white;padding:12px;border-radius:8px;font-weight:bold;border:none;">قص وحفظ الآن</button></div>';
        document.body.appendChild(modal);

        const qrModal = document.createElement('div');
        qrModal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.85);z-index:9999999;display:none;align-items:center;justify-content:center;padding:15px;";
        qrModal.innerHTML = '<div style="background:white;padding:24px;border-radius:16px;text-align:center;max-width:340px;width:100%;box-shadow:0 10px 25px rgba(0,0,0,0.3);"><h3 style="font-weight:bold;color:#1e3a8a;font-size:18px;margin-bottom:6px;">رمز QR الخاص بالكتاب</h3><p id="qrTitleLabel" style="font-size:13px;color:#4b5563;margin-bottom:12px;"></p><div id="qrPrintArea" style="border:2px dashed #cbd5e1;padding:12px;border-radius:12px;display:inline-block;background:white;"><img id="qrImageDisplay" style="width:180px;height:180px;margin:auto;display:block;" /><div id="qrRefLabel" style="font-weight:bold;font-size:14px;margin-top:6px;color:#000;"></div></div><div style="display:flex;gap:8px;margin-top:16px;"><button type="button" id="printQrBtn" style="flex:1;background:#1d4ed8;color:white;padding:10px;border-radius:8px;font-weight:bold;border:none;">🖨️ طباعة الملصق</button><button type="button" id="closeQrBtn" style="background:#e5e7eb;color:#1f2937;padding:10px 16px;border-radius:8px;font-weight:bold;border:none;">إغلاق</button></div></div>';
        document.body.appendChild(qrModal);

        document.getElementById('closeQrBtn').onclick = () => { qrModal.style.display = 'none'; };
        document.getElementById('printQrBtn').onclick = () => {
            const imgSrc = document.getElementById('qrImageDisplay').src;
            const refText = document.getElementById('qrRefLabel').textContent;
            const titleText = document.getElementById('qrTitleLabel').textContent;
            const win = window.open('', '_blank');
            win.document.write('<html dir="rtl"><body style="text-align:center;font-family:sans-serif;padding-top:30px;"><div style="border:2px dashed #94a3b8;padding:15px;display:inline-block;border-radius:12px;"><div style="font-size:14px;color:#334155;margin-bottom:8px;">' + titleText + '</div><img src="' + imgSrc + '" style="width:200px;height:200px;display:block;margin:auto;" onload="window.print();" /><div style="font-weight:bold;font-size:16px;margin-top:8px;">' + refText + '</div></div></body></html>');
            win.document.close();
        };

        function showQrCode(refNumber, titleText) {
            document.getElementById('qrImageDisplay').src = "https://qrserver.com" + encodeURIComponent(refNumber);
            document.getElementById('qrTitleLabel').textContent = titleText;
            document.getElementById('qrRefLabel').textContent = "رقم الكتاب: " + refNumber;
            qrModal.style.display = 'flex';
        }
      `;

      const appJsPart2 = `
        const scannerModal = document.createElement('div');
        scannerModal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.92);z-index:9999999;display:none;flex-direction:column;align-items:center;justify-content:center;padding:15px;";
        scannerModal.innerHTML = '<div style="background:white;padding:16px;border-radius:16px;width:100%;max-width:360px;text-align:center;"><h3 style="font-weight:bold;color:#0f766e;margin-bottom:10px;">وجّه الكاميرا نحو رمز QR</h3><div id="qrReaderBox" style="width:100%;border-radius:8px;overflow:hidden;"></div><button type="button" id="closeScannerBtn" style="margin-top:12px;width:100%;background:#dc2626;color:white;padding:10px;border-radius:8px;font-weight:bold;border:none;">إغلاق الكاميرا</button></div>';
        document.body.appendChild(scannerModal);
        let html5QrScanner = null;
        scanQrBtn.onclick = () => {
            scannerModal.style.display = 'flex';
            html5QrScanner = new Html5Qrcode("qrReaderBox");
            html5QrScanner.start({ facingMode: "environment" }, { fps: 10, qrbox: { width: 220, height: 220 } }, (txt) => {
                html5QrScanner.stop().then(() => { scannerModal.style.display = 'none'; searchInput.value = txt; filterDept.value = ""; hasSearched = true; renderArchives(); });
            }).catch(err => { alert("تعذر فتح الكاميرا: " + err); scannerModal.style.display = 'none'; });
        };
        document.getElementById('closeScannerBtn').onclick = () => { if (html5QrScanner) html5QrScanner.stop().catch(() => {}); scannerModal.style.display = 'none'; };

        function processFile(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader(); reader.readAsDataURL(file);
                reader.onload = (e) => {
                    if (!file.type.startsWith('image/')) { if (file.size > 750 * 1024) reject(new Error("حجم PDF أكبر من 750KB")); else resolve(e.target.result); return; }
                    const cropImg = document.getElementById('cropImg'); cropImg.src = e.target.result; modal.style.display = 'flex';
                    const cropper = new Cropper(cropImg, { viewMode: 1, autoCropArea: 0.85, responsive: true });
                    document.getElementById('rotBtn').onclick = () => cropper.rotate(90);
                    document.getElementById('canBtn').onclick = () => { cropper.destroy(); modal.style.display = 'none'; reject(new Error("تم الإلغاء")); };
                    document.getElementById('okBtn').onclick = () => {
                        const rawCanvas = cropper.getCroppedCanvas({ maxWidth: 1200 });
                        const finalCanvas = document.createElement('canvas'); finalCanvas.width = rawCanvas.width; finalCanvas.height = rawCanvas.height;
                        const ctx = finalCanvas.getContext('2d'); ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);
                        if (document.getElementById('autoWhite').checked) ctx.filter = 'contrast(1.30) brightness(1.08) saturate(1.1)';
                        ctx.drawImage(rawCanvas, 0, 0); cropper.destroy(); modal.style.display = 'none';
                        resolve(finalCanvas.toDataURL('image/jpeg', 0.78));
                    };
                };
                reader.onerror = (err) => reject(err);
            });
        }

        async function fetchArchives() {
            try {
                const snap = await getDocs(query(collection(db, "archives"), orderBy("createdAt", "desc")));
                allArchives = []; snap.forEach((d) => allArchives.push({ id: d.id, ...d.data() })); renderArchives();
            } catch (e) { listContainer.innerHTML = '<p class="text-center text-red-500 py-8">خطأ اتصال: ' + e.message + '</p>'; }
        }

        function renderArchives() {
            const txt = searchInput.value.trim().toLowerCase(), dept = filterDept.value;
            if (!hasSearched || (txt === "" && dept === "")) {
                docCount.textContent = allArchives.length + ' وثيقة';
                listContainer.innerHTML = '<p class="text-center text-gray-400 py-8">الوثائق مخفية للخصوصية. اكتب العنوان أو الرقم واضغط "موافق" أو امسح QR.</p>';
                return;
            }
            const filtered = allArchives.filter(i => (i.title.toLowerCase().includes(txt) || i.ref.toLowerCase().includes(txt)) && (dept === "" || i.dept === dept));
            docCount.textContent = filtered.length + ' من أصل ' + allArchives.length + ' وثيقة';
            listContainer.innerHTML = filtered.length === 0 ? '<p class="text-center text-gray-400 py-8">لا توجد وثائق مطابقة.</p>' : '';
            filtered.forEach(item => {
                const card = document.createElement('div');
                card.className = 'border border-gray-200 rounded-lg p-4 hover:bg-blue-50 transition flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3';
                card.innerHTML = '<div><div class="flex items-center gap-2 flex-wrap"><span class="bg-blue-100 text-blue-800 text-xs font-bold px-2 py-0.5 rounded">' + item.dept + '</span><span class="text-xs text-gray-500">رقم: <strong>' + item.ref + '</strong></span><span class="text-xs text-gray-500">| ' + item.date + '</span></div><h3 class="font-bold text-gray-800 mt-1">' + item.title + '</h3></div><div class="flex flex-wrap gap-2 w-full sm:w-auto"><button data-id="' + item.id + '" class="view-btn flex-1 sm:flex-none bg-green-600 text-white text-xs font-bold px-3 py-2 rounded-lg">معاينة</button><button data-id="' + item.id + '" class="qr-btn flex-1 sm:flex-none bg-teal-600 text-white text-xs font-bold px-3 py-2 rounded-lg">رمز QR</button><button data-id="' + item.id + '" class="download-btn flex-1 sm:flex-none bg-blue-600 text-white text-xs font-bold px-3 py-2 rounded-lg">تحميل</button><button data-id="' + item.id + '" class="print-btn flex-1 sm:flex-none bg-purple-600 text-white text-xs font-bold px-3 py-2 rounded-lg">طباعة</button><button data-id="' + item.id + '" class="delete-btn flex-1 sm:flex-none bg-red-100 text-red-700 text-xs font-bold px-3 py-2 rounded-lg">حذف</button></div>';
                listContainer.appendChild(card);
            });
            document.querySelectorAll('.view-btn').forEach(b => b.onclick = () => { const it = allArchives.find(d => d.id === b.dataset.id); if(!it) return; const w = window.open(); w.document.write(it.fileData.startsWith('data:application/pdf') ? '<iframe src="' + it.fileData + '" style="border:0;width:100%;height:100%;"></iframe>' : '<img src="' + it.fileData + '" style="max-width:100%;display:block;margin:auto;" />'); });
            document.querySelectorAll('.qr-btn').forEach(b => b.onclick = () => { const it = allArchives.find(d => d.id === b.dataset.id); if(it) showQrCode(it.ref, it.title); });
            document.querySelectorAll('.download-btn').forEach(b => b.onclick = () => { const it = allArchives.find(d => d.id === b.dataset.id); if(!it) return; const a = document.createElement('a'); a.href = it.fileData; a.download = it.title + '_' + it.ref + (it.fileData.startsWith('data:application/pdf') ? '.pdf' : '.jpg'); a.click(); });
            document.querySelectorAll('.print-btn').forEach(b => b.onclick = () => { const it = allArchives.find(d => d.id === b.dataset.id); if(!it) return; const w = window.open('', '_blank'); w.document.write(it.fileData.startsWith('data:application/pdf') ? '<iframe src="' + it.fileData + '" style="width:100%;height:100%;border:0;" onload="this.contentWindow.print();"></iframe>' : '<html><body style="margin:0;text-align:center;"><img src="' + it.fileData + '" style="width:100%;" onload="window.print();" /></body></html>'); w.document.close(); });
            document.querySelectorAll('.delete-btn').forEach(b => b.onclick = async () => { if(!confirm('حذف الوثيقة نهائياً؟')) return; await deleteDoc(doc(db, "archives", b.dataset.id)); allArchives = allArchives.filter(x => x.id !== b.dataset.id); renderArchives(); });
        }

        form.onsubmit = async (e) => {
            e.preventDefault();
            const file = document.getElementById('docFile').files[0]; if (!file) return;
            submitBtn.disabled = true; submitBtn.textContent = "جاري الحفظ...";
            try {
                const compressedData = await processFile(file);
                const docTitleVal = document.getElementById('docTitle').value, docRefVal = document.getElementById('docRef').value;
                const newDocData = { title: docTitleVal, ref: docRefVal, date: document.getElementById('docDate').value, dept: document.getElementById('docDept').value, fileData: compressedData, createdAt: Date.now() };
                const docRef = await addDoc(collection(db, "archives"), newDocData);
                allArchives.unshift({ id: docRef.id, ...newDocData });
                form.reset(); hasSearched = false; searchInput.value = ''; filterDept.value = ''; renderArchives(); showQrCode(docRefVal, docTitleVal);
            } catch (err) { if (err.message !== "تم الإلغاء") alert("تنبيه: " + err.message); }
            finally { submitBtn.disabled = false; submitBtn.textContent = "حفظ في الأرشيف"; }
        };
        searchBtn.onclick = () => { hasSearched = !(searchInput.value.trim() === "" && filterDept.value === ""); if(!hasSearched) alert("اكتب العنوان أو اختر القسم أولاً."); renderArchives(); };
        searchInput.oninput = () => { if (searchInput.value.trim() === "" && filterDept.value === "") { hasSearched = false; renderArchives(); } };
        fetchArchives();
      `;
      return new Response(appJsPart1 + appJsPart2, { headers: { "Content-Type": "application/javascript; charset=utf-8", "Cache-Control": "no-store" } });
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
      </script>`;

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
