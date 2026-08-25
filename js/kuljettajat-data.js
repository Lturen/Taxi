/* =========================================================
   kuljettajat-data.js
   Kuljettajien tiedot + korttien HTML-elementtien luonti.

   KAKSI TASOA:

   1) JULKAISTU  – tiedosto js/kuljettajat.js ja kuvat/-kansio.
      Tämän näkevät sivuston kaikki kävijät. Julkiset sivut
      lukevat aina tämän.

   2) LUONNOS    – selaimen localStorage. Vain ylläpitäjän oma
      työversio. Muutokset tulevat kävijöille näkyviin vasta
      kun ylläpidosta painetaan "Julkaise sivustolle" ja
      ladatut tiedostot kopioidaan sivuston kansioon.
   ========================================================= */

const KuljettajaVarasto = (() => {
  const AVAIN = "taksimikkeli_kuljettajat_luonnos";

  /** Julkaistu lista tiedostosta js/kuljettajat.js. */
  function julkaistut() {
    if (typeof JULKAISTUT_KULJETTAJAT === "undefined" || !Array.isArray(JULKAISTUT_KULJETTAJAT)) {
      console.warn("js/kuljettajat.js puuttuu tai on virheellinen.");
      return [];
    }
    return JULKAISTUT_KULJETTAJAT.map((k) => ({ ...k }));
  }

  /** Onko sivu avattu ylläpidon esikatselutilassa (?esikatselu). */
  function esikatselutila() {
    return new URLSearchParams(window.location.search).has("esikatselu");
  }

  /** Mitä sivuston kävijälle näytetään. */
  function julkinen() {
    return esikatselutila() ? lataa() : julkaistut();
  }

  /* Vanha nimi säilytetään yhteensopivuuden vuoksi. */
  const OLETUKSET = julkaistut();

  /* ---- Esimerkkikuljettajat: keksittyjä, ladataan vain ylläpidon
     painikkeella kokeilua varten. Nämä eivät näy sivustolla ennen
     kuin ne on erikseen lisätty. ---- */
  const ESIMERKIT = [
    {
      nimi: "Anna Esimerkki",
      titteli: "Kuljettaja",
      puhelin: "040 000 0001",
      sahkoposti: "",
      auto: "Volkswagen Caravelle",
      autonumero: "12945",
      kokemus: 9,
      kielet: ["suomi", "englanti", "ruotsi"],
      erikoisalat: ["Perhekuljetukset", "Esteetön kyyti", "Lentokenttäkuljetukset"],
      kuvaus:
        "Esimerkkikuljettaja. Ajaa tilataksia, johon mahtuu jopa kahdeksan matkustajaa. Poista tai muokkaa tämä kortti ylläpitosivulla.",
      kuva: "",
      paivystys: "ma–pe 06–22"
    },
    {
      nimi: "Jari Esimerkki",
      titteli: "Kuljettaja",
      puhelin: "040 000 0002",
      sahkoposti: "",
      auto: "Tesla Model Y",
      autonumero: "12946",
      kokemus: 6,
      kielet: ["suomi", "englanti"],
      erikoisalat: ["Sähköauto", "Ennakkovaraukset", "Yritysajot"],
      kuvaus:
        "Esimerkkikuljettaja. Ajaa täysin sähköistä taksia. Poista tai muokkaa tämä kortti ylläpitosivulla.",
      kuva: "",
      paivystys: "ma–la 07–23"
    }
  ];

  /* ---- Perustoiminnot ---- */

  /** Ylläpidon luonnos. Ensimmäisellä kerralla kopioidaan julkaistusta. */
  function lataa() {
    try {
      const raaka = localStorage.getItem(AVAIN);
      if (raaka === null) {
        const alku = julkaistut();
        tallenna(alku);
        return alku;
      }
      const data = JSON.parse(raaka);
      return Array.isArray(data) ? data : [];
    } catch (e) {
      console.warn("Luonnoksen lataus epäonnistui:", e);
      return julkaistut();
    }
  }

  function tallenna(lista) {
    try {
      localStorage.setItem(AVAIN, JSON.stringify(lista));
      return true;
    } catch (e) {
      console.error("Tallennus epäonnistui:", e);
      return false;
    }
  }

  function uusiId() {
    return "k" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  /** Palauttaa lisätyn kuljettajan tai null, jos tallennus ei onnistunut
      (esimerkiksi selaimen tallennustila täynnä suurista kuvista). */
  function lisaa(kuljettaja) {
    const lista = lataa();
    const uusi = { ...kuljettaja, id: uusiId() };
    lista.push(uusi);
    return tallenna(lista) ? uusi : null;
  }

  function paivita(id, muutokset) {
    const lista = lataa();
    const i = lista.findIndex((k) => k.id === id);
    if (i === -1) return null;
    lista[i] = { ...lista[i], ...muutokset, id };
    return tallenna(lista) ? lista[i] : null;
  }

  function poista(id) {
    const lista = lataa();
    const uusiLista = lista.filter((k) => k.id !== id);
    tallenna(uusiLista);
    return lista.length !== uusiLista.length;
  }

  function hae(id) {
    return lataa().find((k) => k.id === id) || null;
  }

  /** Hylkää luonnoksen muutokset ja palaa julkaistuun versioon. */
  function palautaOletukset() {
    const julkaistu = julkaistut();
    tallenna(julkaistu);
    return julkaistu;
  }

  /* ---- Julkaisumuoto ----
     Luonnoksessa kuva on data-URL. Julkaistussa tiedostossa se on
     polku kuvat/-kansioon. Tämä muunnos tehdään samalla tavalla
     sekä julkaistaessa että verrattaessa, jotta "julkaisemattomat
     muutokset" -tila pysyy oikeana. */

  /** "Mikko Muttilainen" -> "mikko-muttilainen" */
  function kuvatiedostonNimi(nimi) {
    return (
      (nimi || "kuljettaja")
        .toLowerCase()
        .replace(/[äå]/g, "a")
        .replace(/ö/g, "o")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "kuljettaja"
    );
  }

  /** Kenttien järjestys vakioidaan, jotta vertailu on luotettava. */
  function jarjesta(k) {
    return {
      id: k.id,
      nimi: k.nimi,
      titteli: k.titteli,
      puhelin: k.puhelin,
      sahkoposti: k.sahkoposti,
      auto: k.auto,
      autonumero: k.autonumero,
      kokemus: k.kokemus,
      paivystys: k.paivystys,
      kielet: k.kielet,
      erikoisalat: k.erikoisalat,
      kuvaus: k.kuvaus,
      kuva: k.kuva
    };
  }

  /**
   * Muuntaa luonnoksen julkaistavaan muotoon.
   * @returns {{lista: Array, kuvat: Array<{nimi: string, dataUrl: string}>}}
   */
  function julkaistavaMuoto(lista) {
    const kaytetyt = new Set();
    const kuvat = [];

    const tulos = lista.map((k) => {
      const kopio = { ...k };
      if (typeof kopio.kuva === "string" && kopio.kuva.startsWith("data:")) {
        const perus = kuvatiedostonNimi(kopio.nimi);
        let nimi = perus + ".jpg";
        let laskuri = 2;
        while (kaytetyt.has(nimi)) nimi = perus + "-" + laskuri++ + ".jpg";
        kaytetyt.add(nimi);
        kuvat.push({ nimi, dataUrl: kopio.kuva });
        kopio.kuva = "kuvat/" + nimi;
      }
      return jarjesta(kopio);
    });

    return { lista: tulos, kuvat };
  }

  /** Onko luonnoksessa muutoksia, joita ei ole vielä julkaistu? */
  function onJulkaisemattomia() {
    const luonnos = JSON.stringify(julkaistavaMuoto(lataa()).lista);
    const julkaistu = JSON.stringify(julkaistut().map(jarjesta));
    return luonnos !== julkaistu;
  }

  function tyhjenna() {
    tallenna([]);
  }

  /** Lisää keksityt esimerkkikuljettajat listan perään (ylläpidon painike). */
  function lisaaEsimerkit() {
    ESIMERKIT.forEach((e) => lisaa(e));
    return lataa();
  }

  /** Korvaa koko listan (JSON-tuonti). */
  function korvaaKaikki(lista) {
    if (!Array.isArray(lista)) return false;
    const siivottu = lista
      .filter((k) => k && typeof k === "object" && k.nimi)
      .map((k) => ({ ...k, id: k.id || uusiId() }));
    return tallenna(siivottu);
  }

  /** Kuinka monta kilotavua varasto vie (kuvat mukaan lukien). */
  function kokoKt() {
    const raaka = localStorage.getItem(AVAIN) || "";
    return Math.round((raaka.length / 1024) * 10) / 10;
  }

  return {
    /* julkiset sivut */
    julkinen, julkaistut, esikatselutila,
    /* ylläpidon luonnos */
    lataa, tallenna, lisaa, paivita, poista, hae,
    palautaOletukset, tyhjenna, lisaaEsimerkit, korvaaKaikki, kokoKt,
    onJulkaisemattomia, julkaistavaMuoto, kuvatiedostonNimi,
    OLETUKSET, ESIMERKIT, AVAIN
  };
})();

/* =========================================================
   Apufunktiot
   ========================================================= */

/** Muuttaa nimen nimikirjaimiksi, esim. "Anna Kinnunen" -> "AK" */
function nimikirjaimet(nimi) {
  return (nimi || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((osa) => osa.charAt(0).toUpperCase())
    .join("");
}

/** Puhelinnumero linkkimuotoon: "040 511 8663" -> "+358405118663" */
function puhelinLinkki(numero) {
  const puhdas = (numero || "").replace(/[^\d+]/g, "");
  if (puhdas.startsWith("0")) return "+358" + puhdas.slice(1);
  return puhdas;
}

/* =========================================================
   HTML-elementtien luonti
   Kortit rakennetaan createElement + textContent -tavalla,
   jolloin admin-sivulta syötetty teksti ei voi rikkoa sivua.
   ========================================================= */

/**
 * Rakentaa yhden kuljettajakortin HTML-elementteinä.
 * @param {Object} k kuljettajan tiedot
 * @param {Object} asetukset { naytaNappi: boolean }
 * @returns {HTMLElement} article-elementti
 */
function luoKuljettajaKortti(k, asetukset = {}) {
  const { naytaNappi = true } = asetukset;

  const kortti = document.createElement("article");
  kortti.className = "kuljettaja";
  kortti.dataset.id = k.id;

  /* --- Kuva-alue --- */
  const kuvaAlue = document.createElement("div");
  kuvaAlue.className = "kuljettaja__kuva";
  if (k.kuva) {
    const img = document.createElement("img");
    img.src = k.kuva;
    img.alt = "Kuljettaja " + (k.nimi || "");
    img.loading = "lazy";
    img.addEventListener("error", () => {
      img.remove();
      kuvaAlue.prepend(document.createTextNode(nimikirjaimet(k.nimi)));
    });
    kuvaAlue.appendChild(img);
  } else {
    kuvaAlue.textContent = nimikirjaimet(k.nimi);
  }
  if (k.autonumero) {
    const nro = document.createElement("span");
    nro.className = "kuljettaja__auto";
    nro.textContent = "Auto " + k.autonumero;
    kuvaAlue.appendChild(nro);
  }
  kortti.appendChild(kuvaAlue);

  /* --- Sisältö --- */
  const sisalto = document.createElement("div");
  sisalto.className = "kuljettaja__sisalto";

  const nimi = document.createElement("h3");
  nimi.className = "kuljettaja__nimi";
  nimi.textContent = k.nimi || "Nimetön kuljettaja";
  sisalto.appendChild(nimi);

  const titteli = document.createElement("p");
  titteli.className = "kuljettaja__titteli";
  titteli.textContent = k.titteli || "Kuljettaja";
  sisalto.appendChild(titteli);

  if (k.kuvaus) {
    const kuvaus = document.createElement("p");
    kuvaus.className = "kuljettaja__kuvaus";
    kuvaus.textContent = k.kuvaus;
    sisalto.appendChild(kuvaus);
  }

  /* --- Tiedot --- */
  const tiedot = document.createElement("div");
  tiedot.className = "kuljettaja__tiedot";

  const rivit = [
    ["🚗", "Auto", k.auto],
    ["⭐", "Kokemus", k.kokemus ? k.kokemus + " vuotta" : ""],
    ["🕒", "Päivystys", k.paivystys],
    ["🌐", "Kielet", Array.isArray(k.kielet) ? k.kielet.join(", ") : k.kielet]
  ];

  rivit.forEach(([ikoni, otsikko, arvo]) => {
    if (!arvo) return;
    const rivi = document.createElement("div");
    rivi.className = "kuljettaja__tieto";
    const i = document.createElement("span");
    i.textContent = ikoni;
    i.setAttribute("aria-hidden", "true");
    const b = document.createElement("b");
    b.textContent = otsikko + ":";
    const t = document.createElement("span");
    t.textContent = String(arvo);
    rivi.append(i, b, t);
    tiedot.appendChild(rivi);
  });
  sisalto.appendChild(tiedot);

  /* --- Erikoisalat tageina --- */
  if (Array.isArray(k.erikoisalat) && k.erikoisalat.length) {
    const tagit = document.createElement("div");
    tagit.className = "tagit";
    k.erikoisalat.forEach((ala) => {
      const tagi = document.createElement("span");
      tagi.className = "tagi";
      tagi.textContent = ala;
      tagit.appendChild(tagi);
    });
    sisalto.appendChild(tagit);
  }

  /* --- Alaosan napit --- */
  if (naytaNappi) {
    const alaosa = document.createElement("div");
    alaosa.className = "kuljettaja__alaosa";

    if (k.puhelin) {
      const soita = document.createElement("a");
      soita.className = "nappi nappi--ensisijainen nappi--pieni";
      soita.href = "tel:" + puhelinLinkki(k.puhelin);
      soita.textContent = "📞 " + k.puhelin;
      alaosa.appendChild(soita);
    }
    if (k.sahkoposti) {
      const posti = document.createElement("a");
      posti.className = "nappi nappi--tumma nappi--pieni";
      posti.href = "mailto:" + k.sahkoposti;
      posti.textContent = "✉ Sähköposti";
      alaosa.appendChild(posti);
    }
    if (alaosa.children.length) sisalto.appendChild(alaosa);
  }

  kortti.appendChild(sisalto);
  return kortti;
}

/**
 * Piirtää kuljettajat annettuun säiliöön.
 * @param {HTMLElement} kohde
 * @param {Array} lista
 * @param {Object} asetukset { raja, naytaNappi, tyhjaTeksti }
 */
function piirraKuljettajat(kohde, lista, asetukset = {}) {
  if (!kohde) return;
  const { raja = 0, naytaNappi = true, tyhjaTeksti = "Yhtään kuljettajaa ei löytynyt." } = asetukset;

  kohde.innerHTML = "";
  const naytettavat = raja > 0 ? lista.slice(0, raja) : lista;

  if (!naytettavat.length) {
    const tyhja = document.createElement("div");
    tyhja.className = "tyhja-tila";
    tyhja.style.gridColumn = "1 / -1";
    const ikoni = document.createElement("span");
    ikoni.className = "ikoni";
    ikoni.textContent = "🚕";
    const teksti = document.createElement("p");
    teksti.textContent = tyhjaTeksti;
    tyhja.append(ikoni, teksti);
    kohde.appendChild(tyhja);
    return;
  }

  const palat = document.createDocumentFragment();
  naytettavat.forEach((k) => palat.appendChild(luoKuljettajaKortti(k, { naytaNappi })));
  kohde.appendChild(palat);
}
