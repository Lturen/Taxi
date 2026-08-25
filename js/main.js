/* =========================================================
   main.js
   Yleiset toiminnot: mobiilivalikko, UKK-haitari, vuosiluku,
   etusivun kuljettajanosto ja varauslomakkeen lähetys.
   ========================================================= */

/* Yrityksen puhelinnumero ilmoitusteksteissä */
const PUHELIN = "040 511 8663";

/* Sähköpostiosoitteen muodon tarkistus */
const SAHKOPOSTI = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

document.addEventListener("DOMContentLoaded", () => {
  alustaEsikatselupalkki();
  alustaValikko();
  alustaUkk();
  alustaVuosiluku();
  alustaEtusivunKuljettajat();
  alustaVarauslomake();
});

/* ---------- Esikatselupalkki ----------
   Kun sivu avataan ylläpidosta osoitteella ?esikatselu, näytetään
   luonnos julkaistun sisällön sijaan. Palkki muistuttaa, ettei
   tämä ole se mitä kävijät näkevät. */
function alustaEsikatselupalkki() {
  if (typeof KuljettajaVarasto === "undefined" || !KuljettajaVarasto.esikatselutila()) return;

  const palkki = document.createElement("div");
  palkki.className = "esikatselupalkki";

  const teksti = document.createElement("span");
  teksti.textContent = "👁 Esikatselu: näet ylläpidon luonnoksen, et julkaistua sivustoa.";

  const linkki = document.createElement("a");
  linkki.href = window.location.pathname;
  linkki.textContent = "Näytä julkaistu versio";

  palkki.append(teksti, linkki);
  document.body.prepend(palkki);
}

/* ---------- Mobiilivalikko ---------- */
function alustaValikko() {
  const nappi = document.querySelector(".navi__nappi");
  const linkit = document.querySelector(".navi__linkit");
  if (!nappi || !linkit) return;

  nappi.addEventListener("click", () => {
    const auki = linkit.classList.toggle("auki");
    nappi.setAttribute("aria-expanded", auki ? "true" : "false");
  });

  /* Valikko kiinni kun linkkiä klikataan (mobiilissa) */
  linkit.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => {
      linkit.classList.remove("auki");
      nappi.setAttribute("aria-expanded", "false");
    });
  });

  /* Valikko kiinni Esc-näppäimellä */
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && linkit.classList.contains("auki")) {
      linkit.classList.remove("auki");
      nappi.setAttribute("aria-expanded", "false");
      nappi.focus();
    }
  });
}

