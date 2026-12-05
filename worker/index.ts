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
  '.c12-banner{position:fixed;top:0;left:0;right:0;z-index:999999;height:56px;background:linear-gradient(90deg,#070b19 0%,#17153b 35%,#2e1065 65%,#070b19 100%);color:#ffffff;font-family:"Cairo",system-ui,sans-serif;border-bottom:2.5px solid #fbbf24;box-shadow:0 6px 28px rgba(251,191,36,0.32);display:flex;align-items:center;overflow:hidden;direction:ltr;}' +
  '.c12-banner::before{content:"";position:absolute;top:0;left:-100%;width:55%;height:100%;background:linear-gradient(90deg,transparent,rgba(251,191,36,0.22),transparent);animation:c12-shimmer 2.8s infinite linear;z-index:2;pointer-events:none;}' +
  '@keyframes c12-shimmer{0%{left:-100%;}100%{left:200%;}}' +
  '.c12-marquee{display:flex;width:max-content;direction:ltr;animation:c12-scroll 22s linear infinite;align-items:center;}' +
  '.c12-banner:hover .c12-marquee,.c12-banner:active .c12-marquee{animation-play-state:paused;}' +
  '@keyframes c12-scroll{0%{transform:translateX(-50%);}100%{transform:translateX(0%);}}' +
  '.c12-item{display:inline-flex;align-items:center;gap:11px;padding:0 30px;white-space:nowrap;direction:rtl;}' +
  '.c12-badge{background:rgba(251,191,36,0.16);border:1.5px solid #fbbf24;color:#fbbf24;padding:3px 9px;border-radius:8px;font-family:monospace;font-size:14px;font-weight:900;box-shadow:0 0 12px rgba(251,191,36,0.5);}' +
  '.c12-text{font-size:16.5px;font-weight:800;color:#f8fafc;letter-spacing:0.3px;}' +
  '.c12-brand{font-size:18px;font-weight:900;background:linear-gradient(90deg,#fde047,#38bdf8,#f472b6,#fde047);background-size:200% auto;-webkit-background-clip:text;-webkit-text-fill-color:transparent;animation:c12-shine 2.5s linear infinite;padding:0 4px;}' +
  '@keyframes c12-shine{to{background-position:200% center;}}' +
  '.c12-cta-wa{background:linear-gradient(135deg,#059669,#10b981);color:#fff !important;text-decoration:none;font-size:13px;font-weight:900;padding:5px 13px;border-radius:50px;box-shadow:0 3px 12px rgba(16,185,129,0.55);border:1px solid rgba(255,255,255,0.25);display:inline-flex;align-items:center;gap:4px;}' +
  '.c12-cta-tel{background:linear-gradient(135deg,#d97706,#f59e0b);color:#fff !important;text-decoration:none;font-size:13px;font-weight:900;padding:5px 13px;border-radius:50px;box-shadow:0 3px 12px rgba(245,158,11,0.55);border:1px solid rgba(255,255,255,0.25);direction:ltr;display:inline-flex;align-items:center;gap:4px;}' +
  'body{padding-top:60px !important;}' +
  '@media(max-width:480px){.c12-banner{height:52px;}.c12-text{font-size:14.5px;}.c12-brand{font-size:16px;}.c12-cta-wa,.c12-cta-tel{font-size:11.5px;padding:3px 10px;}body{padding-top:56px !important;}}' +
  '[/style]';

const CODE12_SINGLE_ITEM =
  '[div class="c12-item"]' +
  '[span class="c12-badge"]&lt;/&gt;[/span]' +
  '[span class="c12-text"]تم تصميم وتطوير الموقع بواسطة [span class="c12-brand"]شركة code 12[/span] | [span class="c12-brand"]مهندس علوش[/span][/span]' +
  '[a href="' + WA_AD_LINK + '" class="c12-cta-wa"]💬 واتساب[/a]' +
  '[a href="tel:' + LOCAL_NUM + '" class="c12-cta-tel"]📞 ' + LOCAL_NUM + '[/a]' +
  '[/div]';

