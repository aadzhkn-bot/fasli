<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#1e3a8a" />
  <title>مكتبة الملازم</title>
  <link href="https://googleapis.com" rel="stylesheet">
  <style>
    :root { --primary: #1e3a8a; --dark: #0f172a; --bg: #f4f6f9; --card: #ffffff; }
    * { box-sizing: border-box; font-family: "Cairo", system-ui, sans-serif; -webkit-tap-highlight-color: transparent; }
    body { margin: 0; background: var(--bg); color: var(--dark); padding-top: 52px; padding-bottom: 85px; }
    .c12-banner { position: fixed; top: 0; left: 0; right: 0; z-index: 9999; height: 52px; background: linear-gradient(90deg, #070b19 0%, #17153b 35%, #2e1065 65%, #070b19 100%); color: #fff; border-bottom: 2px solid #fbbf24; box-shadow: 0 4px 15px rgba(0,0,0,0.2); display: flex; align-items: center; overflow: hidden; direction: ltr; }
    .c12-marquee { display: flex; width: max-content; direction: ltr; animation: c12-scroll 22s linear infinite; align-items: center; }
    .c12-banner:hover .c12-marquee, .c12-banner:active .c12-marquee { animation-play-state: paused; }
    @keyframes c12-scroll { 0% { transform: translateX(-50%); } 100% { transform: translateX(0%); } }
    .c12-item { display: inline-flex; align-items: center; gap: 10px; padding: 0 24px; white-space: nowrap; direction: rtl; }
    .c12-badge { background: rgba(251,191,36,0.16); border: 1.5px solid #fbbf24; color: #fbbf24; padding: 2px 8px; border-radius: 8px; font-family: monospace; font-size: 13px; font-weight: 900; }
    .c12-text { font-size: 14px; font-weight: 800; color: #f8fafc; }
    .c12-brand { font-size: 15px; font-weight: 900; color: #fde047; padding: 0 3px; }
    .c12-cta-wa { background: #059669; color: #fff !important; text-decoration: none; font-size: 12px; font-weight: 800; padding: 4px 12px; border-radius: 50px; }
    .c12-cta-tel { background: #d97706; color: #fff !important; text-decoration: none; font-size: 12px; font-weight: 800; padding: 4px 12px; border-radius: 50px; direction: ltr; }
    header { background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%); color: #fff; padding: 20px 16px; text-align: center; box-shadow: 0 4px 15px rgba(15,23,42,0.15); user-select: none; }
    header h1 { margin: 0; font-size: 1.45rem; font-weight: 900; }
    header p { margin: 4px 0 0; color: #bfdbfe; font-size: 0.95rem; font-weight: 700; }
    .container { max-width: 950px; margin: 20px auto; padding: 0 14px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(165px, 1fr)); gap: 14px; }
    .card { background: var(--card); border-radius: 16px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.05); border: 1px solid #e2e8f0; display: flex; flex-direction: column; }
    .card img { width: 100%; height: 210px; object-fit: cover; background: #e2e8f0; }
    .card-body { padding: 12px; flex: 1; display: flex; flex-direction: column; justify-content: space-between; }
    .card-title { font-weight: 800; font-size: 1rem; margin-bottom: 4px; color: #0f172a; }
    .card-price { color: #1e3a8a; font-weight: 900; font-size: 1.05rem; margin-bottom: 10px; }
    button { background: #1e3a8a; color: #fff; border: none; padding: 10px 14px; border-radius: 10px; cursor: pointer; font-weight: 800; font-size: 0.92rem; width: 100%; }
    button:active { opacity: 0.85; }
    .btn-danger { background: #dc2626; } .btn-success { background: #059669; } .btn-secondary { background: #64748b; }
    .cart-bar { position: fixed; bottom: 0; left: 0; right: 0; background: #fff; padding: 12px 16px; box-shadow: 0 -4px 15px rgba(0,0,0,0.1); border-top: 2px solid #e2e8f0; display: flex; justify-content: space-between; align-items: center; z-index: 50; }
    .modal { display: none; position: fixed; inset: 0; background: rgba(15,23,42,0.65); z-index: 100; overflow-y: auto; padding: 16px; }
    .modal-content { background: #fff; max-width: 540px; margin: 15px auto; border-radius: 18px; padding: 20px; box-shadow: 0 10px 25px rgba(0,0,0,0.2); }
    input { width: 100%; padding: 11px; margin: 6px 0 12px; border: 1.5px solid #cbd5e1; border-radius: 10px; font-size: 0.95rem; font-weight: 600; }
    .tabs { display: flex; gap: 6px; margin-bottom: 16px; }
    .tabs button { background: #e2e8f0; color: #1e293b; flex: 1; padding: 8px; font-size: 0.88rem; }
    .tabs button.active { background: #1e3a8a; color: #fff; }
    .item-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #e2e8f0; gap: 8px; }
    .order-card { background: #f8fafc; border: 1px solid #cbd5e1; padding: 14px; border-radius: 12px; margin-bottom: 12px; }
  </style>
</head>
<body>
<div class="c12-banner">
  <div class="c12-marquee" id="c12Marquee"></div>
</div>

<header id="siteHeader">
  <h1 id="siteName">جاري التحميل...</h1>
  <p id="teacherName"></p>
</header>

<div class="container">
  <div id="booksGrid" class="grid"></div>
</div>

<div class="cart-bar" id="cartBar" style="display:none;">
  <div>
    <strong>السلة: <span id="cartCount">0</span> ملازم</strong><br>
    <small style="color:#1e3a8a; font-weight:800;">المجموع: <span id="cartTotal">0</span> د.ع</small>
  </div>
  <button style="width:auto;" onclick="openCart()">إتمام الطلب 🛒</button>
</div>
<div class="modal" id="cartModal">
  <div class="modal-content">
    <h3>سلة المشتريات</h3>
    <div id="cartItems"></div>
    <p><strong>المجموع الكلي: <span id="modalTotal">0</span> د.ع</strong></p>
    <hr>
    <h4>معلومات الطالب للتوصيل</h4>
    <input type="text" id="stName" placeholder="اسم الطالب الثلاثي" required>
    <input type="tel" id="stPhone" placeholder="رقم الهاتف (واتساب)" required>
    <input type="text" id="stAddress" placeholder="المحافظة والمنطقة وأقرب نقطة دالة" required>
    <button class="btn-success" id="submitOrderBtn" onclick="submitOrder()">إرسال الطلب الآن ✅</button>
    <button class="btn-secondary" style="margin-top:8px;" onclick="closeModal('cartModal')">إغلاق</button>
  </div>
</div>

<div class="modal" id="teacherAuthModal">
  <div class="modal-content">
    <h3 style="text-align:center; color:#1e3a8a;">🔑 تفعيل المتجر ودخول الأستاذ</h3>
    <p style="text-align:center; font-size:0.88rem; color:#475569;">أدخل اسمك الثلاثي وكود التفعيل الصادر من شركة Code 12</p>
    <input type="text" id="tFullNameInput" placeholder="الاسم الثلاثي للأستاذ">
    <input type="text" id="tCodeInput" placeholder="أدخل كود التفعيل (ML-XXXXXX)" style="direction:ltr; text-align:center;">
    <button onclick="loginTeacher()">تفعيل المتجر والدخول ✅</button>
    <button class="btn-success" style="margin-top:10px;" onclick="requestCodeWa()">💬 طلب كود تفعيل عبر واتساب</button>
    <button class="btn-secondary" style="margin-top:8px;" onclick="closeModal('teacherAuthModal')">إلغاء</button>
  </div>
</div>
<div class="modal" id="teacherPanelModal">
  <div class="modal-content" style="max-width:680px;">
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
      <h3 style="margin:0;">📚 إدارة متجر الأستاذ</h3>
      <button class="btn-secondary" style="width:auto; padding:6px 14px;" onclick="closeModal('teacherPanelModal')">خروج</button>
    </div>
    <div class="tabs">
      <button class="active" onclick="switchTab('tBooksTab', this)">الملازم</button>
      <button onclick="switchTab('tOrdersTab', this)">الطلبات (<span id="tOrdersCount">0</span>)</button>
      <button onclick="switchTab('tSettingsTab', this)">الإعدادات</button>
    </div>

    <div id="tBooksTab">
      <h4>إضافة ملزمة جديدة</h4>
      <input type="text" id="tNewTitle" placeholder="اسم الملزمة">
      <input type="number" id="tNewPrice" placeholder="السعر بالدينار">
      <label>صورة غلاف الملزمة:</label>
      <input type="file" id="tNewImage" accept="image/*">
      <button class="btn-success" id="tAddBtn" onclick="teacherAddBook()">رفع ونشر الملزمة ➕</button><hr>
      <h4>الملازم المنشورة</h4>
      <div id="teacherBooksList"></div>
    </div>

    <div id="tOrdersTab" style="display:none;"><div id="teacherOrdersList"></div></div>

    <div id="tSettingsTab" style="display:none;">
      <label>اسم المكتبة / الموقع:</label>
      <input type="text" id="setSiteName">
      <label>اسم الأستاذ:</label>
      <input type="text" id="setTeacherName">
      <label>رقم الواتساب (مع 964 بدون +):</label>
      <input type="text" id="setWhatsapp" placeholder="9647700000000">
      <button class="btn-success" onclick="saveSettings()">حفظ الإعدادات 💾</button>
    </div>
  </div>
</div>
<script>
  const C12_LOCAL = "07707853914", C12_INTL = "9647707853914";
  const C12_WA = "whatsapp://send?phone=" + C12_INTL + "&text=" + encodeURIComponent("السلام عليكم مهندس علوش (شركة code 12)، تواصلت معك بخصوص تصميم وتطوير المواقع والتطبيقات");
  const C12_ITEM = '<div class="c12-item"><span class="c12-badge">&lt;/&gt;</span><span class="c12-text">تصميم وتطوير <span class="c12-brand">شركة code 12</span> | <span class="c12-brand">مهندس علوش</span></span><a href="' + C12_WA + '" class="c12-cta-wa">💬 واتساب</a><a href="tel:' + C12_LOCAL + '" class="c12-cta-tel">📞 ' + C12_LOCAL + '</a></div>';
  document.getElementById("c12Marquee").innerHTML = C12_ITEM + C12_ITEM + C12_ITEM + C12_ITEM;

  let books = [], cart = [], settings = {}, currentTeacherCode = "", clicks = 0;

  async function init() {
    const res = await fetch("/api?action=init");
    const data = await res.json();
    books = data.books || [];
    settings = data.settings || { site_name: "مكتبة الملازم", teacher_name: "الأستاذ", whatsapp: "" };
    document.getElementById("siteName").innerText = settings.site_name;
    document.getElementById("teacherName").innerText = settings.teacher_name;
    document.title = settings.site_name;
    renderBooks();
  }

  document.getElementById("siteHeader").addEventListener("click", () => {
    if (++clicks >= 5) { clicks = 0; document.getElementById("teacherAuthModal").style.display = "block"; }
  });

  function requestCodeWa() {
    const tName = document.getElementById("tFullNameInput").value.trim() || "أستاذ جديد";
    window.location.href = "whatsapp://send?phone=" + C12_INTL + "&text=" + encodeURIComponent("السلام عليكم مهندس علوش (شركة code 12)، أنا الأستاذ: " + tName + "، أرغب بالحصول على كود تفعيل لمتجر الملازم.");
  }
  function renderBooks() {
    const grid = document.getElementById("booksGrid");
    grid.innerHTML = books.length ? books.map(b => `
      <div class="card">
        <img src="${b.image}" alt="${b.title}">
        <div class="card-body">
          <div>
            <div class="card-title">${b.title}</div>
            <div class="card-price">${Number(b.price).toLocaleString()} د.ع</div>
          </div>
          <button onclick="addToCart(${b.id})">إضافة للسلة +</button>
        </div>
      </div>
    `).join("") : "<p style='grid-column:1/-1;text-align:center;'>لا توجد ملازم مضافة حالياً.</p>";
  }

  function addToCart(id) { const b = books.find(x => x.id === id); if (b) { cart.push(b); updateCartBar(); } }
  function removeFromCart(i) { cart.splice(i, 1); updateCartBar(); openCart(); }
  function updateCartBar() {
    const bar = document.getElementById("cartBar");
    bar.style.display = cart.length ? "flex" : "none";
    document.getElementById("cartCount").innerText = cart.length;
    document.getElementById("cartTotal").innerText = cart.reduce((s, x) => s + Number(x.price), 0).toLocaleString();
  }
  function openCart() {
    if (!cart.length) return closeModal("cartModal");
    document.getElementById("cartItems").innerHTML = cart.map((x, i) => `
      <div class="item-row">
        <span>${x.title} (${Number(x.price).toLocaleString()} د.ع)</span>
        <button class="btn-danger" style="width:auto;padding:4px 10px;" onclick="removeFromCart(${i})">حذف</button>
      </div>
    `).join("");
    document.getElementById("modalTotal").innerText = cart.reduce((s, x) => s + Number(x.price), 0).toLocaleString();
    document.getElementById("cartModal").style.display = "block";
  }

  function submitOrder() {
    const student_name = document.getElementById("stName").value.trim(), phone = document.getElementById("stPhone").value.trim(), address = document.getElementById("stAddress").value.trim();
    if (!student_name || !phone || !address) return alert("يرجى ملء جميع الحقول");
    const total = cart.reduce((s, x) => s + Number(x.price), 0), itemsList = cart.map(c => c.title + " (" + c.price + " د.ع)");
    fetch("/api?action=create_order", { method: "POST", keepalive: true, body: JSON.stringify({ student_name, phone, address, items: itemsList, total }) }).catch(() => {});
    const cleanPhone = String(settings.whatsapp || "").replace(/\D/g, "");
    const waAppUrl = "whatsapp://send?phone=" + cleanPhone + "&text=" + encodeURIComponent("مرحباً " + settings.teacher_name + "، أرغب بطلب:\n" + itemsList.join("\n") + "\nالمجموع: " + total.toLocaleString() + " د.ع\nالاسم: " + student_name + "\nالهاتف: " + phone + "\nالعنوان: " + address);
    cart = []; updateCartBar();
    document.querySelector("#cartModal .modal-content").innerHTML = `<div style="text-align:center;padding:10px 0;"><div style="font-size:3rem;">✅</div><h3 style="color:#059669;">تم إرسال طلبك بنجاح!</h3>${cleanPhone ? `<a href="${waAppUrl}" style="display:block;background:#059669;color:#fff;padding:12px;border-radius:10px;text-decoration:none;font-weight:bold;margin:12px 0;">إرسال تفاصيل الطلب على واتساب الأستاذ 💬</a>` : ""}<button class="btn-secondary" onclick="location.reload()">العودة للمتجر</button></div>`;
  }
  async function loginTeacher() {
    const teacher_name = document.getElementById("tFullNameInput").value.trim(), code = document.getElementById("tCodeInput").value.trim().toUpperCase();
    if (!teacher_name || !code) return alert("يرجى إدخال الاسم الثلاثي وكود التفعيل");
    const res = await fetch("/api?action=teacher_login", { method: "POST", body: JSON.stringify({ teacher_name, code }) });
    const data = await res.json();
    if (!res.ok) return alert(data.error || "خطأ في التفعيل");
    currentTeacherCode = code; closeModal("teacherAuthModal"); document.getElementById("teacherPanelModal").style.display = "block"; renderTeacherPanel(data);
  }

  function renderTeacherPanel(data) {
    if (data.settings) { document.getElementById("setSiteName").value = data.settings.site_name || ""; document.getElementById("setTeacherName").value = data.settings.teacher_name || ""; document.getElementById("setWhatsapp").value = data.settings.whatsapp || ""; }
    document.getElementById("teacherBooksList").innerHTML = books.map(b => `
      <div class="item-row">
        <img src="${b.image}" style="width:45px;height:45px;object-fit:cover;border-radius:8px;">
        <div style="flex:1;"><strong>${b.title}</strong><br><small>${Number(b.price).toLocaleString()} د.ع</small></div>
        <button style="width:auto;padding:6px 10px;" onclick="editBook(${b.id}, '${b.title}', ${b.price})">تعديل</button>
        <button class="btn-danger" style="width:auto;padding:6px 10px;" onclick="teacherDeleteBook(${b.id})">حذف</button>
      </div>
    `).join("");
    const orders = data.orders || []; document.getElementById("tOrdersCount").innerText = orders.length;
    document.getElementById("teacherOrdersList").innerHTML = !orders.length ? "<p>لا توجد طلبات.</p>" : orders.map(o => {
      const items = JSON.parse(o.items || "[]"); let p = String(o.phone || "").replace(/\D/g, ""); p = p.startsWith("0") ? "964" + p.slice(1) : (p.startsWith("964") ? p : "964" + p);
      return `<div class="order-card"><strong>الطالب: ${o.student_name}</strong> | ${o.phone}<br><small>${o.address}</small><ul>${items.map(i => `<li>${i}</li>`).join("")}</ul><strong>المجموع: ${Number(o.total).toLocaleString()} د.ع</strong><a href="whatsapp://send?phone=${p}&text=${encodeURIComponent("مرحباً " + o.student_name + "، تفضل هذه الملازم (PDF):\n" + items.join("\n"))}" style="display:block;text-align:center;background:#059669;color:#fff;padding:9px;border-radius:10px;text-decoration:none;font-weight:bold;margin-top:10px;">مراسلة الطالب وإرسال PDF عبر واتساب 💬</a><button class="btn-danger" style="margin-top:8px;padding:7px;" onclick="deleteOrder(${o.id})">حذف الطلب</button></div>`;
    }).join("");
  }

  function compressImage(file) {
    return new Promise(r => { const rd = new FileReader(); rd.onload = e => { const img = new Image(); img.onload = () => { const c = document.createElement("canvas"), s = 500 / img.width; c.width = 500; c.height = img.height * s; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); r(c.toDataURL("image/jpeg", 0.75)); }; img.src = e.target.result; }; rd.readAsDataURL(file); });
  }
  async function refreshT() { await init(); const r = await fetch("/api?action=teacher_login", { method: "POST", body: JSON.stringify({ teacher_name: "تحديث", code: currentTeacherCode }) }); if (r.ok) renderTeacherPanel(await r.json()); }
  async function teacherAddBook() { const title = document.getElementById("tNewTitle").value.trim(), price = document.getElementById("tNewPrice").value, f = document.getElementById("tNewImage").files[0]; if (!title || !price || !f) return alert("املأ جميع الحقول"); const btn = document.getElementById("tAddBtn"); btn.disabled = true; const image = await compressImage(f); await fetch("/api?action=add_book", { method: "POST", body: JSON.stringify({ teacher_code: currentTeacherCode, title, price: Number(price), image }) }); btn.disabled = false; document.getElementById("tNewTitle").value = ""; document.getElementById("tNewPrice").value = ""; document.getElementById("tNewImage").value = ""; refreshT(); }
  async function editBook(id, oldTitle, oldPrice) { const title = prompt("اسم الملزمة الجديد:", oldTitle); if (!title) return; const price = prompt("السعر الجديد:", oldPrice); if (!price) return; await fetch("/api?action=update_book", { method: "POST", body: JSON.stringify({ teacher_code: currentTeacherCode, id, title, price: Number(price) }) }); refreshT(); }
  async function teacherDeleteBook(id) { if (confirm("حذف الملزمة؟")) { await fetch("/api?action=delete_book", { method: "POST", body: JSON.stringify({ teacher_code: currentTeacherCode, id }) }); refreshT(); } }
  async function deleteOrder(id) { if (confirm("حذف الطلب؟")) { await fetch("/api?action=delete_order", { method: "POST", body: JSON.stringify({ teacher_code: currentTeacherCode, id }) }); refreshT(); } }
  async function saveSettings() { await fetch("/api?action=update_settings", { method: "POST", body: JSON.stringify({ teacher_code: currentTeacherCode, site_name: document.getElementById("setSiteName").value, teacher_name: document.getElementById("setTeacherName").value, whatsapp: document.getElementById("setWhatsapp").value }) }); alert("تم الحفظ!"); init(); }
  function switchTab(id, btn) { ["tBooksTab", "tOrdersTab", "tSettingsTab"].forEach(x => document.getElementById(x).style.display = "none"); document.getElementById(id).style.display = "block"; document.querySelectorAll(".tabs button").forEach(b => b.classList.remove("active")); btn.classList.add("active"); }
  function closeModal(id) { document.getElementById(id).style.display = "none"; }
  init();
</script>
</body>
</html>
