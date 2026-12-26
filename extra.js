/* =====================================================
   APNI PRICES YAHAN LIKHEIN (sirf number, PKR mein).
   0 ka matlab: website par "Price on WhatsApp" dikhega.
   ===================================================== */
var PRICES = {
  website: 3000,       // Website
  standard: 12000,     // Standard package
  premium: 25000,      // Premium package
  deal: 50000,         // Mega Deal package
  chatbot: 30000,      // WhatsApp chatbot
  assistant: 35000,    // AI assistant
  automation: 15000,   // n8n automation
  facebook: 12000,     // Facebook auto-posting
  game: 30000,         // Browser game
  care: 3000,         // Monthly care (har mahine)
  extraLang: 5000,    // Add-on: doosri zaban
  extraOrder: 3000,   // Add-on: WhatsApp order button
  extraSeo: 5000      // Add-on: basic SEO
};
var REFERRAL_PERCENT = 10; // Maslan 10. 0 = "pehle se tay hoga"

(function () {
  "use strict";
  var WA = "923164387851";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var lang = get("lang") === "ur" ? "ur" : "en";
  function t(en, ur) { return lang === "ur" ? ur : en; }
  function money(n) { return "PKR " + n.toLocaleString("en-US") + " / $" + Math.round(n / 277); }
  function openWA(text) { window.open("https://wa.me/" + WA + "?text=" + encodeURIComponent(text), "_blank", "noopener,noreferrer"); }

  /* Purane hisson ka Roman Urdu tarjuma */
  var UR = {
    '.nav-link[href="#home"]': "Shuru", '.nav-link[href="#about"]': "Taaruf", '.nav-link[href="#skills"]': "Hunar",
    '.nav-link[href="#projects"]': "Kaam", '.nav-link[href="#services"]': "Services", '.nav-link[href="#pricing"]': "Qeemat",
    '.nav-link[href="#reviews"]': "Raaye", '.nav-link[href="#contact"]': "Rabta",
    ".hero-description": "Main browser games, modern websites, WhatsApp chatbots aur automation banata hoon.",
    ".hero-actions .btn-primary": "Mera kaam dekhein →", ".hero-actions .btn-outline": "WhatsApp par baat karein",
    "#about-title": "Mera <span>Taaruf</span>", "#skills-title": "Mere <span>Hunar</span>",
    "#projects-title span": "Projects", "#reviews-title": "Clients ki <span>Raaye</span>",
    "#background-title": "Mera <span>Tajurba</span>", "#contact-title span": "Karein",
    ".form-submit": "WhatsApp par message bhejein →"
  };
  var originals = new Map();
  function applyLang() {
    document.documentElement.lang = lang === "ur" ? "ur-Latn" : "en";
    Object.keys(UR).forEach(function (sel) {
      var el = $(sel);
      if (!el) return;
      if (!originals.has(el)) originals.set(el, el.innerHTML);
      el.innerHTML = lang === "ur" ? UR[sel] : originals.get(el);
    });
    $$("[data-ur]").forEach(function (el) {
      if (!originals.has(el)) originals.set(el, el.innerHTML);
      el.innerHTML = lang === "ur" ? el.getAttribute("data-ur") : originals.get(el);
    });
    /* Baqi tamam text aur placeholders (ur.js se) */
    var D = window.UR_TEXT || {};
    var walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), node;
    while ((node = walk.nextNode())) {
      if (!originals.has(node)) originals.set(node, node.nodeValue);
      var src = originals.get(node), key = src.trim();
      var next = lang === "ur" && D.hasOwnProperty(key) ? src.replace(key, function () { return D[key]; }) : src;
      if (node.nodeValue !== next) node.nodeValue = next;
    }
    $$("[placeholder]").forEach(function (el) {
      if (!originals.has(el)) originals.set(el, el.placeholder);
      var p = originals.get(el);
      el.placeholder = lang === "ur" && D[p] ? D[p] : p;
    });
  }

  /* Prices aur calculator */
  var service = $("#calc-service");
  function showPrices() {
    $$("[data-price]").forEach(function (el) {
      var n = PRICES[el.getAttribute("data-price")];
      el.textContent = n > 0
        ? el.hasAttribute("data-fixed") ? money(n) : (el.hasAttribute("data-monthly") ? money(n) + t(" per month", " har mahine") : t("From ", "Shuru ") + money(n))
        : t("Price on WhatsApp", "Qeemat WhatsApp par");
    });
    var ref = $("#referral-rate");
    ref.textContent = REFERRAL_PERCENT > 0
      ? t("You get " + REFERRAL_PERCENT + "% of the first paid project.", "Pehle paid project ka " + REFERRAL_PERCENT + "% aap ka.")
      : t("The commission is agreed on WhatsApp before you introduce anyone.", "Commission client milwane se pehle WhatsApp par tay hota hai.");
    total();
  }
  function total() {
    var keys = [service.value].concat($$(".calc-extra:checked").map(function (c) { return c.value; }));
    var sum = 0, missing = false;
    keys.forEach(function (k) { if (PRICES[k] > 0) sum += PRICES[k]; else missing = true; });
    $("#calc-total").textContent = missing
      ? t("Send your selection to get a price.", "Qeemat ke liye apni pasand bhejein.")
      : t("Estimated starting price: ", "Andazan shuru qeemat: ") + money(sum);
  }
  service.addEventListener("change", total);
  $$(".calc-extra").forEach(function (c) { c.addEventListener("change", total); });
  $("#calc-send").addEventListener("click", function () {
    var extras = $$(".calc-extra:checked").map(function (c) { return c.parentNode.textContent.trim(); });
    openWA("Hello Nauman!\nService: " + service.options[service.selectedIndex].text +
      "\nExtras: " + (extras.join(", ") || "-") + "\n" + $("#calc-total").textContent);
  });

  /* Live preview */
  var modal = $("#preview-modal"), stage = $(".x-stage", modal), frame = $("iframe", modal), device = "mobile";
  function fit() {
    var w = device === "mobile" ? 390 : 1280;
    var s = Math.min(1, stage.clientWidth / w);
    frame.style.width = w + "px";
    frame.style.height = (stage.clientHeight / s) + "px";
    frame.style.transform = "scale(" + s + ")";
    frame.style.left = Math.max(0, (stage.clientWidth - w * s) / 2) + "px";
    $$("[data-device]", modal).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.device === device)); });
  }
  $$(".project-card").forEach(function (card) {
    var link = $(".project-link", card);
    if (!link) return;
    var url = link.getAttribute("href");
    if (!/^https:/.test(url) || /facebook\.com|wa\.me/.test(url)) return;
    var b = document.createElement("button");
    b.type = "button"; b.className = "x-preview-btn";
    b.setAttribute("data-ur", "Yahin dekhein");
    b.textContent = "Preview here";
    b.addEventListener("click", function () {
      $("a", modal).href = url;
      frame.src = url;
      modal.showModal();
      fit();
    });
    $(".project-content", card).appendChild(b);
  });
  $$("[data-device]", modal).forEach(function (b) { b.addEventListener("click", function () { device = b.dataset.device; fit(); }); });
  $("#preview-close").addEventListener("click", function () { modal.close(); });
  modal.addEventListener("close", function () { frame.src = "about:blank"; });
  window.addEventListener("resize", function () { if (modal.open) fit(); });

  /* Theme aur zaban */
  var themeBtn = $("#theme-toggle"), langBtn = $("#lang-toggle");
  function applyTheme(mode) {
    document.documentElement.setAttribute("data-theme", mode);
    themeBtn.textContent = mode === "light" ? "🌙" : "☀️";
  }
  applyTheme(get("theme") === "light" ? "light" : "dark");
  themeBtn.addEventListener("click", function () {
    var m = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    applyTheme(m); set("theme", m);
  });
  function refresh() { applyLang(); showPrices(); langBtn.textContent = lang === "ur" ? "English" : "Urdu"; }
  langBtn.addEventListener("click", function () { lang = lang === "ur" ? "en" : "ur"; set("lang", lang); refresh(); });
  refresh();
})();

