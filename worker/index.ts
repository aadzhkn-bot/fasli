import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

const ADMIN_SECRET = "112233";

function h(str: string) {
  return str.replace(/\[/g, "\x3c").replace(/\]/g, "\x3e");
}

const worker = {
  async fetch(request: Request, env: Cloudflare.Env & { DB: D1Database }, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    const url = new URL(request.url);

    try {
      await env.DB.batch([
        env.DB.prepare("CREATE TABLE IF NOT EXISTS site_settings (key TEXT PRIMARY KEY, value TEXT)"),
        env.DB.prepare("CREATE TABLE IF NOT EXISTS access_codes (code TEXT PRIMARY KEY, status TEXT, device_token TEXT, created_at TEXT)")
      ]);
    } catch (e) {}

    if (url.pathname === "/admin") {
      let alertMsg = "";

      if (request.method === "POST") {
        const formData = await request.formData();
        const password = formData.get("password");
        const action = formData.get("action");

        if (password !== ADMIN_SECRET) {
          alertMsg = h('[div style="background:#fee2e2;color:#dc2626;padding:14px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]❌ كلمة سر الإدارة غير صحيحة[/div]');
        } else {
          if (action === "on" || action === "off") {
            await env.DB.prepare(
              "INSERT INTO site_settings (key, value) VALUES ('status', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
            ).bind(action).run();
            alertMsg = action === "off"
              ? h('[div style="background:#fef3c7;color:#d97706;padding:14px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]⛔ تم إيقاف المنصة بالكامل[/div]')
              : h('[div style="background:#dcfce7;color:#16a34a;padding:14px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]✅ تم تفعيل المنصة بنجاح[/div]');
          } else if (action === "generate_code") {
            const randomNum = Math.floor(100000 + Math.random() * 900000);
            const newCode = "F-" + randomNum;
            await env.DB.prepare(
              "INSERT INTO access_codes (code, status, device_token, created_at) VALUES (?, 'unused', '', datetime('now'))"
            ).bind(newCode).run();
            alertMsg = h('[div style="background:#dbeafe;color:#1e40af;padding:16px;border-radius:14px;margin-bottom:16px;border:1px solid #93c5fd;"][div style="font-size:15px;margin-bottom:6px;"]🎟️ كود الدخول الجديد (لجهاز واحد فقط):[/div][div style="font-size:26px;font-weight:900;letter-spacing:2px;user-select:all;background:white;padding:8px;border-radius:8px;"]' + newCode + '[/div][/div]');
          } else if (action === "revoke_all") {
            await env.DB.prepare("DELETE FROM access_codes").run();
            alertMsg = h('[div style="background:#fee2e2;color:#dc2626;padding:14px;border-radius:12px;margin-bottom:16px;font-weight:bold;"]🗑️ تم إلغاء جميع الأكواد وطرد كل المستخدمين[/div]');
          }
        }
      }

      let currentStatus = "مفعّلة (تعمل)";
      let statusColor = "#16a34a";
      let unusedCount = 0;
      let activeUsersCount = 0;
      try {
        const row = await env.DB.prepare("SELECT value FROM site_settings WHERE key = 'status'").first<{ value: string }>();
        if (row?.value === "off") { currentStatus = "متوقفة حالياً"; statusColor = "#dc2626"; }
        const uRes = await env.DB.prepare("SELECT COUNT(*) as c FROM access_codes WHERE status = 'unused'").first<{ c: number }>();
        const aRes = await env.DB.prepare("SELECT COUNT(*) as c FROM access_codes WHERE status = 'used'").first<{ c: number }>();
        unusedCount = uRes?.c || 0;
        activeUsersCount = aRes?.c || 0;
      } catch (e) {}

      const adminPage = h(
        '[!DOCTYPE html][html lang="ar" dir="rtl"][head][meta charset="UTF-8"][meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0"][title]إدارة فصلي[/title]' +
        '[style]*{box-sizing:border-box;}body{font-family:system-ui,sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;background:#f1f5f9;color:#1e293b;padding:16px;}.card{background:white;padding:28px 20px;border-radius:24px;box-shadow:0 12px 30px rgba(0,0,0,0.08);max-width:440px;width:100%;text-align:center;}h2{margin:0 0 12px;font-size:26px;}.stats{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:18px;}.badge{padding:6px 12px;border-radius:50px;font-size:14px;font-weight:bold;background:#f8fafc;border:1px solid #e2e8f0;}input{width:100%;padding:16px;border:2px solid #cbd5e1;border-radius:14px;font-size:18px;text-align:center;margin-bottom:14px;outline:none;}.btns{display:flex;gap:10px;margin-bottom:12px;}button{flex:1;padding:16px 10px;border:none;border-radius:14px;font-size:17px;font-weight:bold;color:white;cursor:pointer;}.btn-on{background:#16a34a;}.btn-off{background:#dc2626;}.btn-gen{background:#2563eb;width:100%;margin-bottom:10px;font-size:19px;}.btn-del{background:#64748b;width:100%;font-size:15px;padding:12px;}[/style][/head]' +
        '[body][div class="card"][h2]لوحة تحكم الإدارة[/h2][div class="stats"][span class="badge" style="color:' + statusColor + '"]الحالة: ' + currentStatus + '[/span][span class="badge" style="color:#2563eb"]أكواد جاهزة: ' + unusedCount + '[/span][span class="badge" style="color:#0f172a"]أجهزة مفعلة: ' + activeUsersCount + '[/span][/div]' +
        alertMsg +
        '[form method="POST"][input type="password" name="password" placeholder="أدخل كلمة سر الإدارة" required][button type="submit" name="action" value="generate_code" class="btn-gen"]🎟️ توليد كود لشخص جديد[/button][div class="btns"][button type="submit" name="action" value="on" class="btn-on"]✅ تشغيل[/button][button type="submit" name="action" value="off" class="btn-off"]⛔ إيقاف[/button][/div][button type="submit" name="action" value="revoke_all" class="btn-del" onclick="return confirm(\'تأكيد إلغاء جميع الأكواد؟\')"]🗑️ إلغاء جميع الأكواد وطرد الكل[/button][/form][/div][/body][/html]'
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
          '[style]body{font-family:system-ui,sans-serif;display:flex;justify-content:center;align-items:center;height:100vh;margin:0;background:#f8fafc;text-align:center;padding:20px;}.box{background:white;padding:40px 24px;border-radius:20px;box-shadow:0 10px 25px rgba(0,0,0,0.08);max-width:400px;width:100%;}[/style][/head]' +
          '[body][div class="box"][div style="font-size:60px;"]⛔[/div][h1 style="color:#dc2626;"]تم إيقاف المنصة[/h1][p style="color:#64748b;font-size:18px;"]عذراً، تطبيق فصلي متوقف حالياً من قبل الإدارة.[/p][/div][/body][/html]'
        );
        return new Response(offPage, {
          status: 503,
          headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" }
        });
      }
    } catch (e) {}

    let loginError = "";
    if (request.method === "POST" && url.pathname === "/activate-device") {
      const formData = await request.formData();
      const inputCode = formData.get("access_code")?.toString().trim().toUpperCase();

      if (inputCode) {
        const codeRecord = await env.DB.prepare("SELECT * FROM access_codes WHERE code = ?").bind(inputCode).first<{ code: string; status: string }>();
        if (codeRecord && codeRecord.status === "unused") {
          const deviceToken = crypto.randomUUID();
          await env.DB.prepare("UPDATE access_codes SET status = 'used', device_token = ? WHERE code = ?").bind(deviceToken, inputCode).run();

          return new Response(null, {
            status: 302,
            headers: {
              "Location": "/",
              "Set-Cookie": "fasli_device=" + deviceToken + "; Path=/; Max-Age=31536000; HttpOnly; SameSite=Lax",
            },
          });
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
        const validDevice = await env.DB.prepare("SELECT code FROM access_codes WHERE device_token = ? AND status = 'used'").bind(token).first();
        if (validDevice) {
          isAuthorized = true;
        }
      }
    } catch (e) {}

    if (!isAuthorized) {
      const waMsg = encodeURIComponent("السلام عليكم، أرجو تزويدي بكود تفعيل تطبيق فصلي");
      const waUrl = "https" + "://://whatsapp.com" + waMsg;
      const lockPage = h(
        '[!DOCTYPE html][html lang="ar" dir="rtl"][head][meta charset="UTF-8"][meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0"][title]فصلي - تفعيل الدخول[/title]' +
        '[style]*{box-sizing:border-box;}body{font-family:system-ui,sans-serif;display:flex;justify-content:center;align-items:center;min-height:100vh;margin:0;background:#f8fafc;color:#1e293b;padding:20px;}.box{background:white;padding:32px 22px;border-radius:24px;box-shadow:0 10px 25px rgba(0,0,0,0.08);max-width:400px;width:100%;border:1px solid #e2e8f0;text-align:center;}h1{margin:8px 0;font-size:24px;}p{margin:0 0 18px;color:#64748b;font-size:16px;line-height:1.5;}input{width:100%;padding:16px;border:2px solid #cbd5e1;border-radius:14px;font-size:20px;text-align:center;margin-bottom:14px;outline:none;text-transform:uppercase;letter-spacing:2px;}button{width:100%;padding:16px;border:none;border-radius:14px;font-size:18px;font-weight:bold;color:white;background:#2563eb;cursor:pointer;margin-bottom:16px;}.contact-box{background:#f1f5f9;padding:16px;border-radius:16px;border:1px solid #e2e8f0;}.wa-btn{display:block;width:100%;padding:14px;background:#16a34a;color:white;text-decoration:none;border-radius:12px;font-size:17px;font-weight:bold;margin-top:10px;}.phone-num{display:inline-block;margin-top:8px;font-size:18px;font-weight:bold;color:#0f172a;text-decoration:none;direction:ltr;}[/style][/head]' +
        '[body][div class="box"][div style="font-size:52px;"]🔐[/div][h1]الدخول بإذن الإدارة[/h1][p]يرجى إدخال كود التفعيل الخاص بك لفتح تطبيق فصلي:[/p]' +
        loginError +
        '[form method="POST" action="/activate-device"][input type="text" name="access_code" placeholder="مثال: F-123456" required][button type="submit"]تفعيل والدخول[/button][/form]' +
        '[div class="contact-box"][div style="font-size:14px;color:#475569;font-weight:bold;"]ليس لديك كود؟ تواصل مع الإدارة لطلب التفعيل:[/div]' +
        '[a href="' + waUrl + '" target="_blank" class="wa-btn"]💬 طلب الكود عبر واتساب[/a]' +
        '[a href="tel:07707853914" class="phone-num"]📞 07707853914[/a][/div][/div][/body][/html]'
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

    return runWithConnectorBinding(binding, () => handler.fetch(request, env, ctx));
  },
};

export default worker;
