/* LeadPool Club ↔ The Residence (updated 3-dec-2026).
   1) Adds "The Residence" to the site header (desktop nav + mobile pill).
   2) On the waitlist screen (5 languages) adds a card: skip the waitlist, claim your zone.
   The SPA re-renders, so a MutationObserver re-applies both. */
(function () {
  var URL_NAV = "/theresidence/?utm_source=leadpoolclub&utm_medium=nav&utm_campaign=residence";
  var URL_WL = "/theresidence/?utm_source=leadpoolclub&utm_medium=waitlist&utm_campaign=residence";
  var TITLES = ["Thanks for joining the waitlist", "Gracias por unirte a la lista de espera", "Obrigado por entrar na lista de espera", "Merci de rejoindre la liste d'attente", "Danke, dass Sie auf der Warteliste sind"];
  var TX = {
    en: ["Skip the waitlist", "Own your zone.", "Only 1 real estate agent per zone joins The Residence: unlimited exclusive leads, a beach cabin on a UNESCO island in Indonesia, 70% of its rent, and your money back when you sell.", "Claim your zone →", "320 zones worldwide"],
    es: ["Sáltate la lista de espera", "Quédate con tu zona.", "Solo 1 agente inmobiliario por zona entra en The Residence: leads exclusivos ilimitados, una cabaña en una isla UNESCO de Indonesia, el 70% de su alquiler y tu dinero de vuelta cuando vendas.", "Reclama tu zona →", "320 zonas en el mundo"],
    pt: ["Salte a lista de espera", "Fique com a sua zona.", "Só 1 agente imobiliário por zona entra no The Residence: leads exclusivos ilimitados, uma cabana numa ilha UNESCO na Indonésia, 70% do aluguel e o seu dinheiro de volta quando vender.", "Reivindique a sua zona →", "320 zonas no mundo"],
    fr: ["Passez devant la file", "Prenez votre zone.", "Un seul agent immobilier par zone entre à The Residence : des leads exclusifs illimités, une cabane sur une île UNESCO en Indonésie, 70 % de sa location et votre argent récupéré à la revente.", "Réservez votre zone →", "320 zones dans le monde"],
    de: ["Warteliste überspringen", "Sichern Sie Ihre Zone.", "Nur 1 Immobilienmakler pro Zone kommt in The Residence: unbegrenzte exklusive Leads, eine Strandhütte auf einer UNESCO-Insel in Indonesien, 70 % der Miete und Ihr Geld zurück beim Verkauf.", "Zone sichern →", "320 Zonen weltweit"]
  };
  function U(u) { return lang() === "es" ? u.replace("/theresidence/", "/theresidence/es/") : u; }
  function lang() { var s = document.querySelector('header select[aria-label="Language"]'); var v = (s && s.value) || (document.documentElement.lang || "en").slice(0, 2); return TX[v] ? v : "en"; }
  function css() {
    if (document.getElementById("lp-res-css")) return;
    var st = document.createElement("style"); st.id = "lp-res-css";
    st.textContent = "#lp-res-nav{display:inline-flex;align-items:center;gap:6px;padding:7px 12px;margin-left:4px;border-radius:999px;font:600 14px/1 Inter,system-ui,sans-serif;color:#111;text-decoration:none;background:linear-gradient(180deg,#f6dca2,#e2bd73);box-shadow:0 4px 14px rgba(226,189,115,.35);white-space:nowrap}#lp-res-nav:hover{filter:brightness(1.05)}#lp-res-nav i{font-style:normal;font-size:10px;font-weight:800;letter-spacing:.08em;background:#111;color:#f6dca2;border-radius:999px;padding:3px 6px}" +
      "#lp-res-mob{display:none;position:fixed;left:0;right:0;top:64px;z-index:49;justify-content:center;align-items:center;gap:8px;padding:9px 12px;font:700 13px/1 Inter,system-ui,sans-serif;color:#111;text-decoration:none;background:linear-gradient(90deg,#f6dca2,#e2bd73)}#lp-res-mob b{background:#111;color:#f6dca2;border-radius:999px;padding:3px 7px;font-size:10px;letter-spacing:.06em}@media (max-width:767px){#lp-res-mob{display:flex}}";
    document.head.appendChild(st);
  }
  function nav() {
    var n = document.querySelector('header nav[aria-label="Main"]');
    if (n && !document.getElementById("lp-res-nav")) {
      var a = document.createElement("a"); a.id = "lp-res-nav"; a.href = U(URL_NAV); a.innerHTML = "The Residence <i>1 PER ZONE</i>";
      a.addEventListener("click", function () { try { gtag("event", "residence_cta_click", { from: "nav" }); } catch (e) {} });
      n.appendChild(a);
    }
    var hd = document.querySelector("header");
    if (hd && !document.getElementById("lp-res-mob")) {
      var m = document.createElement("a"); m.id = "lp-res-mob"; m.href = U(URL_NAV); m.innerHTML = "The Residence: only 1 agent per zone <b>CLAIM →</b>";
      m.addEventListener("click", function () { try { gtag("event", "residence_cta_click", { from: "nav_mobile" }); } catch (e) {} });
      hd.parentNode.insertBefore(m, hd.nextSibling);
    }
  }
  function card() {
    if (document.getElementById("lp-res-cta")) return;
    var hs = document.getElementsByTagName("h1"), h = null, li = 0;
    for (var i = 0; i < hs.length; i++) { var t = (hs[i].textContent || "").trim(); var k = TITLES.indexOf(t); if (k >= 0) { h = hs[i]; li = k; break; } }
    if (!h) return;
    var x = TX[["en", "es", "pt", "fr", "de"][li]];
    var a = document.createElement("a");
    a.id = "lp-res-cta"; a.href = U(URL_WL);
    a.style.cssText = "display:block;margin:28px auto 0;max-width:460px;text-align:left;text-decoration:none;color:#111;background:linear-gradient(135deg,#f6dca2,#e2bd73);border-radius:24px;padding:22px 22px 20px;box-shadow:0 20px 60px rgba(216,178,106,.35)";
    a.innerHTML = '<div style="font:700 12px/1 Inter,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;opacity:.75"></div>' +
      '<div style="font:700 26px/1.1 Inter,system-ui,sans-serif;margin:8px 0 6px;letter-spacing:-.01em"></div>' +
      '<div style="font:500 15px/1.45 Inter,system-ui,sans-serif;opacity:.85"></div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:16px;flex-wrap:wrap"><span style="display:inline-block;background:#111;color:#fff;border-radius:999px;padding:11px 18px;font:700 15px/1 Inter,system-ui,sans-serif"></span><span style="font:600 12px/1.2 Inter,system-ui,sans-serif;opacity:.7"></span></div>';
    var d = a.querySelectorAll("div"); d[0].textContent = x[0]; d[1].textContent = x[1]; d[2].textContent = x[2];
    var sp = a.querySelectorAll("span"); sp[0].textContent = x[3]; sp[1].textContent = x[4];
    a.addEventListener("click", function () { try { gtag("event", "residence_cta_click", { from: "waitlist" }); } catch (e) {} });
    var after = h.nextElementSibling || h;
    after.parentNode.insertBefore(a, after.nextSibling);
  }
  var busy = false;
  function run() { if (busy) return; busy = true; try { css(); nav(); card(); } catch (e) {} busy = false; }
  function start() { run(); try { new MutationObserver(run).observe(document.body, { childList: true, subtree: true }); } catch (e) {} }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
