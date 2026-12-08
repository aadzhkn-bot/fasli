import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";

function h(str: string) {
  return str.replace(/\[/g, "\x3c").replace(/\]/g, "\x3e");
}
const LOCAL_NUM = "0770" + "785" + "3914";
const INTL_NUM = "964" + "770" + "785" + "3914";
const WA_AD_MSG = encodeURIComponent("السلام عليكم مهندس علوش (شركة code 12)، تواصلت معك بخصوص تصميم وتطوير المواقع والتطبيقات");
const WA_AD_LINK = "whatsapp://send?phone=" + INTL_NUM + "&text=" + WA_AD_MSG;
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
const worker = {
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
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
      </script><script src="/ml-admin.js"></script>`;
      if (html.includes("</head>")) {
        html = html.replace("</head>", headAssets + injectScript + "</head>");
      }
      const newHeaders = new Headers(response.headers);
      newHeaders.delete("content-length");
      return new Response(html, { status: response.status, statusText: response.statusText, headers: newHeaders });
    }
    return response;
  },
};

export default worker;