/* Cards ki 3D gehrai (sirf shadow, koi harkat nahi) */
document.querySelectorAll(".project-card,.service-card,.skill-item,.x-box,.review-card,.hero-stat,.hero-image-frame").forEach(function (el) { el.classList.add("tilt"); });

/* Visitor analytics (GoatCounter). goatcounter.com par free account bana kar apna code yahan likhein, maslan "nauman". Khali = band. */
var ANALYTICS_CODE = "syednaumanali";
if (/^[a-z0-9-]+$/i.test(ANALYTICS_CODE)) {
  var gc = document.createElement("script");
  gc.async = true;
  gc.src = "https://gc.zgo.at/count.js";
  gc.setAttribute("data-goatcounter", "https://" + ANALYTICS_CODE + ".goatcounter.com/count");
  document.head.appendChild(gc);
}

/* WhatsApp button clicks GoatCounter mein ginein */
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest('.whatsapp-link, a[href*="wa.me"], a[href*="whatsapp.com"]');
  if (a && window.goatcounter && window.goatcounter.count) {
    window.goatcounter.count({ path: "whatsapp-click", title: "WhatsApp button", event: true });
  }
}, true);

/* Referral form: Google Sheet + WhatsApp. Apps Script ka web app link neeche likhein. */
var SHEET_URL = "https://script.google.com/macros/s/AKfycbwNW_C6g5VIPjDjCs8rraX-7CafXJnU7tzmdE6PbdMoes9UjGJocxHK2YEIL-RUZ31Y3Q/exec";
(function () {
  var f = document.getElementById("ref-form");
  if (!f) return;
  f.addEventListener("submit", function (e) {
    e.preventDefault();
    var btn = f.querySelector("button[type=submit]");
    if (btn.disabled) return;
    btn.disabled = true;
    setTimeout(function () { btn.disabled = false; }, 6000);
    var data = new URLSearchParams(new FormData(f)), status = document.getElementById("ref-status");
    var base = document.querySelector('a[href*="wa.me/"]');
    var number = base ? base.href.match(/wa\.me\/(\d+)/) : null;
    var text = "Referral\nMy name: " + data.get("name") + "\nMy number: " + data.get("phone") + "\nFriend: " + data.get("friend") + "\nFriend number: " + data.get("friendPhone") + "\nNeeds: " + data.get("note");
    if (number) window.open("https://wa.me/" + number[1] + "?text=" + encodeURIComponent(text), "_blank");
    if (SHEET_URL) fetch(SHEET_URL, { method: "POST", mode: "no-cors", body: data }).catch(function () {});
    status.textContent = "Please press Send in WhatsApp to complete your referral.";
  });
})();
