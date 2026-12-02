59import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

const ADMIN_SECRET = "112233";

const worker = {
  async fetch(request: Request, env: Cloudflare.Env & { DB: D1Database }, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    const url = new URL(request.url);

    // إنشاء الجدول تلقائياً إذا لم يكن موجوداً
    try {
      await env.DB.prepare(
        "CREATE TABLE IF NOT EXISTS site_settings (key TEXT PRIMARY KEY, value TEXT)"
      ).run();
    } catch (e) {}

    // صفحة لوحة التحكم الخاصة بكلمة سر
    if (url.pathname === "/admin") {
      let alertMsg = "";

      if (request.method === "POST") {
        const formData = await request.formData();
        const password = formData.get("password");
        const action = formData.get("action");

        if (password !== ADMIN_SECRET) {
          alertMsg = `<div style="background:#fee2e2;color:#dc2626;padding:12px;border-radius:10px;margin-bottom:15px;font-weight:bold;">❌ كلمة السر غير صحيحة</div>`;
        } else if (action === "on" || action === "off") {
          await env.DB.prepare(
            "INSERT INTO site_settings (key, value) VALUES ('status', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
          ).bind(action).run();

          alertMsg = action === "off"
            ? `<div style="background:#fef3c7;color:#d97706;padding:12px;border-radius:10px;margin-bottom:15px;font-weight:bold;">⛔ تم إيقاف المنصة بنجاح</div>`
            : `<div style="background:#dcfce7;color:#16a34a;padding:12px;border-radius:10px;margin-bottom:15px;font-weight:bold;">✅ تم تفعيل المنصة بنجاح</div>`;
        }
      }

      // قراءة الحالة الحالية لعرضها في اللوحة
      let currentStatus = "مفعّلة (تعمل)";
      let statusColor = "#16a34a";
      try {
        const row = await env.DB.prepare("SELECT value FROM site_settings WHERE key = 'status'").first<{ value: string }>();
        if (row?.value === "off") {
          currentStatus = "متوقفة حالياً";
          statusColor = "#dc2626";
        }
      } catch (e) {}

      return new Response(
        `<!DOCTYPE html>
        <html lang="ar" dir="rtl">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>لوحة تحكم فصلي</title>
          <style>
            body { font-family: system-ui, sans-serif; display: flex; justify-content: center; align-items: center; min-height: 100vh; margin: 0; background: #f1f5f9; color: #1e293b; padding: 20px; }
            .card { background: white; padding: 30px; border-radius: 20px; box-shadow: 0 10px 25px rgba(0,0,0,0.08); max-width: 380px; width: 100%; text-align: center; }
            h2 { margin: 0 0 10px; font-size: 22px; }
            .status { display: inline-block; padding: 6px 14px; border-radius: 20px; font-size: 14px; font-weight: bold; background: #f8fafc; border: 1px solid #e2e8f0; margin-bottom: 20px; color: ${statusColor}; }
            input { width: 100%; padding: 12px; border: 1px solid #cbd5e1; border-radius: 12px; font-size: 16px; text-align: center; margin-bottom: 16px; box-sizing: border-box; }
            .btns { display: flex; gap: 10px; }
            button { flex: 1; padding: 14px; border: none; border-radius: 12px; font-size: 16px; font-weight: bold; color: white; cursor: pointer; }
            .btn-on { background: #16a34a; }
            .btn-off { background: #dc2626; }
          </style>
        </head>
        <body>
          <div class="card">
            <h2>لوحة تحكم الإدارة</h2>
            <div class="status">الحالة الحالية: ${currentStatus}</div>
            ${alertMsg}
            <form method="POST">
              <input type="password" name="password" placeholder="أدخل كلمة السر" required>
              <div class="btns">
                <button type="submit" name="action" value="on" class="btn-on">✅ تشغيل</button>
                <button type="submit" name="action" value="off" class="btn-off">⛔ إيقاف</button>
              </div>
            </form>
          </div>
        </body>
        </html>`,
        { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
      );
    }

    // التحقق من حالة المنصة للمستخدمين
    let isRunning = true;
    try {
      const row = await env.DB.prepare("SELECT value FROM site_settings WHERE key = 'status'").first<{ value: string }>();
      if (row?.value === "off") {
        isRunning = false;
        return new Response(
          `<!DOCTYPE html>
          <html lang="ar" dir="rtl">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>فصلي - تم الإيقاف</title>
            <style>
              body { font-family: system-ui, sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; background: #f8fafc; color: #1e293b; text-align: center; padding: 20px; }
              .box { background: white; padding: 40px 30px; border-radius: 20px; box-shadow: 0 10px 25px rgba(0,0,0,0.08); max-width: 400px; width: 100%; border: 1px solid #e2e8f0; }
              .icon { font-size: 56px; margin-bottom: 16px; }
              h1 { margin: 0 0 10px; font-size: 24px; color: #dc2626; }
              p { margin: 0; color: #64748b; font-size: 16px; line-height: 1.6; }
            </style>
          </head>
          <body>
            <div class="box">
              <div class="icon">⛔</div>
              <h1>تم إيقاف المنصة</h1>
              <p>عذراً، تطبيق فصلي متوقف حالياً من قبل الإدارة.</p>
            </div>
          </body>
          </html>`,
          {
            status: 503,
            headers: {
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "no-store, no-cache, must-revalidate",
            },
          }
        );
      }
    } catch (e) {}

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

    // عرض واجهة "تم تفعيل المنصة" لمدة 6 ثوانٍ
    const contentType = response.headers.get("content-type") || "";
    if (isRunning && contentType.includes("text/html") && url.pathname === "/") {
      const activeScreenHtml = `
        <div id="active-overlay" dir="rtl" style="position:fixed;inset:0;background:#f8fafc;display:flex;justify-content:center;align-items:center;z-index:999999;padding:20px;font-family:system-ui,sans-serif;transition:opacity 0.5s;">
          <div style="background:white;padding:40px 30px;border-radius:20px;box-shadow:0 10px 25px rgba(0,0,0,0.08);max-width:400px;width:100%;border:1px solid #e2e8f0;text-align:center;">
            <div style="font-size:56px;margin-bottom:16px;">✅</div>
            <h1 style="margin:0 0 10px;font-size:24px;color:#16a34a;">تم تفعيل المنصة</h1>
            <p style="margin:0 0 20px;color:#64748b;font-size:16px;line-height:1.6;">أهلاً بك في تطبيق فصلي، جاري الدخول...</p>
            <button onclick="document.getElementById('active-overlay').remove()" style="background:#16a34a;color:white;border:none;padding:10px 24px;border-radius:10px;font-size:15px;font-weight:bold;cursor:pointer;">دخول الآن</button>
          </div>
        </div>
        <script>
          setTimeout(() => {
            const el = document.getElementById('active-overlay');
            if (el) { el.style.opacity = '0'; setTimeout(() => el.remove(), 500); }
          }, 6000);
        </script>
      `;
      const originalHtml = await response.text();
      const modifiedHtml = originalHtml.replace("</body>", `${activeScreenHtml}</body>`);
      return new Response(modifiedHtml, {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
      });
    }

    return response;
  },
};

export default worker;
