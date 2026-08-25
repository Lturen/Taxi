/* =========================================================
   kuljettajat-sivu.js
   Kuljettajat-sivun haku, suodatus, järjestys ja
   lisätietomodaali.
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const lista = document.getElementById("kuljettajat-lista");
  if (!lista) return;

  const haku = document.getElementById("haku");
  const erikoisalaValinta = document.getElementById("erikoisala-suodatin");
  const jarjestysValinta = document.getElementById("jarjestys");
  const tulosmaara = document.getElementById("tulosmaara");

  const modaali = document.getElementById("kuljettaja-modaali");
  const modaaliSisus = document.getElementById("modaali-sisus");
  const suljeNappi = modaali ? modaali.querySelector(".modaali__sulje") : null;

  let kaikki = KuljettajaVarasto.julkinen();

  /* ---------- Erikoisalavalikko rakennetaan datasta ---------- */
  function taytaErikoisalat() {
    if (!erikoisalaValinta) return;
    const nykyinen = erikoisalaValinta.value;
    const alat = new Set();
    kaikki.forEach((k) => (k.erikoisalat || []).forEach((a) => alat.add(a)));

    erikoisalaValinta.innerHTML = "";
    const kaikkiVaihtoehto = document.createElement("option");
    kaikkiVaihtoehto.value = "";
    kaikkiVaihtoehto.textContent = "Kaikki erikoisalat";
    erikoisalaValinta.appendChild(kaikkiVaihtoehto);

    [...alat].sort((a, b) => a.localeCompare(b, "fi")).forEach((ala) => {
      const o = document.createElement("option");
      o.value = ala;
      o.textContent = ala;
      erikoisalaValinta.appendChild(o);
    });
    erikoisalaValinta.value = [...alat].includes(nykyinen) ? nykyinen : "";
  }

  /* ---------- Suodatus + järjestys ---------- */
  function suodatettu() {
    const teksti = (haku ? haku.value : "").trim().toLowerCase();
    const ala = erikoisalaValinta ? erikoisalaValinta.value : "";
    const jarjestys = jarjestysValinta ? jarjestysValinta.value : "nimi";

    let tulos = kaikki.filter((k) => {
      const osuu =
        !teksti ||
        [k.nimi, k.auto, k.titteli, k.kuvaus, (k.erikoisalat || []).join(" "), (k.kielet || []).join(" ")]
          .join(" ")
          .toLowerCase()
          .includes(teksti);
      const alaOsuu = !ala || (k.erikoisalat || []).includes(ala);
      return osuu && alaOsuu;
    });

    tulos.sort((a, b) => {
      if (jarjestys === "kokemus") return (Number(b.kokemus) || 0) - (Number(a.kokemus) || 0);
      if (jarjestys === "auto") return (a.auto || "").localeCompare(b.auto || "", "fi");
      return (a.nimi || "").localeCompare(b.nimi || "", "fi");
    });

    return tulos;
  }

  /* ---------- Piirto ---------- */
  function piirra() {
    const tulos = suodatettu();
    piirraKuljettajat(lista, tulos, {
      tyhjaTeksti: "Hakuehdoilla ei löytynyt kuljettajia. Kokeile toista hakusanaa."
    });

    /* Lisätään jokaiseen korttiin "Lue lisää" -painike */
    lista.querySelectorAll(".kuljettaja").forEach((kortti) => {
      const alaosa = kortti.querySelector(".kuljettaja__alaosa");
      if (!alaosa) return;
      const nappi = document.createElement("button");
      nappi.type = "button";
      nappi.className = "nappi nappi--pieni";
      nappi.style.background = "var(--surface-alt)";
      nappi.style.color = "var(--teksti)";
      nappi.textContent = "Lue lisää";
      nappi.addEventListener("click", () => avaaModaali(kortti.dataset.id));
      alaosa.appendChild(nappi);
    });

    if (tulosmaara) {
      const n = tulos.length;
      tulosmaara.textContent =
        n === 0
          ? "Ei tuloksia"
          : n === 1
          ? "1 kuljettaja"
          : n + " kuljettajaa" + (n === kaikki.length ? "" : " (kaikkiaan " + kaikki.length + ")");
    }
  }

  /* ---------- Modaali ---------- */
  function avaaModaali(id) {
    const k = kaikki.find((x) => x.id === id);
    if (!k || !modaali || !modaaliSisus) return;

    modaaliSisus.innerHTML = "";

    const otsikko = document.createElement("h2");
    otsikko.id = "modaali-otsikko";
    otsikko.textContent = k.nimi;
    modaaliSisus.appendChild(otsikko);

    const titteli = document.createElement("p");
    titteli.className = "kuljettaja__titteli";
    titteli.style.marginBottom = "18px";
    titteli.textContent = k.titteli || "Kuljettaja";
    modaaliSisus.appendChild(titteli);

    if (k.kuvaus) {
      const kuvaus = document.createElement("p");
      kuvaus.style.color = "var(--teksti-vaalea)";
      kuvaus.style.marginBottom = "20px";
      kuvaus.textContent = k.kuvaus;
      modaaliSisus.appendChild(kuvaus);
    }

    const tiedot = document.createElement("div");
    tiedot.className = "kuljettaja__tiedot";
    tiedot.style.marginBottom = "20px";
    [
      ["🚗", "Auto", k.auto],
      ["🔢", "Auton numero", k.autonumero],
      ["⭐", "Kokemus", k.kokemus ? k.kokemus + " vuotta" : ""],
      ["🕒", "Päivystys", k.paivystys],
      ["🌐", "Kielet", (k.kielet || []).join(", ")],
      ["📞", "Puhelin", k.puhelin],
      ["✉️", "Sähköposti", k.sahkoposti]
    ].forEach(([ikoni, otsikkoTeksti, arvo]) => {
      if (!arvo) return;
      const rivi = document.createElement("div");
      rivi.className = "kuljettaja__tieto";
      const i = document.createElement("span");
      i.textContent = ikoni;
      i.setAttribute("aria-hidden", "true");
      const b = document.createElement("b");
      b.textContent = otsikkoTeksti + ":";
      const t = document.createElement("span");
      t.textContent = String(arvo);
      rivi.append(i, b, t);
      tiedot.appendChild(rivi);
    });
    modaaliSisus.appendChild(tiedot);

    if ((k.erikoisalat || []).length) {
      const tagit = document.createElement("div");
      tagit.className = "tagit";
      tagit.style.marginBottom = "22px";
      k.erikoisalat.forEach((ala) => {
        const tagi = document.createElement("span");
        tagi.className = "tagi";
        tagi.textContent = ala;
        tagit.appendChild(tagi);
      });
      modaaliSisus.appendChild(tagit);
    }

    if (k.puhelin) {
      const soita = document.createElement("a");
      soita.className = "nappi nappi--ensisijainen";
      soita.href = "tel:" + puhelinLinkki(k.puhelin);
      soita.textContent = "📞 Soita " + k.puhelin;
      modaaliSisus.appendChild(soita);
    }

    modaali.classList.add("nakyy");
    document.body.style.overflow = "hidden";
    if (suljeNappi) suljeNappi.focus();
  }

  function suljeModaali() {
    if (!modaali) return;
    modaali.classList.remove("nakyy");
    document.body.style.overflow = "";
  }

  if (suljeNappi) suljeNappi.addEventListener("click", suljeModaali);
  if (modaali) {
    modaali.addEventListener("click", (e) => {
      if (e.target === modaali) suljeModaali();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") suljeModaali();
  });

  /* ---------- Tapahtumakuuntelijat ---------- */
  if (haku) haku.addEventListener("input", piirra);
  if (erikoisalaValinta) erikoisalaValinta.addEventListener("change", piirra);
  if (jarjestysValinta) jarjestysValinta.addEventListener("change", piirra);

  /* Päivittyy jos admin-sivu muokkaa tietoja toisessa välilehdessä */
  window.addEventListener("storage", (e) => {
    if (e.key === KuljettajaVarasto.AVAIN) {
      kaikki = KuljettajaVarasto.julkinen();
      taytaErikoisalat();
      piirra();
    }
  });

  /* ---------- Käynnistys ---------- */
  taytaErikoisalat();
  piirra();
});
