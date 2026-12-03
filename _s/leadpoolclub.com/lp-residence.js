/* LeadPool Club: "skip the waitlist, represent your city" card on the waitlist screen (3-dec-2026).
   Watches the SPA for the waitlist screen title (5 languages) and adds a card linking to /theresidence/. */
(function () {
  var TITLES = ["Thanks for joining the waitlist", "Gracias por unirte a la lista de espera", "Obrigado por entrar na lista de espera", "Merci de rejoindre la liste d'attente", "Danke, dass Sie auf der Warteliste sind"];
  var TX = {
    en: ["Skip the waitlist", "Represent your city.", "Only 1 real estate agent per city joins The Residence: a home for 70 years, 1,000+ qualified leads a year and the best network in real estate.", "Apply for your city →", "320 cities · first come, first served"],
    es: ["Sáltate la lista de espera", "Representa a tu ciudad.", "Solo 1 agente inmobiliario por ciudad entra en The Residence: una casa durante 70 años, más de 1.000 leads cualificados al año y la mejor red del sector.", "Solicita tu ciudad →", "320 ciudades · por orden de llegada"],
    pt: ["Salte a lista de espera", "Represente a sua cidade.", "Só 1 agente imobiliário por cidade entra no The Residence: uma casa durante 70 anos, mais de 1.000 leads qualificados por ano e a melhor rede do setor.", "Candidate-se pela sua cidade →", "320 cidades · por ordem de chegada"],
    fr: ["Passez devant la file", "Représentez votre ville.", "Un seul agent immobilier par ville entre à The Residence : une maison pendant 70 ans, plus de 1 000 leads qualifiés par an et le meilleur réseau du secteur.", "Postulez pour votre ville →", "320 villes · premier arrivé, premier servi"],
    de: ["Warteliste überspringen", "Vertreten Sie Ihre Stadt.", "Nur 1 Immobilienmakler pro Stadt kommt in The Residence: ein Zuhause für 70 Jahre, über 1.000 qualifizierte Leads pro Jahr und das beste Netzwerk der Branche.", "Für Ihre Stadt bewerben →", "320 Städte · wer zuerst kommt"]
  };
  function add() {
    if (document.getElementById("lp-res-cta")) return;
    var hs = document.getElementsByTagName("h1"), h = null, li = 0;
    for (var i = 0; i < hs.length; i++) { var t = (hs[i].textContent || "").trim(); var k = TITLES.indexOf(t); if (k >= 0) { h = hs[i]; li = k; break; } }
    if (!h) return;
    var lang = ["en", "es", "pt", "fr", "de"][li], x = TX[lang];
    var a = document.createElement("a");
    a.id = "lp-res-cta";
    a.href = "/theresidence/?utm_source=leadpoolclub&utm_medium=waitlist&utm_campaign=residence";
    a.style.cssText = "display:block;margin:28px auto 0;max-width:460px;text-align:left;text-decoration:none;color:#111;background:linear-gradient(135deg,#f1d595,#d8b26a);border-radius:24px;padding:22px 22px 20px;box-shadow:0 20px 60px rgba(216,178,106,.35)";
    a.innerHTML = '<div style="font:700 12px/1 Inter,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;opacity:.75"></div>' +
      '<div style="font:700 26px/1.1 Inter,system-ui,sans-serif;margin:8px 0 6px;letter-spacing:-.01em"></div>' +
      '<div style="font:500 15px/1.45 Inter,system-ui,sans-serif;opacity:.85"></div>' +
      '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:16px;flex-wrap:wrap"><span style="display:inline-block;background:#111;color:#fff;border-radius:999px;padding:11px 18px;font:700 15px/1 Inter,system-ui,sans-serif"></span><span style="font:600 12px/1.2 Inter,system-ui,sans-serif;opacity:.7"></span></div>';
    var d = a.querySelectorAll("div,span");
    d[0].textContent = x[0]; d[1].textContent = x[1]; d[2].textContent = x[2];
    var sp = a.querySelectorAll("span"); sp[0].textContent = x[3]; sp[1].textContent = x[4];
    a.addEventListener("click", function () { try { gtag("event", "residence_cta_click", { from: "waitlist" }); } catch (e) {} });
    var after = h.nextElementSibling || h;
    after.parentNode.insertBefore(a, after.nextSibling);
  }
  function start() {
    add();
    try { new MutationObserver(add).observe(document.body, { childList: true, subtree: true }); } catch (e) {}
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
