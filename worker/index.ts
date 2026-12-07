import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

const ADMIN_SECRET = "112233";
const OWNER_SECRET = "998877";

function h(str: string) {
  return str.replace(/\[/g, "\x3c").replace(/\]/g, "\x3e");
}

const LOCAL_NUM = "07707853914";
const INTL_NUM = "9647707853914";
const WA_AD_MSG = encodeURIComponent("السلام عليكم مهندس علوش (شركة code 12)، تواصلت معك بخصوص تصميم وتطوير المواقع والتطبيقات");
const WA_AD_LINK = "https://wa.me" + INTL_NUM + "?text=" + WA_AD_MSG;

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

const CODE12_SINGLE_ITEM = '[div class="c12-item"][span class="c12-badge"]&lt;/&gt;[/span][span class="c12-text"]تصميم وتطوير [span class="c12-brand"]شركة code 12[/span] | [span class="c12-brand"]مهندس علوش[/span][/span][a href="' + WA_AD_LINK + '" target="_blank" class="c12-cta-wa"]💬 واتساب[/a][a href="tel:' + LOCAL_NUM + '" class="c12-cta-tel"]📞 ' + LOCAL_NUM + '[/a][/div]';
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
      return new Response(JSON.stringify({ id: "/smart-archive-code12", name: "نظام الأرشفة الإلكترونية", short_name: "الأرشفة", start_url: "/archive", scope: "/archive", display: "standalone", background_color: "#f1f5f9", theme_color: "#1e3a8a", icons: [{ src: "data:image/svg+xml," + iconSvg, sizes: "512x512", type: "image/svg+xml", purpose: "any" }] }), { headers: { "Content-Type": "application/manifest+json; charset=utf-8" } });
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

            const rowStyle = isFasli
              ? "background:#f5f3ff;border:1.5px solid #c4b5fd;border-right:5px solid #7c3aed;"
              : "background:#eff6ff;border:1.5px solid #bfdbfe;border-right:5px solid #2563eb;";
            const tagStyle = isFasli
              ? "background:#7c3aed;color:#ffffff;"
              : "background:#2563eb;color:#ffffff;";
            const codeColor = isFasli ? "#6d28d9" : "#1d4ed8";

            const tName = item.teacher_name ? ("👤 " + item.teacher_name) : "⏳ بانتظار التفعيل...";
            const expText = item.expires_at ? ("📅 " + item.expires_at) : "♾️ مفتوح";
            let stateLabel = item.status === "used" ? "🟢 مفعل" : (isPaused ? "🔴 متوقف" : "🔵 جاهز");
            if (isExpired) stateLabel = "⚠️ منتهي";

            const toggleAction = isPaused ? "resume_single" : "pause_single";
            const toggleText = isPaused ? "▶️" : "⛔";
            const toggleBg = isPaused ? "#16a34a" : "#d97706";

            return '[div class="code-row" data-app="' + appTypeAttr + '" style="' + rowStyle + '"]' +
              '[div style="text-align:right;"]' +
              '[div style="font-weight:bold;font-size:14px;margin-bottom:3px;"]' + tName + ' [span style="font-size:11px;padding:2px 8px;border-radius:6px;font-weight:bold;' + tagStyle + '"]' + appTag + '[/span][/div]' +
              '[div style="display:flex;align-items:center;gap:6px;margin:4px 0;"][strong style="font-size:16px;letter-spacing:1px;color:' + codeColor + ';"]' + item.code + '[/strong][button type="button" onclick="copyCodeText(\'' + item.code + '\',this)" style="background:white;color:' + codeColor + ';border:1px solid currentColor;padding:2px 8px;font-size:12px;border-radius:6px;flex:none;"]📋 نسخ[/button][/div]' +
              '[small style="font-size:11px;color:#475569;font-weight:600;"]' + stateLabel + ' | ' + expText + '[/small]' +
              '[/div]' +
              '[div style="display:flex;gap:4px;"]' +
              '[button type="submit" name="action" value="reset_device" data-code="' + item.code + '" onclick="document.getElementById(\'targetCodeInput\').value=this.dataset.code;return confirm(\'تصفير الجهاز؟\')" style="background:#0284c7;padding:8px;font-size:13px;border-radius:8px;"]🔄[/button]' +
              '[button type="submit" name="action" value="' + toggleAction + '" data-code="' + item.code + '" onclick="document.getElementById(\'targetCodeInput\').value=this.dataset.code" style="background:' + toggleBg + ';padding:8px;font-size:13px;border-radius:8px;"]' + toggleText + '[/button]' +
              '[button type="submit" name="action" value="delete_single" data-code="' + item.code + '" onclick="document.getElementById(\'targetCodeInput\').value=this.dataset.code;return confirm(\'حذف الكود؟\')" style="background:#ef4444;padding:8px;font-size:13px;border-radius:8px;"]🗑️[/button]' +
              '[/div][/div]';
          }).join("");
        } else {
          codesListHtml = '[p style="color:#94a3b8;font-size:14px;"]لا توجد أكواد حالياً[/p]';
        }
      } catch (e) {}

      const adminPage = h(
        '[!DOCTYPE html][html lang="ar" dir="rtl"][head][meta charset="UTF-8"][meta name="viewport" content="width=device-width,initial-scale=1"][title]إدارة فصلي والأرشفة[/title]' + ADMIN_PWA_TAG +
        '[style]*{box-sizing:border-box;}body{font-family:"Cairo",system-ui,sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;background:#f1f5f9;color:#1e293b;padding:16px;}.card{background:white;padding:24px 18px;border-radius:24px;box-shadow:0 12px 30px rgba(0,0,0,0.08);max-width:460px;width:100%;text-align:center;}.stats{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-bottom:16px;}.badge{padding:5px 10px;border-radius:50px;font-size:12px;font-weight:bold;background:#f8fafc;border:1px solid #e2e8f0;}input[type="password"],select{width:100%;padding:13px;border:2px solid #cbd5e1;border-radius:12px;font-size:15px;text-align:center;margin-bottom:10px;background:white;}.btns{display:flex;gap:8px;margin-bottom:10px;}button{flex:1;padding:14px 8px;border:none;border-radius:12px;font-size:15px;font-weight:bold;color:white;cursor:pointer;}.btn-on{background:#16a34a;}.btn-off{background:#dc2626;}.btn-del{background:#64748b;width:100%;font-size:14px;padding:11px;}.codes-box{margin-top:18px;border-top:1px solid #e2e8f0;padding-top:14px;}.code-row{display:flex;justify-content:space-between;align-items:center;padding:12px;border-radius:14px;margin-bottom:10px;}.filter-tabs{display:flex;gap:6px;margin-bottom:12px;}.tab-btn{padding:8px;font-size:13px;border-radius:10px;background:#e2e8f0;color:#334155;border:none;cursor:pointer;font-weight:bold;}.tab-btn.active{background:#0f172a;color:#ffffff;}[/style]' +
        '[script]function copyCodeText(txt,btn){navigator.clipboard.writeText(txt).then(function(){var old=btn.innerText;btn.innerText="✅ تم";setTimeout(function(){btn.innerText=old;},1500);});}function filterApps(type,btn){document.querySelectorAll(".tab-btn").forEach(function(b){b.classList.remove("active");});btn.classList.add("active");document.querySelectorAll(".code-row").forEach(function(row){if(type==="all"||row.dataset.app===type){row.style.display="flex";}else{row.style.display="none";}});}[/script]' +
        CODE12_HEAD_ASSETS + '[/head][body]' + CODE12_TOP_BAR + '[div class="card"][h2 style="margin:0 0 12px;"]لوحة إدارة فصلي والأرشفة[/h2]' +
        '[div class="stats"]' +
        '[span class="badge" style="color:' + statusColor + '"]' + currentStatus + '[/span]' +
        '[span class="badge" style="color:#7c3aed;background:#f5f3ff;border-color:#ddd6fe;"]🎓 فصلي: ' + fasliCount + '[/span]' +
        '[span class="badge" style="color:#2563eb;background:#eff6ff;border-color:#bfdbfe;"]🗂️ أرشفة: ' + archiveCount + '[/span]' +
        '[span class="badge"]جاهزة: ' + unusedCount + ' | مفعلة: ' + activeUsersCount + '[/span]' +
        '[/div]' + alertMsg +
        '[form method="POST"][input type="hidden" name="target_code" id="targetCodeInput"][input type="password" name="password" placeholder="كلمة سر الإدارة" required][select name="plan_type"][option value="monthly"]📅 شهري (30 يوم)[/option][option value="yearly"]📆 سنوي (365 يوم)[/option][option value="unlimited"]♾️ مفتوح (دائم)[/option][/select][div class="btns"][button type="submit" name="action" value="generate_fasli" style="background:#7c3aed;"]🎓 كود فصلي (F-)[/button][button type="submit" name="action" value="generate_code" style="background:#2563eb;"]🗂️ كود أرشفة (AR-)[/button][/div][div class="btns"][button type="submit" name="action" value="on" class="btn-on"]✅ تشغيل[/button][button type="submit" name="action" value="off" class="btn-off"]⛔ إيقاف[/button][/div][button type="submit" name="action" value="revoke_all" class="btn-del" onclick="return confirm(\'إلغاء جميع الأكواد؟\')"]🗑️ إلغاء الكل[/button]' +
        '[div class="codes-box"]' +
        '[div class="filter-tabs"][button type="button" class="tab-btn active" onclick="filterApps(\'all\',this)"]الكل (' + (fasliCount + archiveCount) + ')[/button][button type="button" class="tab-btn" onclick="filterApps(\'fasli\',this)" style="color:#6d28d9;"]🎓 فصلي (' + fasliCount + ')[/button][button type="button" class="tab-btn" onclick="filterApps(\'archive\',this)" style="color:#1d4ed8;"]🗂️ الأرشفة (' + archiveCount + ')[/button][/div]' +
        codesListHtml + '[/div][/form][/div][/body][/html]'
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
      const waUrl = "https://wa.me" + INTL_NUM + "?text=" + encodeURIComponent("السلام عليكم، أرجو تزويدي بكود تفعيل من الإدارة");
      const lockPage = h(
        '[!DOCTYPE html][html lang="ar" dir="rtl"][head][meta charset="UTF-8"][meta name="viewport" content="width=device-width,initial-scale=1"][title]الدخول بإذن الإدارة[/title]' +
        '[style]*{box-sizing:border-box;}body{font-family:"Cairo",system-ui,sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;background:radial-gradient(circle at top,#1e3a8a,#090d16);color:#f8fafc;padding:20px;}.box{background:rgba(30,41,59,0.85);backdrop-filter:blur(16px);padding:32px 22px;border-radius:24px;box-shadow:0 20px 40px rgba(0,0,0,0.4);max-width:400px;width:100%;border:1px solid rgba(255,255,255,0.12);text-align:center;}input{width:100%;padding:14px;border:1.5px solid #475569;background:#0f172a;color:white;border-radius:12px;font-size:16px;text-align:center;margin-bottom:12px;}button{width:100%;padding:15px;border:none;border-radius:12px;font-size:17px;font-weight:bold;color:white;background:linear-gradient(135deg,#2563eb,#1d4ed8);cursor:pointer;margin-bottom:14px;}.wa-btn{display:block;padding:12px;background:#16a34a;color:white;text-decoration:none;border-radius:12px;font-weight:bold;margin-top:8px;}[/style]' +
        CODE12_HEAD_ASSETS + '[/head][body]' + CODE12_TOP_BAR + '[div class="box"][div style="font-size:50px;"]🔐[/div][h1 style="font-size:22px;margin:8px 0;"]الدخول بإذن الإدارة[/h1][p style="color:#94a3b8;font-size:14px;margin-bottom:16px;"]أدخل اسمك وكود التفعيل (فصلي أو الأرشفة):[/p]' + loginError +
        '[form method="POST" action="/activate-device"][input type="text" name="teacher_name" placeholder="الاسم الكامل" required][input type="text" name="access_code" placeholder="كود التفعيل (F- أو AR-)" style="text-transform:uppercase;letter-spacing:2px;font-weight:bold;" required][button type="submit"]تفعيل والدخول ←[/button][/form]' +
        '[a href="' + waUrl + '" target="_blank" class="wa-btn"]💬 طلب كود عبر واتساب[/a][/div][/body][/html]'
      );
      return new Response(lockPage, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
    }
    if (url.pathname === "/archive") {
      const archiveHead = h(
        '[!DOCTYPE html][html lang="ar" dir="rtl"][head]' +
        '[meta charset="UTF-8"][meta name="viewport" content="width=device-width,initial-scale=1"]' +
        '[title]نظام الأرشفة الإلكترونية[/title]' +
        '[link rel="manifest" href="/archive-manifest.json"]' +
        '[meta name="theme-color" content="#1e3a8a"]' +
        '[style id="code12-force-light"]' +
        ':root{color-scheme:light only !important;}' +
        '*{box-sizing:border-box !important;margin:0;padding:0;font-family:"Cairo",system-ui,sans-serif !important;}' +
        'html,body{min-height:100vh !important;background:#f1f5f9 !important;background-image:none !important;color:#1e293b !important;padding-bottom:40px !important;direction:rtl !important;}' +
        '.top-nav{background:linear-gradient(135deg,#1e3a8a,#1d4ed8) !important;color:#fff !important;padding:18px 16px !important;box-shadow:0 4px 12px rgba(0,0,0,0.1) !important;position:sticky !important;top:52px !important;z-index:90 !important;border-radius:0 0 20px 20px !important;}' +
        '.nav-inner{max-width:1100px;margin:0 auto;display:flex;justify-content:space-between;align-items:center;gap:10px;}' +
        '.top-nav h1,.top-nav span{color:#ffffff !important;}' +
        '.badge-pill{background:rgba(255,255,255,0.2) !important;color:#fff !important;padding:6px 14px !important;border-radius:50px !important;font-size:12px !important;font-weight:bold !important;text-decoration:none !important;}' +
        '.install-btn{background:#10b981 !important;color:#fff !important;padding:6px 14px !important;border-radius:50px !important;font-size:12px !important;font-weight:bold !important;border:none !important;cursor:pointer !important;}' +
        'main{max-width:1100px !important;margin:20px auto !important;padding:0 14px !important;display:grid !important;grid-template-columns:1fr !important;gap:18px !important;}' +
        '@media(min-width:900px){main{grid-template-columns:380px 1fr !important;align-items:start !important;}}' +
        '.white-card{background:#ffffff !important;background-image:none !important;color:#1e293b !important;border-radius:20px !important;padding:20px !important;box-shadow:0 4px 15px rgba(0,0,0,0.05) !important;border:1px solid #e2e8f0 !important;margin-bottom:16px !important;}' +
        '.sec-title{font-size:17px !important;font-weight:800 !important;color:#1e3a8a !important;margin-bottom:16px !important;padding-bottom:10px !important;border-bottom:1px solid #e2e8f0 !important;display:flex !important;justify-content:space-between !important;align-items:center !important;}' +
        '.field-group{margin-bottom:14px !important;width:100% !important;}' +
        '.row-2{display:grid !important;grid-template-columns:1fr !important;gap:12px !important;margin-bottom:14px !important;}' +
        '@media(min-width:480px){.row-2{grid-template-columns:1fr 1fr !important;}}' +
        'label{display:block !important;font-size:13px !important;font-weight:700 !important;color:#334155 !important;margin-bottom:6px !important;text-align:right !important;}' +
        'input[type="text"],input[type="search"],input[type="date"],select{display:block !important;width:100% !important;max-width:100% !important;height:48px !important;padding:0 14px !important;margin:0 !important;border:1.5px solid #cbd5e1 !important;border-radius:12px !important;font-size:14px !important;color:#0f172a !important;background:#ffffff !important;float:none !important;position:static !important;}' +
        'input:focus,select:focus{outline:none !important;border-color:#2563eb !important;box-shadow:0 0 0 3px rgba(37,99,235,0.1) !important;}' +
        'input[type="file"]{display:block !important;width:100% !important;padding:14px !important;background:#f8fafc !important;border:1.5px dashed #94a3b8 !important;border-radius:12px !important;font-size:13px !important;color:#475569 !important;}' +
        'input[type="file"]::file-selector-button{background:#2563eb !important;color:white !important;border:none !important;padding:8px 14px !important;border-radius:8px !important;font-weight:700 !important;margin-left:10px !important;cursor:pointer !important;}' +
        '.primary-btn,.search-btn{display:flex !important;align-items:center !important;justify-content:center !important;width:100% !important;height:50px !important;background:#1d4ed8 !important;color:#ffffff !important;font-size:16px !important;font-weight:800 !important;border:none !important;border-radius:12px !important;cursor:pointer !important;margin-top:8px !important;}' +
        '.search-box{display:flex !important;flex-direction:column !important;gap:12px !important;width:100% !important;}' +
        '@media(min-width:640px){.search-box{flex-direction:row !important;}.search-btn{width:auto !important;padding:0 24px !important;margin-top:0 !important;}}' +
        '.count-pill{background:#dbeafe !important;color:#1d4ed8 !important;padding:4px 12px !important;border-radius:50px !important;font-size:12px !important;font-weight:bold !important;}' +
        '#documentsList > div{background:#f8fafc !important;border:1px solid #e2e8f0 !important;border-radius:14px !important;padding:14px !important;margin-bottom:10px !important;color:#1e293b !important;}' +
        '[/style]' + CODE12_HEAD_ASSETS + '[/head]'
      );
      const archiveBody = h(
        '[body]' + CODE12_TOP_BAR +
        '[nav class="top-nav"][div class="nav-inner"][div style="display:flex;align-items:center;gap:10px;"][span style="font-size:26px;"]🗂️[/span][div][h1 style="font-size:17px;font-weight:900;"]نظام الأرشفة الإلكترونية[/h1][/div][/div][div style="display:flex;align-items:center;gap:6px;"][button type="button" id="installAppBtn" style="display:none;" class="install-btn"]📲 تثبيت[/button][a href="/" class="badge-pill"]🎓 فصلي[/a][/div][/div][/nav]' +
        '[main]' +
        '[section class="white-card"][h2 class="sec-title"]📥 أرشفة وثيقة جديدة[/h2]' +
        '[form id="archiveForm"]' +
        '[div class="field-group"][label]عنوان الوثيقة / الموضوع *[/label][input type="text" id="docTitle" required placeholder="مثال: كتاب رسمي بخصوص الصيانة"][/div]' +
        '[div class="row-2"][div][label]رقم الصادر/الوارد *[/label][input type="text" id="docRef" required placeholder="مثال: 1045/أ"][/div][div][label]تاريخ الوثيقة *[/label][input type="date" id="docDate" required][/div][/div]' +
        '[div class="field-group"][label]القسم / الإدارة *[/label][select id="docDept"][option value="الإدارة العامة"]الإدارة العامة[/option][option value="الموارد البشرية"]الموارد البشرية[/option][option value="الحسابات والمالية"]الحسابات والمالية[/option][option value="الشؤون القانونية"]الشؤون القانونية[/option][option value="تقنية المعلومات"]تقنية المعلومات[/option][/select][/div]' +
        '[div class="field-group"][label]الملف (PDF أو صورة من الكاميرا) *[/label][input type="file" id="docFile" accept="image/*,.pdf" capture="environment" required][p style="font-size:11px;color:#64748b;margin-top:6px;"]على الموبايل: يمكنك التصوير مباشرة بالكاميرا أو اختيار ملف.[/p][/div]' +
        '[button type="submit" class="primary-btn"]حفظ في الأرشيف[/button]' +
        '[/form][/section]' +
        '[section]' +
        '[div class="white-card"][div class="search-box"][input type="text" id="searchInput" placeholder="اكتب عنوان أو رقم الوثيقة ثم اضغط موافق..."][select id="filterDept"][option value=""]كل الأقسام[/option][option value="الإدارة العامة"]الإدارة العامة[/option][option value="الموارد البشرية"]الموارد البشرية[/option][option value="الحسابات والمالية"]الحسابات والمالية[/option][option value="الشؤون القانونية"]الشؤون القانونية[/option][option value="تقنية المعلومات"]تقنية المعلومات[/option][/select][button type="button" id="searchBtn" class="search-btn"]موافق[/button][/div][/div]' +
        '[div class="white-card"][h2 class="sec-title"][span]الوثائق المؤرشفة[/span][span id="docCount" class="count-pill"]0 وثيقة[/span][/h2][div id="documentsList"][/div][/div]' +
        '[/section][/main]' +
        '[script]setInterval(function(){document.documentElement.style.background="#f1f5f9";document.body.style.background="#f1f5f9";document.body.style.color="#1e293b";},300);let deferredPrompt;const installBtn=document.getElementById("installAppBtn");window.addEventListener("beforeinstallprompt",(e)=>{e.preventDefault();deferredPrompt=e;installBtn.style.display="inline-block";});installBtn.addEventListener("click",async()=>{if(!deferredPrompt)return;deferredPrompt.prompt();const{outcome}=await deferredPrompt.userChoice;if(outcome==="accepted")installBtn.style.display="none";deferredPrompt=null;});[/script]' +
        '[script type="module" src="/app.js"][/script][/body][/html]'
      );

      return new Response(archiveHead + archiveBody, {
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
