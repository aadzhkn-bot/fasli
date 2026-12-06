import "./school.css";

export const metadata = {
  manifest: "/manifest.webmanifest",
  icons: { icon: "/favicon.svg", apple: "/fasli-192.png" },
  title: "فصلي | لوحة المدرّس",
  description: "مساحة المدرس لإدارة الفصول والطلاب والحضور والدرجات",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                if (typeof window === 'undefined') return;
                const MAX_OFFLINE_MS = 24 * 60 * 60 * 1000; // تقليل مدة الأوفلاين إلى 24 ساعة للأمان
                const LAST_OK_KEY = 'fasli_last_verified';
                const FORCE_RESET_KEY = 'fasli_security_v2'; // مفتاح إجبار إعادة التحقق لمرة واحدة
                let kicked = false;

                async function kickUser() {
                  if (kicked) return;
                  kicked = true;
                  try {
                    localStorage.clear();
                    sessionStorage.clear();
                    localStorage.setItem(FORCE_RESET_KEY, '1');
                    if ('caches' in window) {
                      const names = await caches.keys();
                      await Promise.all(names.map(function(n) { return caches.delete(n); }));
                    }
                    if ('serviceWorker' in navigator) {
                      const regs = await navigator.serviceWorker.getRegistrations();
                      await Promise.all(regs.map(function(r) { return r.unregister(); }));
                    }
                  } catch (e) {}
                  window.location.reload();
                }

                // إجبار كل الأجهزة القديمة على مسح الكاش القديم وتأكيد كودها مرة واحدة
                if (!localStorage.getItem(FORCE_RESET_KEY)) {
                  kickUser();
                  return;
                }

                const lastOk = Number(localStorage.getItem(LAST_OK_KEY) || 0);
                if (lastOk && (Date.now() - lastOk > MAX_OFFLINE_MS) && !navigator.onLine) {
                  alert("يرجى الاتصال بالإنترنت لتحديث صلاحية الحساب.");
                  kickUser();
                  return;
                }

                const origFetch = window.fetch;
                window.fetch = async function() {
                  const args = Array.prototype.slice.call(arguments);
                  const res = await origFetch.apply(this, args);
                  const url = typeof args[0] === 'string' ? args[0] : (args[0] && args[0].url ? args[0].url : '');
                  if (url.indexOf('/api/') !== -1) {
                    if (res.status === 401 || res.status === 403 || res.status === 404) {
                      await kickUser();
                    } else if (res.status === 200) {
                      try {
                        const clone = res.clone();
                        const data = await clone.json();
                        // طرد فوري إذا رجع السيرفر أن الحساب محذوف أو غير مفعل أو النظام متوقف
                        if (data && (data.error || data.kicked || data.active === false || data.valid === false || data.systemActive === false)) {
                          await kickUser();
                          return res;
                        }
                      } catch (e) {}
                      localStorage.setItem(LAST_OK_KEY, String(Date.now()));
                    }
                  }
                  return res;
                };

                if (navigator.onLine) {
                  fetch('/api/school', { cache: 'no-store' }).catch(function() {});
                }
              })();
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