/* ---------- UKK-haitari ---------- */
function alustaUkk() {
  const kohdat = document.querySelectorAll(".ukk__kohta");
  if (!kohdat.length) return;

  kohdat.forEach((kohta) => {
    const kysymys = kohta.querySelector(".ukk__kysymys");
    const vastaus = kohta.querySelector(".ukk__vastaus");
    if (!kysymys || !vastaus) return;

    kysymys.setAttribute("aria-expanded", "false");

    kysymys.addEventListener("click", () => {
      const auki = kohta.classList.contains("auki");

      /* Suljetaan muut */
      kohdat.forEach((muu) => {
        muu.classList.remove("auki");
        const v = muu.querySelector(".ukk__vastaus");
        const k = muu.querySelector(".ukk__kysymys");
        if (v) v.style.maxHeight = null;
        if (k) k.setAttribute("aria-expanded", "false");
      });

      if (!auki) {
        kohta.classList.add("auki");
        vastaus.style.maxHeight = vastaus.scrollHeight + "px";
        kysymys.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* Korkeus päivittyy jos ikkunaa venytetään */
  window.addEventListener("resize", () => {
    document.querySelectorAll(".ukk__kohta.auki .ukk__vastaus").forEach((v) => {
      v.style.maxHeight = v.scrollHeight + "px";
    });
  });
}

/* ---------- Vuosiluku alatunnisteeseen ---------- */
function alustaVuosiluku() {
  document.querySelectorAll("[data-vuosi]").forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
}

/* ---------- Etusivun kuljettajanosto ---------- */
function alustaEtusivunKuljettajat() {
  const kohde = document.getElementById("kuljettajat-nosto");
  if (!kohde || typeof KuljettajaVarasto === "undefined") return;
  piirraKuljettajat(kohde, KuljettajaVarasto.julkinen(), { raja: 3 });
}

/* ---------- Varauslomake ---------- */
function alustaVarauslomake() {
  const lomake = document.getElementById("varauslomake");
  if (!lomake) return;

  const ilmoitusalue = document.getElementById("lomake-ilmoitus");

  /* Päivämäärän minimiksi tämä päivä */
  const pvm = lomake.querySelector('input[type="date"]');
  if (pvm) pvm.min = new Date().toISOString().split("T")[0];

  /* Kuljettajavalinta täytetään varastosta */
  const valinta = lomake.querySelector("#toive-kuljettaja");
  if (valinta && typeof KuljettajaVarasto !== "undefined") {
    KuljettajaVarasto.julkinen().forEach((k) => {
      const o = document.createElement("option");
      o.value = k.nimi;
      o.textContent = k.nimi + " (" + (k.auto || "taksi") + ")";
      valinta.appendChild(o);
    });
  }

  const lahetaNappi = document.getElementById("laheta-nappi");

  /** Tarkistaa kentät ja merkitsee virheelliset punaisella. */
  function tarkistaKentat() {
    let virheita = 0;

    lomake.querySelectorAll("[required]").forEach((kentta) => {
      const kaari = kentta.closest(".kentta");
      const arvo = kentta.value.trim();
      let ok = arvo !== "";

      if (ok && kentta.type === "tel") {
        ok = /^[+\d][\d\s-]{6,}$/.test(arvo);
      }
      if (ok && kentta.type === "email") {
        ok = SAHKOPOSTI.test(arvo);
      }

      if (kaari) kaari.classList.toggle("virhe", !ok);
      if (!ok) virheita++;
    });

    /* Vapaaehtoinen sähköposti tarkistetaan vain jos se on täytetty */
    const posti = lomake.querySelector("#sahkoposti");
    if (posti && posti.value.trim() !== "" && !SAHKOPOSTI.test(posti.value.trim())) {
      const kaari = posti.closest(".kentta");
      if (kaari) kaari.classList.add("virhe");
      virheita++;
    }

    return virheita;
  }

  /** Kerää lomakkeen tiedot Formspreelle lähetettäväksi. */
  function keraaTiedot() {
    const tiedot = {};
    new FormData(lomake).forEach((arvo, avain) => {
      const teksti = String(arvo).trim();
      if (teksti !== "") tiedot[avain] = teksti;
    });

    /* Roskapostiansa lähetetään aina, myös tyhjänä */
    tiedot._gotcha = lomake.querySelector('[name="_gotcha"]').value;

    /* Sähköpostin otsikko, jotta varaukset erottuvat postilaatikossa */
    tiedot._subject =
      "Ennakkovaraus: " + (tiedot["Nimi"] || "nimetön") +
      (tiedot["Päivämäärä"] ? " – " + tiedot["Päivämäärä"] : "") +
      (tiedot["Kellonaika"] ? " klo " + tiedot["Kellonaika"] : "");

    return tiedot;
  }

  lomake.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (ilmoitusalue) ilmoitusalue.innerHTML = "";

    if (tarkistaKentat() > 0) {
      naytaIlmoitus(ilmoitusalue, "virhe", "Tarkista punaisella merkityt kentät.");
      const eka = lomake.querySelector(".kentta.virhe input, .kentta.virhe textarea, .kentta.virhe select");
      if (eka) eka.focus();
      return;
    }

    const nimi = lomake.querySelector("#nimi").value.trim();

    /* Estetään tuplaklikkaus ja kerrotaan käyttäjälle että lähetys on kesken */
    lahetaNappi.disabled = true;
    lahetaNappi.textContent = "Lähetetään…";
    naytaIlmoitus(ilmoitusalue, "info", "Lähetetään varauspyyntöä…");

    try {
      const vastaus = await fetch(lomake.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(keraaTiedot())
      });

      if (vastaus.ok) {
        naytaIlmoitus(
          ilmoitusalue,
          "ok",
          "Kiitos " + nimi + "! Varauspyyntösi lähetettiin. Vahvistan varauksen pian puhelimitse. " +
            "Kiireellisissä kyydeissä soita suoraan " + PUHELIN + "."
        );
        lomake.reset();
        if (pvm) pvm.min = new Date().toISOString().split("T")[0];
      } else {
        /* Formspree palauttaa virheet muodossa { errors: [{ message }] } */
        const data = await vastaus.json().catch(() => null);
        const syy = data && Array.isArray(data.errors)
          ? data.errors.map((v) => v.message).join(" ")
          : "";
        naytaIlmoitus(
          ilmoitusalue,
          "virhe",
          "Varauspyynnön lähetys ei onnistunut. " + (syy ? syy + " " : "") +
            "Soita numeroon " + PUHELIN + ", niin hoidetaan kyyti puhelimessa."
        );
      }
    } catch (virhe) {
      console.error("Lomakkeen lähetys epäonnistui:", virhe);
      naytaIlmoitus(
        ilmoitusalue,
        "virhe",
        "Yhteyttä ei saatu – tarkista verkkoyhteytesi. Voit myös soittaa suoraan numeroon " + PUHELIN + "."
      );
    } finally {
      lahetaNappi.disabled = false;
      lahetaNappi.textContent = "Lähetä varauspyyntö";
    }
  });

  /* Virhemerkintä pois heti kun kenttää korjataan */
  lomake.querySelectorAll("input, textarea, select").forEach((kentta) => {
    kentta.addEventListener("input", () => {
      const kaari = kentta.closest(".kentta");
      if (kaari) kaari.classList.remove("virhe");
    });
  });
}

/* ---------- Ilmoituslaatikko ---------- */
function naytaIlmoitus(kohde, tyyppi, teksti) {
  if (!kohde) return;
  const laatikko = document.createElement("div");
  laatikko.className = "ilmoitus ilmoitus--" + tyyppi;
  laatikko.setAttribute("role", tyyppi === "virhe" ? "alert" : "status");
  laatikko.textContent = teksti;
  kohde.innerHTML = "";
  kohde.appendChild(laatikko);
  kohde.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
