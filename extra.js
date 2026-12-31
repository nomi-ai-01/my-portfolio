/* =====================================================
   APNI PRICES YAHAN LIKHEIN (sirf number, PKR mein).
   0 ka matlab: website par "Price on WhatsApp" dikhega.
   ===================================================== */
var PRICES = {   // offer qeemat
  website: 3000, standard: 12000, wide: 22000, premium: 25000,
  chatbot: 30000, assistant: 35000, automation: 15000, facebook: 12000, game: 30000,
  combo: 37000, deal: 50000, growth: 100000, complete: 150000, care: 3000,
  page: 2000, extraLang: 5000, extraOrder: 3000, extraSeo: 5000, qr: 2000, section: 1500
};
// Kati hui (asal) qeemat
var REGULAR = {
  website: 5000, standard: 15000, wide: 28000, premium: 32000,
  chatbot: 35000, assistant: 45000, automation: 18000, facebook: 15000, game: 40000,
  page: 2500, extraLang: 7000, extraOrder: 4000, extraSeo: 7000, qr: 3000, section: 2000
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
  
  var live = true;
  function price(k) { return live ? PRICES[k] : (k === "care" ? PRICES.care : REGULAR[k]); }
  function was(k) { return live && REGULAR[k] ? "<s class=\"x-was\">PKR " + REGULAR[k].toLocaleString("en-US") + "</s> " : ""; }
  function showPrices() {
    $$(".x-offer").forEach(function (el) { el.hidden = !live; });
    $$("[data-price]").forEach(function (el) {
      var k = el.getAttribute("data-price"), n = price(k);
      el.innerHTML = !n ? t("Price on WhatsApp", "Qeemat WhatsApp par")
        : was(k) + (el.hasAttribute("data-fixed") ? money(n) : el.hasAttribute("data-monthly") ? money(n) + t(" per month", " har mahine") : t("From ", "Shuru ") + money(n));
    });
    var ref = $("#referral-rate");
    if (ref) ref.textContent = REFERRAL_PERCENT > 0
      ? t("You get " + REFERRAL_PERCENT + "% of the first paid project.", "Pehle paid project ka " + REFERRAL_PERCENT + "% aap ka.")
      : t("The commission is agreed on WhatsApp before you introduce anyone.", "Commission client milwane se pehle WhatsApp par tay hota hai.");
    total();
  }
  /* Calculator: har cheez ka button */
  var DESC = {
    website: ["All your information on one page. Free: Google map", "Saari maloomat aik page par. Free: Google map"],
    standard: ["For example Home, About, Services, Contact. Free: 1 month care", "Maslan Home, About, Services, Contact. Free: 1 mahina care"],
    wide: ["For a bigger business with many services. Free: 1 month care", "Barray karobar aur zyada services ke liye. Free: 1 mahina care"],
    premium: ["Customers pick items in a cart and order on WhatsApp. Free: payment QR and 1 month care", "Customer cheezein cart mein daal kar WhatsApp par order karta hai. Free: payment QR aur 1 mahina care"],
    chatbot: ["Replies to customers and takes orders by itself", "Customer ko khud jawab deta aur order leta hai"],
    assistant: ["A smart chat helper that answers questions", "Samajhdar chat madadgar jo sawalon ke jawab deta hai"],
    automation: ["Repeated daily work runs by itself", "Roz ka dohraya jane wala kaam khud hota hai"],
    facebook: ["A post with text and picture goes up daily", "Roz likhai aur tasveer wali post khud lagti hai"],
    game: ["A game that opens from a link, no install", "Link se khulne wali game, install ki zaroorat nahi"],
    extraLang: ["Your website in two languages, such as English and Urdu", "Website do zabanon mein, maslan English aur Urdu"],
    extraOrder: ["One tap opens WhatsApp to order", "Button dabate hi order ke liye WhatsApp khulta hai"],
    extraSeo: ["Helps Google find your website; ranking is not guaranteed", "Google ko website dhoondne mein madad; ranking ki guarantee nahi"],
    qr: ["JazzCash or Raast QR shown on your website", "Website par JazzCash ya Raast QR"],
    section: ["Adds a photo gallery, video or map", "Photo gallery, video ya map lagana"],
    page: ["One more page in your website", "Website mein aik aur page"],
    care: ["Links and forms checked, small problems fixed", "Links aur forms check, chhote masle theek"],
    care6: ["The same care for six months", "Yahi dekh bhaal chhe mahine"],
    combo: ["5 page website and WhatsApp bot together", "5 page website aur WhatsApp bot aik saath"],
    deal: ["Online order website, bot, Facebook posting and Google setup", "Order website, bot, Facebook posting aur Google setup"],
    growth: ["Launch deal items plus AI assistant and 3 months care", "Launch wali cheezein, AI assistant aur 3 mahine care"],
    complete: ["Growth items plus automatic work, a game and 6 months care", "Growth wali cheezein, automatic kaam, game aur 6 mahine care"],
  };
  var GROUPS = [
    ["site", "Website", [["website","1 page website"],["standard","2–5 page website"],["wide","6–10 page website"],["premium","Online order website"]]],
    ["more", "Other services", [["chatbot","WhatsApp auto-reply bot"],["assistant","AI assistant"],["automation","Automatic work (n8n)"],["facebook","Facebook auto-posting"],["game","Browser game"]]],
    ["add", "Website add-ons", [["extraLang","Second language"],["extraOrder","WhatsApp order button"],["extraSeo","Google setup (SEO)"],["qr","Payment QR"],["section","Extra section"],["page","Extra page"]]],
    ["care", "Website care", [["care","Care for 1 month"],["care6","Care for 6 months"]]],
    ["deal", "Deals", [["combo","Website + bot deal"],["deal","Business Launch deal"],["growth","Business Growth deal"],["complete","Complete Digital deal"]]]
  ];
  var INCLUDED = { standard: ["extraSeo","care"], wide: ["extraSeo","care"], premium: ["extraLang","extraOrder","qr","care"] };
  PRICES.care6 = 15000;
  var picked = {}, pageCount = 0, summary = "", box = $("#calc-groups"), btns = {}, names = {}, group = {};
  function rs(n) { return "PKR " + n.toLocaleString("en-US"); }
  GROUPS.forEach(function (g) {
    var h = document.createElement("h4"), wrap = document.createElement("div");
    h.textContent = g[1]; wrap.className = "x-chips"; box.appendChild(h); box.appendChild(wrap);
    g[2].forEach(function (it) {
      var b = document.createElement("button");
      b.type = "button"; b.dataset.key = it[0]; names[it[0]] = it[1]; group[it[0]] = g[0]; btns[it[0]] = b;
      b.addEventListener("click", function () { tap(it[0]); });
      wrap.appendChild(b);
    });
  });
  var minus = document.createElement("button");
  minus.type = "button"; minus.className = "x-minus"; minus.textContent = "− Remove one page";
  minus.addEventListener("click", function () { pageCount--; total(); });
  btns.page.parentNode.appendChild(minus);
  function drop(list) { Object.keys(picked).forEach(function (k) { if (list.indexOf(group[k]) > -1) delete picked[k]; }); }
  function tap(k) {
    var g = group[k], on = !picked[k];
    if (k === "page") pageCount = Math.min(20, pageCount + 1);
    else {
      if (on && g === "deal") { picked = {}; pageCount = 0; }
      else if (on) { drop(["deal"]); if (g === "site" || g === "care") drop([g]); }
      if (on) picked[k] = true; else delete picked[k];
    }
    total();
  }
  function total() {
    var site = Object.keys(picked).filter(function (k) { return group[k] === "site"; })[0];
    if (!site) { drop(["add"]); pageCount = 0; }
    var inc = INCLUDED[site] || [], rows = [], sum = 0;
    Object.keys(btns).forEach(function (k) {
      if (!btns[k].dataset.key) return;
      var free = inc.indexOf(k) > -1;
      if (free) delete picked[k];
      btns[k].disabled = free || (group[k] === "add" && !site);
      var on = k === "page" ? pageCount > 0 : !!picked[k];
      btns[k].setAttribute("aria-pressed", String(on));
      btns[k].innerHTML = "<span>" + names[k] + (k === "page" && pageCount ? " × " + pageCount : "") + "</span><b>" + (free ? "Included" : rs(price(k))) + "</b><small>" + t(DESC[k][0], DESC[k][1]) + "</small>";
      if (on) {
        var v = k === "page" ? pageCount * price(k) : price(k);
        sum += v;
        rows.push((group[k] === "care" ? "Care, " : "") + names[k] + (k === "page" ? " × " + pageCount : "") + ": " + rs(v));
      }
    });
    minus.hidden = !pageCount;
    $("#calc-lines").innerHTML = rows.map(function (l) { return "<li>" + l + "</li>"; }).join("");
    $("#calc-total").textContent = sum ? t("Estimated total: ", "Andazan total: ") + money(sum) : t("Tap any item to see its price.", "Qeemat dekhne ke liye koi bhi cheez dabayein.");
    $("#calc-send").disabled = !sum;
    summary = rows.join("\n") + "\n" + $("#calc-total").textContent;
  }
  $("#calc-clear").addEventListener("click", function () { picked = {}; pageCount = 0; total(); });
  $("#calc-send").addEventListener("click", function () { openWA("Hello Nauman!\n" + summary); });

  function listDetails() {
    $$(".x-rates b[data-price]").forEach(function (b) {
      var li = b.parentNode, d = li.querySelector("small") || li.appendChild(document.createElement("small"));
      var x = DESC[b.getAttribute("data-price")];
      if (x) d.textContent = t(x[0], x[1]);
    });
  }
  $("#lang-toggle").addEventListener("click", function () { setTimeout(function () { total(); listDetails(); }); });
  setTimeout(function () { total(); listDetails(); });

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

/* Estimate price aur Terms / Privacy */
(function () {
  var box = document.getElementById("calc-box");
  document.querySelectorAll('a[href="#calculator"]').forEach(function (a) {
    a.addEventListener("click", function () { box.open = true; });
  });
  if (location.hash === "#calculator") box.open = true;
  document.querySelectorAll("[data-open]").forEach(function (b) {
    b.addEventListener("click", function () { document.getElementById(b.getAttribute("data-open")).showModal(); });
  });
})();

/* Band sections: link ya button dabane par khulen */
(function () {
  function openFor(hash) {
    var el = hash.length > 1 && document.getElementById(hash.slice(1));
    var d = el && el.querySelector("details.x-fold");
    if (d) d.open = true;
  }
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) openFor(a.getAttribute("href"));
  }, true);
  openFor(location.hash);
})();
