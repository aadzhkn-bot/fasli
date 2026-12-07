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
  '.c12-marquee{display:flex;width:max-content;direction:ltr;animation:c12-scroll 22s linear infinite;align-items:center;}' +
  '@keyframes c12-scroll{0%{transform:translateX(-50%);}100%{transform:translateX(0%);}}' +
  '.c12-item{display:inline-flex;align-items:center;gap:11px;padding:0 30px;white-space:nowrap;direction:rtl;}' +
  '.c12-badge{background:rgba(251,191,36,0.16);border:1.5px solid #fbbf24;color:#fbbf24;padding:3px 9px;border-radius:8px;font-family:monospace;font-size:14px;font-weight:900;}' +
  '.c12-text{font-size:16px;font-weight:800;color:#f8fafc;}' +
  '.c12-brand{font-size:17px;font-weight:900;color:#fde047;padding:0 4px;}' +
  '.c12-cta-wa{background:#059669;color:#fff !important;text-decoration:none;font-size:13px;font-weight:900;padding:5px 13px;border-radius:50px;}' +
  '.c12-cta-tel{background:#d97706;color:#fff !important;text-decoration:none;font-size:13px;font-weight:900;padding:5px 13px;border-radius:50px;direction:ltr;}' +
  'body{padding-top:60px !important;}' +
  '@media(max-width:480px){.c12-banner{height:52px;}body{padding-top:56px !important;}}' +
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
      const iconSvg = encodeURIComponent('<svg xmlns="http://w3.org" viewBox="0 0 512 512"><rect width="512" height="512" rx="115" fill="#1e3a8a"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="240" fill="#38bdf8">🗂️</text></svg>');
      return new Response(JSON.stringify({ id: "/smart-archive-code12", name: "نظام الأرشفة الإلكترونية", short_name: "الأرشفة", start_url: "/archive", scope: "/archive", display: "standalone", background_color: "#0f172a", theme_color: "#0f172a", icons: [{ src: "data:image/svg+xml," + iconSvg, sizes: "512x512", type: "image/svg+xml", purpose: "any" }] }), { headers: { "Content-Type": "application/manifest+json; charset=utf-8" } });
    }

    if (url.pathname === "/admin-manifest.json") {
      const iconSvg = encodeURIComponent('<svg xmlns="http://w3.org" viewBox="0 0 512 512"><rect width="512" height="512" rx="110" fill="#1e40af"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="240" fill="#ffffff">⚙️</text></svg>');
      return new Response(JSON.stringify({ id: "/admin-app-code12", name: "إدارة فصلي والأرشفة", short_name: "الإدارة", start_url: "/admin", scope: "/admin", display: "standalone", background_color: "#f1f5f9", theme_color: "#2563eb", icons: [{ src: "data:image/svg+xml," + iconSvg, sizes: "512x512", type: "image/svg+xml", purpose: "any" }] }), { headers: { "Content-Type": "application/manifest+json; charset=utf-8" } });
    }

    if (url.pathname === "/owner-manifest.json") {
      const iconSvg = encodeURIComponent('<svg xmlns="http://w3.org" viewBox="0 0 512 512"><rect width="512" height="512" rx="110" fill="#0f172a"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" font-size="240" fill="#fbbf24">👑</text></svg>');
      return new Response(JSON.stringify({ id: "/owner-app-code12", name: "المالك الأعلى", short_name: "المالك", start_url: "/owner", scope: "/owner", display: "standalone", background_color: "#0f172a", theme_color: "#0f172a", icons: [{ src: "data:image/svg+xml," + iconSvg, sizes: "512x512", type: "image/svg+xml", purpose: "any" }] }), { headers: { "Content-Type": "application/manifest+json; charset=utf-8" } });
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
            const isExpired = item.expires_at && item.expires_at < todayStr;
            const isPaused = item.status === "paused";
            const appTag = item.code.startsWith("F-") ? "🎓 فصلي" : "🗂️ أرشفة";
            const tName = item.teacher_name ? ("👤 " + item.teacher_name) : "⏳ بانتظار التفعيل...";
            const expText = item.expires_at ? ("📅 " + item.expires_at) : "♾️ مفتوح";
            let stateLabel = item.status === "used" ? "🟢 مفعل" : (isPaused ? "🔴 متوقف" : "🔵 جاهز");
            if (isExpired) stateLabel = "⚠️ منتهي";

            const toggleAction = isPaused ? "resume_single" : "pause_single";
            const toggleText = isPaused ? "▶️" : "⛔";
            const toggleBg = isPaused ? "#16a34a" : "#d97706";

            return '[div class="code-row"][div style="text-align:right;"][div style="font-weight:bold;font-size:14px;"]' + tName + ' [span style="font-size:11px;background:#e2e8f0;padding:2px 6px;border-radius:6px;"]' + appTag + '[/span][/div][div style="display:flex;align-items:center;gap:6px;margin:3px 0;"][strong style="font-size:15px;color:#2563eb;"]' + item.code + '[/strong][button type="button" onclick="copyCodeText(\'' + item.code + '\',this)" style="background:#e0e7ff;color:#1d4ed8;padding:3px 8px;font-size:12px;border-radius:6px;flex:none;"]📋 نسخ[/button][/div][small style="font-size:11px;color:#64748b;"]' + stateLabel + ' | ' + expText + '[/small][/div][div style="display:flex;gap:4px;"][button type="submit" name="action" value="reset_device" data-code="' + item.code + '" onclick="document.getElementById(\'targetCodeInput\').value=this.dataset.code;return confirm(\'تصفير الجهاز؟\')" style="background:#0284c7;padding:8px;font-size:13px;border-radius:8px;"]🔄[/button][button type="submit" name="action" value="' + toggleAction + '" data-code="' + item.code + '" onclick="document.getElementById(\'targetCodeInput\').value=this.dataset.code" style="background:' + toggleBg + ';padding:8px;font-size:13px;border-radius:8px;"]' + toggleText + '[/button][button type="submit" name="action" value="delete_single" data-code="' + item.code + '" onclick="document.getElementById(\'targetCodeInput\').value=this.dataset.code;return confirm(\'حذف الكود؟\')" style="background:#ef4444;padding:8px;font-size:13px;border-radius:8px;"]🗑️[/button][/div][/div]';
          }).join("");
        } else {
          codesListHtml = '[p style="color:#94a3b8;font-size:14px;"]لا توجد أكواد حالياً[/p]';
        }
      } catch (e) {}

      const adminPage = h(
        '[!DOCTYPE html][html lang="ar" dir="rtl"][head][meta charset="UTF-8"][meta name="viewport" content="width=device-width,initial-scale=1"][title]إدارة فصلي والأرشفة[/title]' + ADMIN_PWA_TAG +
        '[style]*{box-sizing:border-box;}body{font-family:"Cairo",system-ui,sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;background:#f1f5f9;color:#1e293b;padding:16px;}.card{background:white;padding:24px 18px;border-radius:24px;box-shadow:0 12px 30px rgba(0,0,0,0.08);max-width:440px;width:100%;text-align:center;}.stats{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-bottom:16px;}.badge{padding:5px 10px;border-radius:50px;font-size:12px;font-weight:bold;background:#f8fafc;border:1px solid #e2e8f0;}input[type="password"],select{width:100%;padding:13px;border:2px solid #cbd5e1;border-radius:12px;font-size:15px;text-align:center;margin-bottom:10px;background:white;}.btns{display:flex;gap:8px;margin-bottom:10px;}button{flex:1;padding:14px 8px;border:none;border-radius:12px;font-size:15px;font-weight:bold;color:white;cursor:pointer;}.btn-on{background:#16a34a;}.btn-off{background:#dc2626;}.btn-del{background:#64748b;width:100%;font-size:14px;padding:11px;}.codes-box{margin-top:18px;border-top:1px solid #e2e8f0;padding-top:12px;}.code-row{display:flex;justify-content:space-between;align-items:center;background:#f8fafc;border:1px solid #e2e8f0;padding:10px;border-radius:12px;margin-bottom:8px;}[/style]' +
        '[script]function copyCodeText(txt,btn){navigator.clipboard.writeText(txt).then(function(){var old=btn.innerText;btn.innerText="✅ تم";setTimeout(function(){btn.innerText=old;},1500);});}[/script]' +
        CODE12_HEAD_ASSETS + '[/head][body]' + CODE12_TOP_BAR + '[div class="card"][h2 style="margin:0 0 12px;"]لوحة إدارة فصلي والأرشفة[/h2][div class="stats"][span class="badge" style="color:' + statusColor + '"]' + currentStatus + '[/span][span class="badge" style="color:#2563eb"]جاهزة: ' + unusedCount + '[/span][span class="badge"]مفعلة: ' + activeUsersCount + '[/span][/div]' + alertMsg +
        '[form method="POST"][input type="hidden" name="target_code" id="targetCodeInput"][input type="password" name="password" placeholder="كلمة سر الإدارة" required][select name="plan_type"][option value="monthly"]📅 شهري (30 يوم)[/option][option value="yearly"]📆 سنوي (365 يوم)[/option][option value="unlimited"]♾️ مفتوح (دائم)[/option][/select][div class="btns"][button type="submit" name="action" value="generate_fasli" style="background:#7c3aed;"]🎓 كود فصلي (F-)[/button][button type="submit" name="action" value="generate_code" style="background:#2563eb;"]🗂️ كود أرشفة (AR-)[/button][/div][div class="btns"][button type="submit" name="action" value="on" class="btn-on"]✅ تشغيل[/button][button type="submit" name="action" value="off" class="btn-off"]⛔ إيقاف[/button][/div][button type="submit" name="action" value="revoke_all" class="btn-del" onclick="return confirm(\'إلغاء جميع الأكواد؟\')"]🗑️ إلغاء الكل[/button][div class="codes-box"]' + codesListHtml + '[/div][/form][/div][/body][/html]'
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
        '[form method="POST" action="/activate-device"][input type="text" name="teacher_name" placeholder="الاسم الكامل" required][input type="text" name="access_code" placeholder="كود التفعيل (F- أو AR-)" style="text-transform:uppercase;letter-spacing:2px;font-weight:bold;" required][button type="submit"]تفعيل والدخول[/button][/form]' +
        '[div style="background:rgba(15,23,42,0.6);padding:14px;border-radius:14px;font-size:13px;color:#cbd5e1;"]لطلب كود تفعيل جديد:[a href="' + waUrl + '" class="wa-btn"]💬 تواصل عبر واتساب[/a][/div][/div][/body][/html]'
      );
      return new Response(lockPage, { status: 401, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }

    if (url.pathname === "/archive") {
      const archiveHtml = h(
        '[!DOCTYPE html][html lang="ar" dir="rtl"][head][meta charset="UTF-8"][meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"]' +
        '[title]نظام الأرشفة الإلكترونية الذكي | code 12[/title]' +
        '[link rel="manifest" href="/archive-manifest.json"][meta name="theme-color" content="#0f172a"][meta name="apple-mobile-web-app-capable" content="yes"]' +
        '[script]if("serviceWorker" in navigator){navigator.serviceWorker.register("/panel-sw.js");}[/script]' +
        '[style]' +
        '*{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent;}' +
        'body{font-family:"Cairo",system-ui,sans-serif;min-height:100vh;background:linear-gradient(135deg,#0f172a 0%,#1e1b4b 50%,#0f172a 100%);color:#f8fafc;padding-bottom:40px;}' +
        '.glass-nav{background:rgba(15,23,42,0.92);backdrop-filter:blur(12px);border-bottom:1px solid rgba(255,255,255,0.12);padding:14px 16px;position:sticky;top:56px;z-index:90;}' +
        '.nav-inner{max-width:1100px;margin:0 auto;display:flex;justify-content:space-between;align-items:center;gap:10px;}' +
        '.logo-box{width:42px;height:42px;background:linear-gradient(135deg,#2563eb,#7c3aed);border-radius:12px;display:inline-flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0;}' +
        '.install-btn{background:#10b981;color:#fff;font-size:12px;font-weight:800;padding:7px 12px;border-radius:50px;border:none;cursor:pointer;}' +
        '.fasli-btn{background:rgba(255,255,255,0.12);color:#fff;text-decoration:none;font-size:12px;font-weight:800;padding:7px 12px;border-radius:50px;}' +
        'main{max-width:1100px;margin:20px auto;padding:0 14px;display:grid;grid-template-columns:1fr;gap:20px;}' +
        '@media(min-width:900px){main{grid-template-columns:380px 1fr;align-items:start;}}' +
        '.glass-card{background:rgba(30,41,59,0.88);border:1px solid rgba(255,255,255,0.12);border-radius:20px;padding:20px;box-shadow:0 10px 30px rgba(0,0,0,0.3);margin-bottom:16px;}' +
        '.sec-title{font-size:18px;font-weight:800;color:#fff;margin-bottom:16px;padding-bottom:10px;border-bottom:1px solid rgba(255,255,255,0.1);display:flex;justify-content:space-between;align-items:center;}' +
        '.field-group{margin-bottom:14px;}' +
        '.row-2{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;}' +
        'label{display:block;font-size:13px;font-weight:700;color:#cbd5e1;margin-bottom:6px;}' +
        'input[type="text"],input[type="date"],select{width:100%;height:46px;padding:0 14px;border:1.5px solid #475569;border-radius:12px;font-family:inherit;font-size:14px;color:#fff;background:#0f172a;}' +
        'input[type="file"]{width:100%;padding:12px;background:rgba(37,99,235,0.15);border:1.5px dashed #38bdf8;border-radius:12px;font-size:13px;color:#bae6fd;}' +
        'input[type="file"]::file-selector-button{background:#2563eb;color:white;border:none;padding:7px 14px;border-radius:8px;font-weight:700;margin-left:10px;}' +
        '.primary-btn{width:100%;height:50px;background:linear-gradient(135deg,#2563eb,#7c3aed);color:#fff;font-size:16px;font-weight:800;border:none;border-radius:14px;cursor:pointer;margin-top:6px;}' +
        '.search-box{display:flex;flex-direction:column;gap:10px;}' +
        '@media(min-width:640px){.search-box{flex-direction:row;}}' +
        '.search-btn{height:46px;padding:0 20px;background:#0284c7;color:#fff;font-weight:800;border:none;border-radius:12px;cursor:pointer;white-space:nowrap;}' +
        '.count-pill{background:rgba(56,189,248,0.2);color:#7dd3fc;padding:4px 12px;border-radius:50px;font-size:12px;}' +
        '#documentsList > div{background:#0f172a;border:1px solid #334155;border-radius:14px;padding:14px;margin-bottom:10px;display:flex;flex-direction:column;gap:10px;}' +
        '#documentsList button{padding:8px 12px;border:none;border-radius:8px;color:#fff;font-size:12px;font-weight:bold;cursor:pointer;margin-left:5px;margin-top:5px;}' +
        '.view-btn{background:#059669;}.qr-btn{background:#0d9488;}.download-btn{background:#2563eb;}.print-btn{background:#7c3aed;}.delete-btn{background:#dc2626;}' +
        '@media(max-width:480px){.glass-nav{top:52px;}}' +
        '[/style]' + CODE12_HEAD_ASSETS + '[/head]' +
        '[body]' + CODE12_TOP_BAR +
        '[nav class="glass-nav"][div class="nav-inner"][div style="display:flex;align-items:center;gap:10px;"][div class="logo-box"]🗂️[/div][div][h1 style="font-size:17px;font-weight:900;color:#fff;"]الأرشفة الإلكترونية الذكية[/h1][p style="font-size:11px;color:#38bdf8;"]إدارة وحفظ الوثائق السحابية[/p][/div][/div][div style="display:flex;align-items:center;gap:6px;"][button type="button" id="installAppBtn" style="display:none;" class="install-btn"]📲 تثبيت[/button][a href="/" class="fasli-btn"]🎓 فصلي[/a][/div][/div][/nav]'
      );
      const archiveBodyAndScript = h(
        '[main]' +
        '[section class="glass-card"][h2 class="sec-title"]📥 أرشفة وثيقة جديدة[/h2]' +
        '[form id="archiveForm"]' +
        '[div class="field-group"][label]عنوان الوثيقة / الموضوع *[/label][input type="text" id="docTitle" required placeholder="مثال: كتاب رسمي بخصوص الصيانة"][/div]' +
        '[div class="row-2"][div][label]رقم الصادر/الوارد *[/label][input type="text" id="docRef" required placeholder="مثال: 1045/أ"][/div][div][label]تاريخ الوثيقة *[/label][input type="date" id="docDate" required][/div][/div]' +
        '[div class="field-group"][label]القسم / الإدارة *[/label][select id="docDept"][option value="الإدارة العامة"]الإدارة العامة[/option][option value="الموارد البشرية"]الموارد البشرية[/option][option value="الحسابات والمالية"]الحسابات والمالية[/option][option value="الشؤون القانونية"]الشؤون القانونية[/option][option value="تقنية المعلومات"]تقنية المعلومات[/option][/select][/div]' +
        '[div class="field-group"][label]الملف (PDF أو صورة من الكاميرا) *[/label][input type="file" id="docFile" accept="image/*,.pdf" capture="environment" required][p style="font-size:11px;color:#94a3b8;margin-top:5px;"]على الموبايل: يمكنك التصوير مباشرة بالكاميرا أو اختيار ملف.[/p][/div]' +
        '[button type="submit" class="primary-btn"]💾 حفظ في الأرشيف السحابي[/button]' +
        '[/form][/section]' +
        '[section]' +
        '[div class="glass-card"][div class="search-box"][input type="text" id="searchInput" placeholder="اكتب عنوان أو رقم الوثيقة ثم اضغط موافق..."][select id="filterDept"][option value=""]كل الأقسام[/option][option value="الإدارة العامة"]الإدارة العامة[/option][option value="الموارد البشرية"]الموارد البشرية[/option][option value="الحسابات والمالية"]الحسابات والمالية[/option][option value="الشؤون القانونية"]الشؤون القانونية[/option][option value="تقنية المعلومات"]تقنية المعلومات[/option][/select][button type="button" id="searchBtn" class="search-btn"]🔍 موافق[/button][/div][/div]' +
        '[div class="glass-card"][h2 class="sec-title"][span]📚 الوثائق المؤرشفة[/span][span id="docCount" class="count-pill"]0 وثيقة[/span][/h2][div id="documentsList"][/div][/div]' +
        '[/section][/main]' +
        '[script]let deferredPrompt;const installBtn=document.getElementById("installAppBtn");window.addEventListener("beforeinstallprompt",(e)=>{e.preventDefault();deferredPrompt=e;installBtn.style.display="inline-block";});installBtn.addEventListener("click",async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();const{outcome}=await deferredPrompt.userChoice;if(outcome==="accepted")installBtn.style.display="none";deferredPrompt=null;});[/script]' +
        '[script type="module" src="/app.js"][/script][/body][/html]'
      );

      return new Response(archiveHtml + archiveBodyAndScript, {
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