const CODE12_TOP_BAR =
  '[div class="c12-banner"]' +
  '[div class="c12-marquee"]' +
  CODE12_SINGLE_ITEM + CODE12_SINGLE_ITEM + CODE12_SINGLE_ITEM + CODE12_SINGLE_ITEM +
  '[/div]' +
  '[/div]';

const worker = {
  async fetch(request: Request, env: Cloudflare.Env & { DB: D1Database }, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    const url = new URL(request.url);

    if (url.pathname === "/panel-sw.js") {
      return new Response("self.addEventListener('fetch', function(e) {});", {
        headers: { "Content-Type": "application/javascript; charset=utf-8" }
      });
    }

    if (url.pathname === "/admin-manifest.json") {
      const iconSvg = encodeURIComponent('<svg xmlns="http://w3.org" viewBox="0 0 512 512"><rect width="512" height="512" rx="110" fill="#1e40af"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="240" fill="#ffffff">⚙️</text></svg>');
      return new Response(JSON.stringify({
        id: "/admin-app-code12",
        name: "إدارة فصلي - code 12",
        short_name: "إدارة فصلي",
        start_url: "/admin",
        scope: "/admin",
        display: "standalone",
        background_color: "#f1f5f9",
        theme_color: "#2563eb",
        icons: [{ src: "data:image/svg+xml," + iconSvg, sizes: "512x512", type: "image/svg+xml", purpose: "any" }]
      }), { headers: { "Content-Type": "application/manifest+json; charset=utf-8" } });
    }

    if (url.pathname === "/owner-manifest.json") {
      const iconSvg = encodeURIComponent('<svg xmlns="http://w3.org" viewBox="0 0 512 512"><rect width="512" height="512" rx="110" fill="#0f172a"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="240" fill="#fbbf24">👑</text></svg>');
      return new Response(JSON.stringify({
        id: "/owner-app-code12",
        name: "المالك الأعلى - فصلي",
        short_name: "المالك الأعلى",
        start_url: "/owner",
        scope: "/owner",
        display: "standalone",
        background_color: "#0f172a",
        theme_color: "#0f172a",
        icons: [{ src: "data:image/svg+xml," + iconSvg, sizes: "512x512", type: "image/svg+xml", purpose: "any" }]
      }), { headers: { "Content-Type": "application/manifest+json; charset=utf-8" } });
    }
    if (url.pathname === "/owner") {
      let alertMsg = "";

      if (request.method === "POST") {
        const formData = await request.formData();
        const password = formData.get("password");
        const action = formData.get("action");

        if (password !== OWNER_SECRET) {
          alertMsg = h('[div style="background:#fee2e2;color:#dc2626;padding:14px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]❌ الرمز السري للمالك غير صحيح[/div]');
        } else {
          if (action === "admin_on" || action === "admin_off") {
            const val = action === "admin_on" ? "on" : "off";
            await env.DB.prepare("INSERT INTO site_settings (key, value) VALUES ('admin_panel_status', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(val).run();
            alertMsg = val === "off"
              ? h('[div style="background:#fef3c7;color:#d97706;padding:14px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]🔒 تم إطفاء واجهة الإدارة (/admin) بالكامل[/div]')
              : h('[div style="background:#dcfce7;color:#16a34a;padding:14px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]⚡ تم تشغيل واجهة الإدارة (/admin) بنجاح[/div]');
          } else if (action === "site_on" || action === "site_off") {
            const val = action === "site_on" ? "on" : "off";
            await env.DB.prepare("INSERT INTO site_settings (key, value) VALUES ('status', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(val).run();
            alertMsg = val === "off"
              ? h('[div style="background:#fef3c7;color:#d97706;padding:14px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]⛔ تم إيقاف التطبيق بالكامل[/div]')
              : h('[div style="background:#dcfce7;color:#16a34a;padding:14px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]✅ تم تشغيل التطبيق بالكامل[/div]');
          }
        }
      }

      let adminPanelStatus = "تعمل ومفتوحة 🟢";
      let siteStatus = "تعمل 🟢";
      try {
        const aRow = await env.DB.prepare("SELECT value FROM site_settings WHERE key = 'admin_panel_status'").first<{ value: string }>();
        if (aRow?.value === "off") adminPanelStatus = "مطفأة ومقفلة 🔴";
        const sRow = await env.DB.prepare("SELECT value FROM site_settings WHERE key = 'status'").first<{ value: string }>();
        if (sRow?.value === "off") siteStatus = "متوقفة 🔴";
      } catch (e) {}

      const ownerPage = h(
        '[!DOCTYPE html][html lang="ar" dir="rtl"][head][meta charset="UTF-8"][meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0"][title]لوحة المالك العليا[/title]' +
        OWNER_PWA_TAG +
        '[style]*{box-sizing:border-box;}body{font-family:system-ui,sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;background:#0f172a;color:#f8fafc;padding:16px;}.card{background:#1e293b;padding:28px 20px;border-radius:24px;box-shadow:0 12px 30px rgba(0,0,0,0.3);max-width:440px;width:100%;text-align:center;border:1px solid #334155;}h2{margin:0 0 8px;font-size:24px;}.stats{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:18px;}.badge{padding:8px 14px;border-radius:50px;font-size:13px;font-weight:bold;background:#0f172a;border:1px solid #334155;}input{width:100%;padding:16px;border:2px solid #475569;background:#0f172a;color:white;border-radius:14px;font-size:18px;text-align:center;margin-bottom:16px;outline:none;}.section-title{font-size:14px;color:#94a3b8;margin:14px 0 8px;text-align:right;font-weight:bold;}.btns{display:flex;gap:10px;margin-bottom:12px;}button{flex:1;padding:15px 10px;border:none;border-radius:14px;font-size:16px;font-weight:bold;color:white;cursor:pointer;}.btn-on{background:#16a34a;}.btn-off{background:#dc2626;}.btn-link{display:block;margin-top:16px;color:#38bdf8;text-decoration:none;font-size:14px;}[/style]' +
        CODE12_HEAD_ASSETS + '[/head]' +
        '[body]' + CODE12_TOP_BAR + '[div class="card"][h2]👑 لوحة التحكم العليا (المالك)[/h2][p style="color:#94a3b8;font-size:13px;margin:0 0 16px;"]تحكم مركزي في واجهة الإدارة والتطبيق[/p]' +
        '[div class="stats"][span class="badge"]واجهة الإدارة: ' + adminPanelStatus + '[/span][span class="badge"]التطبيق: ' + siteStatus + '[/span][/div]' +
        alertMsg +
        '[form method="POST"][input type="password" name="password" placeholder="أدخل الرمز السري للمالك" required]' +
        '[div class="section-title"]التحكم بواجهة الإدارة (/admin):[/div]' +
        '[div class="btns"][button type="submit" name="action" value="admin_on" class="btn-on"]⚡ تشغيل واجهة الإدارة[/button][button type="submit" name="action" value="admin_off" class="btn-off"]🔒 إطفاء واجهة الإدارة[/button][/div]' +
        '[div class="section-title"]التحكم السريع بالتطبيق بالكامل:[/div]' +
        '[div class="btns"][button type="submit" name="action" value="site_on" class="btn-on"]✅ تشغيل التطبيق[/button][button type="submit" name="action" value="site_off" class="btn-off"]⛔ إيقاف التطبيق[/button][/div]' +
        '[/form][a href="/admin" class="btn-link"]الانتقال إلى واجهة الإدارة العادية ←[/a][/div][/body][/html]'
      );

      return new Response(ownerPage, {
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
      });
    }

    if (url.pathname === "/admin") {
      try {
        const adminLockRow = await env.DB.prepare("SELECT value FROM site_settings WHERE key = 'admin_panel_status'").first<{ value: string }>();
        if (adminLockRow?.value === "off") {
          const lockedAdminPage = h(
            '[!DOCTYPE html][html lang="ar" dir="rtl"][head][meta charset="UTF-8"][meta name="viewport" content="width=device-width, initial-scale=1.0"][title]اللوحة مقفلة[/title]' +
            ADMIN_PWA_TAG +
            '[style]body{font-family:system-ui,sans-serif;display:flex;justify-content:center;align-items:center;height:100vh;margin:0;background:#0f172a;color:white;text-align:center;padding:20px;}.box{background:#1e293b;padding:40px 24px;border-radius:24px;border:1px solid #334155;max-width:400px;width:100%;}[/style]' +
            CODE12_HEAD_ASSETS + '[/head]' +
            '[body]' + CODE12_TOP_BAR + '[div class="box"][div style="font-size:60px;margin-bottom:12px;"]🔒[/div][h2 style="color:#f87171;margin:0 0 10px;"]تم إطفاء لوحة الإدارة[/h2][p style="color:#94a3b8;font-size:16px;margin:0;"]هذه الواجهة متوقفة ومقفلة حالياً من قبل المالك الأعلى.[/p][/div][/body][/html]'
          );
          return new Response(lockedAdminPage, {
            status: 403,
            headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
          });
        }
      } catch (e) {}
      let alertMsg = "";

      if (request.method === "POST") {
        const formData = await request.formData();
        const password = formData.get("password");
        const action = formData.get("action");
        const targetCode = formData.get("target_code")?.toString();

        if (password !== ADMIN_SECRET) {
          alertMsg = h('[div style="background:#fee2e2;color:#dc2626;padding:14px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]❌ كلمة سر الإدارة غير صحيحة[/div]');
        } else {
          if (action === "on" || action === "off") {
            await env.DB.prepare("INSERT INTO site_settings (key, value) VALUES ('status', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(action).run();
            alertMsg = action === "off"
              ? h('[div style="background:#fef3c7;color:#d97706;padding:14px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]⛔ تم إيقاف المنصة بالكامل[/div]')
              : h('[div style="background:#dcfce7;color:#16a34a;padding:14px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]✅ تم تفعيل المنصة بنجاح[/div]');
          } else if (action === "generate_code") {
            const planType = formData.get("plan_type")?.toString() || "monthly";
            const randomNum = Math.floor(100000 + Math.random() * 900000);
            const newCode = "F-" + randomNum;

            let expiresAt = "";
            let planLabel = "مفتوح (دائم)";
            if (planType === "monthly") {
              expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
              planLabel = "شهري (ينتهي: " + expiresAt + ")";
            } else if (planType === "yearly") {
              expiresAt = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
              planLabel = "سنوي (ينتهي: " + expiresAt + ")";
            }

            await env.DB.prepare(
              "INSERT INTO access_codes (code, status, device_token, created_at, teacher_name, expires_at) VALUES (?, 'unused', '', datetime('now'), '', ?)"
            ).bind(newCode, expiresAt).run();

            alertMsg = h('[div style="background:#dbeafe;color:#1e40af;padding:16px;border-radius:14px;margin-bottom:16px;border:1px solid #93c5fd;"][div style="font-size:15px;margin-bottom:4px;"]🎟️ كود التفعيل الجديد (سيظهر اسم الأستاذ تلقائياً عند التفعيل):[/div][div style="font-size:13px;margin-bottom:8px;color:#1d4ed8;"]الباقة: ' + planLabel + '[/div][div style="font-size:26px;font-weight:900;letter-spacing:2px;user-select:all;background:white;padding:8px;border-radius:8px;"]' + newCode + '[/div][/div]');
          } else if (action === "revoke_all") {
            await env.DB.prepare("DELETE FROM access_codes").run();
            alertMsg = h('[div style="background:#fee2e2;color:#dc2626;padding:14px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]🗑️ تم إلغاء جميع الأكواد وطرد كل المستخدمين[/div]');
          } else if (action === "reset_device" && targetCode) {
            await env.DB.prepare("UPDATE access_codes SET status = 'unused', device_token = '' WHERE code = ?").bind(targetCode).run();
            alertMsg = h('[div style="background:#e0f2fe;color:#0369a1;padding:12px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]🔄 تم تصفير الجهاز للكود (' + targetCode + ')، يمكن للأستاذ الدخول من جهازه الجديد الآن بنفس الكود[/div]');
          } else if (action === "pause_single" && targetCode) {
            await env.DB.prepare("UPDATE access_codes SET status = 'paused' WHERE code = ?").bind(targetCode).run();
            alertMsg = h('[div style="background:#fef3c7;color:#d97706;padding:12px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]⏸️ تم إيقاف الكود (' + targetCode + ') وطرد جهازه مؤقتاً[/div]');
          } else if (action === "resume_single" && targetCode) {
            const row = await env.DB.prepare("SELECT device_token FROM access_codes WHERE code = ?").bind(targetCode).first<{ device_token: string }>();
            const restoredStatus = row?.device_token ? "used" : "unused";
            await env.DB.prepare("UPDATE access_codes SET status = ? WHERE code = ?").bind(restoredStatus, targetCode).run();
            alertMsg = h('[div style="background:#dcfce7;color:#16a34a;padding:12px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]▶️ تم إعادة تشغيل الكود (' + targetCode + ')[/div]');
          } else if (action === "delete_single" && targetCode) {
            await env.DB.prepare("DELETE FROM access_codes WHERE code = ?").bind(targetCode).run();
            alertMsg = h('[div style="background:#fee2e2;color:#dc2626;padding:12px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]🗑️ تم حذف الكود (' + targetCode + ') نهائياً[/div]');
          }
        }
      }
      let currentStatus = "مفعّلة (تعمل)";
      let statusColor = "#16a34a";
      let unusedCount = 0;
      let activeUsersCount = 0;
      let codesListHtml = "";

      try {
        const row = await env.DB.prepare("SELECT value FROM site_settings WHERE key = 'status'").first<{ value: string }>();
        if (row?.value === "off") { currentStatus = "متوقفة حالياً"; statusColor = "#dc2626"; }
        const uRes = await env.DB.prepare("SELECT COUNT(*) as c FROM access_codes WHERE status = 'unused'").first<{ c: number }>();
        const aRes = await env.DB.prepare("SELECT COUNT(*) as c FROM access_codes WHERE status = 'used'").first<{ c: number }>();
        unusedCount = uRes?.c || 0;
        activeUsersCount = aRes?.c || 0;

        const todayStr = new Date().toISOString().split("T")[0];
        const allCodes = await env.DB.prepare("SELECT code, status, teacher_name, expires_at FROM access_codes ORDER BY created_at DESC").all<{ code: string; status: string; teacher_name: string; expires_at: string }>();
        if (allCodes.results && allCodes.results.length > 0) {
          codesListHtml = allCodes.results.map(item => {
            const isExpired = item.expires_at && item.expires_at < todayStr;
            const isPaused = item.status === "paused";
            const tName = item.teacher_name ? ("👤 " + item.teacher_name) : "⏳ بانتظار دخول الأستاذ...";
            const expText = item.expires_at ? ("📅 ينتهي: " + item.expires_at) : "♾️ مفتوح";
            
            let stateLabel = item.status === "used" ? "🟢 مفعل" : (isPaused ? "🔴 متوقف" : "🔵 جاهز");
            if (isExpired) stateLabel = "⚠️ منتهي الصلاحية";

            const toggleAction = isPaused ? "resume_single" : "pause_single";
            const toggleText = isPaused ? "▶️" : "⛔";
            const toggleBg = isPaused ? "#16a34a" : "#d97706";

            return '[div class="code-row"]' +
              '[div style="text-align:right;"]' +
              '[div style="font-weight:bold;color:#1e293b;font-size:15px;"]' + tName + '[/div]' +
              '[strong style="font-size:15px;letter-spacing:1px;color:#2563eb;display:block;"]' + item.code + '[/strong]' +
              '[small style="font-size:12px;color:#64748b;display:block;"]' + stateLabel + ' | ' + expText + '[/small]' +
              '[/div]' +
              '[div style="display:flex;gap:5px;"]' +
              '[button type="submit" name="action" value="reset_device" title="تصفير الجهاز" data-code="' + item.code + '" onclick="document.getElementById(\'targetCodeInput\').value=this.dataset.code;return confirm(\'تصفير الجهاز ليدخل الأستاذ من جهاز جديد؟\')" style="background:#0284c7;padding:8px 10px;font-size:13px;border-radius:8px;"]🔄[/button]' +
              '[button type="submit" name="action" value="' + toggleAction + '" title="إيقاف/تشغيل" data-code="' + item.code + '" onclick="document.getElementById(\'targetCodeInput\').value=this.dataset.code" style="background:' + toggleBg + ';padding:8px 10px;font-size:13px;border-radius:8px;"]' + toggleText + '[/button]' +
              '[button type="submit" name="action" value="delete_single" title="حذف نهائي" data-code="' + item.code + '" onclick="document.getElementById(\'targetCodeInput\').value=this.dataset.code;return confirm(\'حذف الكود نهائياً؟\')" style="background:#ef4444;padding:8px 10px;font-size:13px;border-radius:8px;"]🗑️[/button]' +
              '[/div][/div]';
          }).join("");
        } else {
          codesListHtml = '[p style="color:#94a3b8;font-size:14px;"]لا توجد أكواد حالياً[/p]';
        }
      } catch (e) {}

      const adminPage = h(
        '[!DOCTYPE html][html lang="ar" dir="rtl"][head][meta charset="UTF-8"][meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0"][title]إدارة فصلي[/title]' +
        ADMIN_PWA_TAG +
        '[style]*{box-sizing:border-box;}body{font-family:system-ui,sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;background:#f1f5f9;color:#1e293b;padding:16px;}.card{background:white;padding:28px 20px;border-radius:24px;box-shadow:0 12px 30px rgba(0,0,0,0.08);max-width:440px;width:100%;text-align:center;}h2{margin:0 0 12px;font-size:26px;}.stats{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:18px;}.badge{padding:6px 12px;border-radius:50px;font-size:14px;font-weight:bold;background:#f8fafc;border:1px solid #e2e8f0;}input[type="password"],select{width:100%;padding:14px;border:2px solid #cbd5e1;border-radius:14px;font-size:16px;text-align:center;margin-bottom:10px;outline:none;background:white;}.btns{display:flex;gap:10px;margin-bottom:12px;}button{flex:1;padding:16px 10px;border:none;border-radius:14px;font-size:17px;font-weight:bold;color:white;cursor:pointer;}.btn-on{background:#16a34a;}.btn-off{background:#dc2626;}.btn-gen{background:#2563eb;width:100%;margin-bottom:10px;font-size:18px;}.btn-del{background:#64748b;width:100%;font-size:15px;padding:12px;}.codes-box{margin-top:20px;border-top:1px solid #e2e8f0;padding-top:14px;}.code-row{display:flex;justify-content:space-between;align-items:center;background:#f8fafc;border:1px solid #e2e8f0;padding:10px 12px;border-radius:12px;margin-bottom:8px;}[/style]' +
        CODE12_HEAD_ASSETS + '[/head]' +
        '[body]' + CODE12_TOP_BAR + '[div class="card"][h2]لوحة تحكم الإدارة[/h2][div class="stats"][span class="badge" style="color:' + statusColor + '"]الحالة: ' + currentStatus + '[/span][span class="badge" style="color:#2563eb"]أكواد جاهزة: ' + unusedCount + '[/span][span class="badge" style="color:#0f172a"]أجهزة مفعلة: ' + activeUsersCount + '[/span][/div]' +
        alertMsg +
        '[form method="POST"][input type="hidden" name="target_code" id="targetCodeInput" value=""][input type="password" name="password" placeholder="أدخل كلمة سر الإدارة" required]' +
        '[select name="plan_type"][option value="monthly"]📅 اشتراك شهري (30 يوم)[/option][option value="yearly"]📆 اشتراك سنوي (365 يوم)[/option][option value="unlimited"]♾️ مفتوح (بدون تاريخ انتهاء)[/option][/select]' +
        '[button type="submit" name="action" value="generate_code" class="btn-gen"]🎟️ توليد كود لشخص جديد[/button][div class="btns"][button type="submit" name="action" value="on" class="btn-on"]✅ تشغيل[/button][button type="submit" name="action" value="off" class="btn-off"]⛔ إيقاف[/button][/div][button type="submit" name="action" value="revoke_all" class="btn-del" onclick="return confirm(\'تأكيد إلغاء جميع الأكواد؟\')"]🗑️ إلغاء جميع الأكواد وطرد الكل[/button]' +
        '[div class="codes-box"][h3 style="font-size:16px;margin:0 0 12px;text-align:right;color:#475569;"]قائمة الأساتذة والأكواد (🔄 تصفير | ⛔ إيقاف | 🗑️ حذف):[/h3]' + codesListHtml + '[/div]' +
        '[/form][/div][/body][/html]'
      );

      return new Response(adminPage, {
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
      });
    }

    try {
      const row = await env.DB.prepare("SELECT value FROM site_settings WHERE key = 'status'").first<{ value: string }>();
      if (row?.value === "off") {
        const offPage = h(
          '[!DOCTYPE html][html lang="ar" dir="rtl"][head][meta charset="UTF-8"][meta name="viewport" content="width=device-width, initial-scale=1.0"][title]تم الإيقاف[/title]' +
          '[style]body{font-family:system-ui,sans-serif;display:flex;justify-content:center;align-items:center;height:100vh;margin:0;background:#f8fafc;text-align:center;padding:20px;}.box{background:white;padding:40px 24px;border-radius:20px;box-shadow:0 10px 25px rgba(0,0,0,0.08);max-width:400px;width:100%;}[/style]' +
          CODE12_HEAD_ASSETS + '[/head]' +
          '[body]' + CODE12_TOP_BAR + '[div class="box"][div style="font-size:60px;"]⛔[/div][h1 style="color:#dc2626;"]تم إيقاف المنصة[/h1][p style="color:#64748b;font-size:18px;"]عذراً، تطبيق فصلي متوقف حالياً من قبل الإدارة.[/p][/div][/body][/html]'
        );
        return new Response(offPage, {
          status: 503,
          headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
        });
      }
    } catch (e) {}
    const todayStr = new Date().toISOString().split("T")[0];
    let loginError = "";
    if (request.method === "POST" && url.pathname === "/activate-device") {
      const formData = await request.formData();
      const inputCode = formData.get("access_code")?.toString().trim().toUpperCase();
      const inputTeacherName = formData.get("teacher_name")?.toString().trim();

      if (!inputTeacherName || inputTeacherName.length < 3) {
        loginError = h('[div style="background:#fee2e2;color:#dc2626;padding:12px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]⚠️ يرجى كتابة اسمك الثلاثي بشكل صحيح[/div]');
      } else if (inputCode) {
        const codeRecord = await env.DB.prepare("SELECT * FROM access_codes WHERE code = ?").bind(inputCode).first<{ code: string; status: string; expires_at: string }>();
        if (codeRecord && codeRecord.expires_at && codeRecord.expires_at < todayStr) {
          loginError = h('[div style="background:#fee2e2;color:#dc2626;padding:12px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]⚠️ انتهت صلاحية اشتراك هذا الكود، يرجى التجديد مع الإدارة[/div]');
        } else if (codeRecord && codeRecord.status === "unused") {
          const deviceToken = crypto.randomUUID();
          await env.DB.prepare(
            "UPDATE access_codes SET status = 'used', device_token = ?, teacher_name = ? WHERE code = ?"
          ).bind(deviceToken, inputTeacherName, inputCode).run();

          return new Response(null, {
            status: 302,
            headers: {
              "Location": "/",
              "Set-Cookie": "fasli_device=" + deviceToken + "; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax",
            },
          });
        } else if (codeRecord && codeRecord.status === "paused") {
          loginError = h('[div style="background:#fef3c7;color:#d97706;padding:12px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]⏸️ هذا الكود موقوف مؤقتاً من قبل الإدارة[/div]');
        } else if (codeRecord && codeRecord.status === "used") {
          loginError = h('[div style="background:#fee2e2;color:#dc2626;padding:12px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]❌ هذا الكود تم استخدامه مسبقاً على جهاز آخر[/div]');
        } else {
          loginError = h('[div style="background:#fee2e2;color:#dc2626;padding:12px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]❌ كود الدخول غير صحيح[/div]');
        }
      }
    }

    let isAuthorized = false;
    try {
      const cookieHeader = request.headers.get("Cookie") || "";
      const match = cookieHeader.match(/fasli_device=([^;]+)/);
      if (match && match[1]) {
        const token = match[1];
        const validDevice = await env.DB.prepare("SELECT code, expires_at FROM access_codes WHERE device_token = ? AND status = 'used'").bind(token).first<{ code: string; expires_at: string }>();
        if (validDevice) {
          const isExpired = validDevice.expires_at && validDevice.expires_at < todayStr;
          if (!isExpired) {
            isAuthorized = true;
          }
        }
      }
    } catch (e) {}

    if (!isAuthorized) {
      const waMsg = encodeURIComponent("السلام عليكم، أرجو تزويدي بكود تفعيل تطبيق فصلي");
      const waUrl = "whatsapp://send?phone=" + INTL_NUM + "&text=" + waMsg;
      const lockPage = h(
        '[!DOCTYPE html][html lang="ar" dir="rtl"][head][meta charset="UTF-8"][meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0"][title]فصلي - تفعيل الدخول[/title]' +
        '[style]*{box-sizing:border-box;}body{font-family:system-ui,sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;background:#f8fafc;color:#1e293b;padding:20px;}.box{background:white;padding:32px 22px;border-radius:24px;box-shadow:0 10px 25px rgba(0,0,0,0.08);max-width:400px;width:100%;border:1px solid #e2e8f0;text-align:center;}h1{margin:8px 0;font-size:24px;}p{margin:0 0 18px;color:#64748b;font-size:16px;line-height:1.5;}input{width:100%;padding:15px;border:2px solid #cbd5e1;border-radius:14px;font-size:18px;text-align:center;margin-bottom:12px;outline:none;}.code-input{text-transform:uppercase;letter-spacing:2px;font-weight:bold;}button{width:100%;padding:16px;border:none;border-radius:14px;font-size:18px;font-weight:bold;color:white;background:#2563eb;cursor:pointer;margin-bottom:16px;}.contact-box{background:#f1f5f9;padding:16px;border-radius:16px;border:1px solid #e2e8f0;}.wa-btn{display:block;width:100%;padding:14px;background:#16a34a;color:white;text-decoration:none;border-radius:12px;font-size:17px;font-weight:bold;margin-top:10px;}.phone-num{display:inline-block;margin-top:8px;font-size:18px;font-weight:bold;color:#0f172a;text-decoration:none;direction:ltr;}[/style]' +
        CODE12_HEAD_ASSETS + '[/head]' +
        '[body]' + CODE12_TOP_BAR + '[div class="box"][div style="font-size:52px;"]🔐[/div][h1]الدخول بإذن الإدارة[/h1][p]يرجى كتابة اسمك الثلاثي وإدخال كود التفعيل لفتح تطبيق فصلي:[/p]' +
        loginError +
        '[form method="POST" action="/activate-device"][input type="text" name="teacher_name" placeholder="اسم الأستاذ الثلاثي" required][input type="text" name="access_code" class="code-input" placeholder="كود التفعيل (مثال: F-123456)" required][button type="submit"]تفعيل والدخول[/button][/form]' +
        '[div class="contact-box"][div style="font-size:14px;color:#475569;font-weight:bold;"]ليس لديك كود؟ تواصل مع الإدارة لطلب التفعيل:[/div]' +
        '[a href="' + waUrl + '" class="wa-btn"]💬 طلب الكود عبر واتساب[/a]' +
        '[a href="tel:' + LOCAL_NUM + '" class="phone-num"]📞 ' + LOCAL_NUM + '[/a][/div][/div][/body][/html]'
      );

      return new Response(lockPage, {
        status: 401,
        headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
      });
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
