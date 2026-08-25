/* =========================================================
   admin.js
   Ylläpitosivun toiminnot: kirjautuminen, kuljettajien
   lisäys, muokkaus ja poisto sekä esikatselu.

   HUOM: Tämä on harjoitustyö. Kirjautuminen tapahtuu
   selaimessa eikä korvaa oikeaa palvelinpuolen tunnistusta.
   ========================================================= */

const TUNNUS = "admin";
const SALASANA = "taksi2026";
const ISTUNTO_AVAIN = "taksi_admin_istunto";

document.addEventListener("DOMContentLoaded", () => {
  /* --- Näkymät --- */
  const kirjautumisnakyma = document.getElementById("kirjautumisnakyma");
  const hallintanakyma = document.getElementById("hallintanakyma");

  /* --- Kirjautuminen --- */
  const kirjautumislomake = document.getElementById("kirjautumislomake");
  const kirjautumisIlmoitus = document.getElementById("kirjautumis-ilmoitus");
  const uloskirjaus = document.getElementById("uloskirjaus");

  /* --- Kuljettajalomake --- */
  const lomake = document.getElementById("kuljettajalomake");
  const idKentta = document.getElementById("kuljettaja-id");
  const lomakeOtsikko = document.getElementById("lomake-otsikko");
  const lomakeKuvaus = document.getElementById("lomake-kuvaus");
  const tallennaNappi = document.getElementById("tallenna-nappi");
  const peruutaNappi = document.getElementById("peruuta-nappi");
  const ilmoitusalue = document.getElementById("admin-ilmoitus");

  /* --- Taulukko ja työkalut --- */
  const runko = document.getElementById("admin-taulukko-runko");
  const adminHaku = document.getElementById("admin-haku");
  const esikatselu = document.getElementById("admin-esikatselu");

  /* --- Kuvan valinta --- */
  const kuvaPudotus = document.getElementById("kuvapudotus");
  const kuvaTiedosto = document.getElementById("k-kuvatiedosto");
  const kuvaEsikatselu = document.getElementById("kuvaesikatselu");
  const kuvaEsikatseluKuva = document.getElementById("kuvaesikatselu-kuva");
  const kuvaEsikatseluTieto = document.getElementById("kuvaesikatselu-tieto");
  const kuvaUrl = document.getElementById("k-kuva");

  /* Valittu kuva data-URL-muodossa. Tämä tallentuu kuljettajan tietoihin. */
  let valittuKuva = "";

  /* =======================================================
     Kirjautuminen
     ======================================================= */

  function onKirjautunut() {
    return sessionStorage.getItem(ISTUNTO_AVAIN) === "1";
  }

  function naytaNakyma() {
    const sisalla = onKirjautunut();
    kirjautumisnakyma.hidden = sisalla;
    kirjautumisnakyma.style.display = sisalla ? "none" : "";
    hallintanakyma.hidden = !sisalla;
    if (sisalla) paivitaKaikki();
  }

  kirjautumislomake.addEventListener("submit", (e) => {
    e.preventDefault();
    const kayttaja = document.getElementById("kayttaja").value.trim();
    const salasana = document.getElementById("salasana").value;

    if (kayttaja === TUNNUS && salasana === SALASANA) {
      sessionStorage.setItem(ISTUNTO_AVAIN, "1");
      naytaNakyma();
    } else {
      naytaIlmoitusAdmin(kirjautumisIlmoitus, "virhe", "Väärä käyttäjätunnus tai salasana.");
      document.getElementById("salasana").value = "";
      document.getElementById("salasana").focus();
    }
  });

  uloskirjaus.addEventListener("click", () => {
    sessionStorage.removeItem(ISTUNTO_AVAIN);
    naytaNakyma();
  });

  /* =======================================================
     Kuvan liittäminen suoraan kortin tietoihin

     Kuva luetaan tiedostosta, pienennetään canvasilla ja
     tallennetaan base64-muotoisena data-URL:na kuljettajan
     kuva-kenttään. Näin kuvaa ei tarvitse olla verkossa:
     se on osa kortin tietoja ja piirtyy suoraan <img>-
     elementtiin.
     ======================================================= */

  const KUVA_MAKSIMILEVEYS = 800;   // pikseliä
  const KUVA_LAATU = 0.82;          // JPEG-laatu
  const VAROITUSRAJA_KT = 900;      // varoita tätä isommista kuvista

  /** Pienentää kuvan ja palauttaa sen data-URL-muodossa. */
  function pienennaKuva(tiedosto) {
    return new Promise((resolve, reject) => {
      const lukija = new FileReader();
      lukija.onerror = () => reject(new Error("Tiedoston luku epäonnistui."));
      lukija.onload = () => {
        const kuva = new Image();
        kuva.onerror = () => reject(new Error("Tiedosto ei ole kelvollinen kuva."));
        kuva.onload = () => {
          const suhde = Math.min(1, KUVA_MAKSIMILEVEYS / kuva.width);
          const leveys = Math.round(kuva.width * suhde);
          const korkeus = Math.round(kuva.height * suhde);

          const kangas = document.createElement("canvas");
          kangas.width = leveys;
          kangas.height = korkeus;
          const piirto = kangas.getContext("2d");

          /* Valkoinen pohja, jotta läpinäkyvä PNG ei muutu mustaksi */
          piirto.fillStyle = "#ffffff";
          piirto.fillRect(0, 0, leveys, korkeus);
          piirto.drawImage(kuva, 0, 0, leveys, korkeus);

          resolve({
            dataUrl: kangas.toDataURL("image/jpeg", KUVA_LAATU),
            leveys,
            korkeus
          });
        };
        kuva.src = lukija.result;
      };
      lukija.readAsDataURL(tiedosto);
    });
  }

  /** Näyttää esikatselun ja piilottaa pudotusalueen. */
  function naytaKuvaEsikatselu(lahde, tieto) {
    valittuKuva = lahde;
    kuvaEsikatseluKuva.src = lahde;
    kuvaEsikatseluTieto.textContent = tieto || "";
    kuvaEsikatselu.hidden = false;
    kuvaPudotus.hidden = true;
  }

  /** Tyhjentää valitun kuvan. */
  function tyhjennaKuva() {
    valittuKuva = "";
    kuvaEsikatseluKuva.removeAttribute("src");
    kuvaEsikatseluTieto.textContent = "";
    kuvaEsikatselu.hidden = true;
    kuvaPudotus.hidden = false;
    kuvaTiedosto.value = "";
    document.getElementById("kuva-virhe").style.display = "none";
  }

  /** Käsittelee käyttäjän valitseman tiedoston. */
  async function kasitteleKuvatiedosto(tiedosto) {
    const virhe = document.getElementById("kuva-virhe");
    virhe.style.display = "none";

    if (!tiedosto || !tiedosto.type.startsWith("image/")) {
      virhe.style.display = "block";
      return;
    }

    try {
      const tulos = await pienennaKuva(tiedosto);
      const kokoKt = Math.round(tulos.dataUrl.length / 1024);

      naytaKuvaEsikatselu(
        tulos.dataUrl,
        tiedosto.name + " · " + tulos.leveys + "×" + tulos.korkeus + " px · " + kokoKt + " kt"
      );
      kuvaUrl.value = "";

      if (kokoKt > VAROITUSRAJA_KT) {
        naytaIlmoitusAdmin(
          ilmoitusalue,
          "info",
          "Kuva on suuri (" + kokoKt + " kt). Selaimen tallennustila on noin 5 Mt, joten käytä mieluummin pienempiä kuvia."
        );
      }
    } catch (e) {
      virhe.textContent = e.message;
      virhe.style.display = "block";
    }
  }

  /* Klikkaus ja näppäimistö avaavat tiedostovalitsimen */
  kuvaPudotus.addEventListener("click", () => kuvaTiedosto.click());
  kuvaPudotus.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      kuvaTiedosto.click();
    }
  });

  kuvaTiedosto.addEventListener("change", () => {
    if (kuvaTiedosto.files && kuvaTiedosto.files[0]) kasitteleKuvatiedosto(kuvaTiedosto.files[0]);
  });

  /* Raahaus ja pudotus */
  ["dragenter", "dragover"].forEach((tapahtuma) => {
    kuvaPudotus.addEventListener(tapahtuma, (e) => {
      e.preventDefault();
      kuvaPudotus.classList.add("ylla");
    });
  });
  ["dragleave", "drop"].forEach((tapahtuma) => {
    kuvaPudotus.addEventListener(tapahtuma, (e) => {
      e.preventDefault();
      kuvaPudotus.classList.remove("ylla");
    });
  });
  kuvaPudotus.addEventListener("drop", (e) => {
    const tiedosto = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (tiedosto) kasitteleKuvatiedosto(tiedosto);
  });

  /* Leikepöydältä liittäminen (Ctrl+V) kun lomake on näkyvissä */
  document.addEventListener("paste", (e) => {
    if (hallintanakyma.hidden) return;
    const kohteet = e.clipboardData && e.clipboardData.items;
    if (!kohteet) return;
    for (const kohde of kohteet) {
      if (kohde.type.startsWith("image/")) {
        kasitteleKuvatiedosto(kohde.getAsFile());
        break;
      }
    }
  });

  document.getElementById("poista-kuva-nappi").addEventListener("click", tyhjennaKuva);

  /* Verkko-osoite vaihtoehtona tiedostolle */
  kuvaUrl.addEventListener("input", () => {
    if (kuvaUrl.value.trim()) {
      valittuKuva = "";
      kuvaEsikatselu.hidden = true;
      kuvaPudotus.hidden = false;
      kuvaTiedosto.value = "";
    }
  });

  /* =======================================================
     Kuljettajien lisäys ja muokkaus
     ======================================================= */

  function pilkuistaListaksi(arvo) {
    return (arvo || "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function lueLomake() {
    return {
      nimi: document.getElementById("k-nimi").value.trim(),
      titteli: document.getElementById("k-titteli").value.trim() || "Kuljettaja",
      puhelin: document.getElementById("k-puhelin").value.trim(),
      sahkoposti: document.getElementById("k-sahkoposti").value.trim(),
      auto: document.getElementById("k-auto").value.trim(),
      autonumero: document.getElementById("k-autonumero").value.trim(),
      kokemus: document.getElementById("k-kokemus").value ? Number(document.getElementById("k-kokemus").value) : "",
      paivystys: document.getElementById("k-paivystys").value.trim(),
      kielet: pilkuistaListaksi(document.getElementById("k-kielet").value),
      erikoisalat: pilkuistaListaksi(document.getElementById("k-erikoisalat").value),
      /* Tiedostosta valittu kuva menee URL:n edelle */
      kuva: valittuKuva || document.getElementById("k-kuva").value.trim(),
      kuvaus: document.getElementById("k-kuvaus").value.trim()
    };
  }

  function merkitseVirhe(kenttaId, onVirhe) {
    const kentta = document.getElementById(kenttaId);
    const kaari = kentta ? kentta.closest(".kentta") : null;
    if (kaari) kaari.classList.toggle("virhe", onVirhe);
    return !onVirhe;
  }

  function validoi(tiedot) {
    let ok = true;
    ok = merkitseVirhe("k-nimi", tiedot.nimi.length < 2) && ok;
    ok = merkitseVirhe("k-puhelin", !/^[+\d][\d\s-]{6,}$/.test(tiedot.puhelin)) && ok;
    ok = merkitseVirhe("k-sahkoposti", tiedot.sahkoposti !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tiedot.sahkoposti)) && ok;
    ok = merkitseVirhe("k-kokemus", tiedot.kokemus !== "" && (tiedot.kokemus < 0 || tiedot.kokemus > 60)) && ok;
    return ok;
  }

  lomake.addEventListener("submit", (e) => {
    e.preventDefault();
    const tiedot = lueLomake();

    if (!validoi(tiedot)) {
      naytaIlmoitusAdmin(ilmoitusalue, "virhe", "Tarkista punaisella merkityt kentät.");
      const eka = lomake.querySelector(".kentta.virhe input");
      if (eka) eka.focus();
      return;
    }

    const id = idKentta.value;
    const tulos = id ? KuljettajaVarasto.paivita(id, tiedot) : KuljettajaVarasto.lisaa(tiedot);

    if (!tulos) {
      naytaIlmoitusAdmin(
        ilmoitusalue,
        "virhe",
        "Tallennus epäonnistui – selaimen tallennustila on todennäköisesti täynnä. " +
          "Poista tarpeettomia kuvia tai käytä pienempiä kuvatiedostoja."
      );
      return;
    }

    naytaIlmoitusAdmin(
      ilmoitusalue,
      "ok",
      id
        ? "Kuljettajan " + tiedot.nimi + " tiedot päivitettiin."
        : "Kuljettaja " + tiedot.nimi + " lisättiin sivustolle."
    );

    nollaaLomake();
    paivitaKaikki();
  });

  function nollaaLomake() {
    lomake.reset();
    idKentta.value = "";
    tyhjennaKuva();
    lomakeOtsikko.textContent = "Lisää uusi kuljettaja";
    lomakeKuvaus.textContent = "Täytä kuljettajan tiedot. Tähdellä merkityt kentät ovat pakollisia.";
    tallennaNappi.textContent = "Lisää kuljettaja";
    peruutaNappi.hidden = true;
    lomake.querySelectorAll(".kentta.virhe").forEach((k) => k.classList.remove("virhe"));
  }

  peruutaNappi.addEventListener("click", () => {
    nollaaLomake();
    ilmoitusalue.innerHTML = "";
  });

  function aloitaMuokkaus(id) {
    const k = KuljettajaVarasto.hae(id);
    if (!k) return;

    idKentta.value = k.id;
    document.getElementById("k-nimi").value = k.nimi || "";
    document.getElementById("k-titteli").value = k.titteli || "";
    document.getElementById("k-puhelin").value = k.puhelin || "";
    document.getElementById("k-sahkoposti").value = k.sahkoposti || "";
    document.getElementById("k-auto").value = k.auto || "";
    document.getElementById("k-autonumero").value = k.autonumero || "";
    document.getElementById("k-kokemus").value = k.kokemus || "";
    document.getElementById("k-paivystys").value = k.paivystys || "";
    document.getElementById("k-kielet").value = (k.kielet || []).join(", ");
    document.getElementById("k-erikoisalat").value = (k.erikoisalat || []).join(", ");
    document.getElementById("k-kuvaus").value = k.kuvaus || "";

    /* Kuva: data-URL näytetään esikatseluna, verkko-osoite tekstikentässä */
    tyhjennaKuva();
    if (k.kuva && k.kuva.startsWith("data:")) {
      naytaKuvaEsikatselu(k.kuva, "Tallennettu kuva · " + Math.round(k.kuva.length / 1024) + " kt");
      kuvaUrl.value = "";
    } else if (k.kuva) {
      kuvaUrl.value = k.kuva;
    }

    lomakeOtsikko.textContent = "Muokkaa kuljettajaa: " + k.nimi;
    lomakeKuvaus.textContent = "Tee muutokset ja tallenna. Voit peruuttaa muokkauksen alta.";
    tallennaNappi.textContent = "Tallenna muutokset";
    peruutaNappi.hidden = false;

    lomake.scrollIntoView({ behavior: "smooth", block: "start" });
    document.getElementById("k-nimi").focus();
  }

  function poistaKuljettaja(id) {
    const k = KuljettajaVarasto.hae(id);
    if (!k) return;
    const varmistus = window.confirm(
      "Poistetaanko kuljettaja " + k.nimi + "?\n\nToimintoa ei voi peruuttaa."
    );
    if (!varmistus) return;

    KuljettajaVarasto.poista(id);
    if (idKentta.value === id) nollaaLomake();
    naytaIlmoitusAdmin(ilmoitusalue, "info", "Kuljettaja " + k.nimi + " poistettiin.");
    paivitaKaikki();
  }

  /* =======================================================
     Taulukko
     ======================================================= */

  function piirraTaulukko() {
    const hakusana = (adminHaku.value || "").trim().toLowerCase();
    const kaikki = KuljettajaVarasto.lataa();
    const lista = hakusana
      ? kaikki.filter((k) =>
          [k.nimi, k.auto, k.puhelin, (k.erikoisalat || []).join(" ")]
            .join(" ")
            .toLowerCase()
            .includes(hakusana)
        )
      : kaikki;

    runko.innerHTML = "";

    if (!lista.length) {
      const rivi = document.createElement("tr");
      const solu = document.createElement("td");
      solu.colSpan = 6;
      solu.style.textAlign = "center";
      solu.style.padding = "40px 12px";
      solu.style.color = "var(--teksti-vaalea)";
      solu.textContent = hakusana
        ? "Hakusanalla ei löytynyt kuljettajia."
        : "Ei yhtään kuljettajaa. Lisää ensimmäinen yllä olevalla lomakkeella.";
      rivi.appendChild(solu);
      runko.appendChild(rivi);
      return;
    }

    lista.forEach((k) => {
      const rivi = document.createElement("tr");

      /* Nimi + kuva */
      const nimiSolu = document.createElement("td");
      const nimiKaari = document.createElement("div");
      nimiKaari.className = "nimisolu";

      const kuva = document.createElement("div");
      kuva.className = "pikkukuva";
      if (k.kuva) {
        const img = document.createElement("img");
        img.src = k.kuva;
        img.alt = "";
        img.addEventListener("error", () => {
          img.remove();
          kuva.textContent = nimikirjaimet(k.nimi);
        });
        kuva.appendChild(img);
      } else {
        kuva.textContent = nimikirjaimet(k.nimi);
      }

      const nimiTeksti = document.createElement("div");
      const vahva = document.createElement("strong");
      vahva.textContent = k.nimi;
      const pieni = document.createElement("div");
      pieni.style.fontSize = "0.83rem";
      pieni.style.color = "var(--teksti-vaalea)";
      pieni.textContent = k.titteli || "Kuljettaja";
      nimiTeksti.append(vahva, pieni);

      nimiKaari.append(kuva, nimiTeksti);
      nimiSolu.appendChild(nimiKaari);
      rivi.appendChild(nimiSolu);

      /* Puhelin */
      const puhelinSolu = document.createElement("td");
      puhelinSolu.textContent = k.puhelin || "–";
      rivi.appendChild(puhelinSolu);

      /* Auto */
      const autoSolu = document.createElement("td");
      autoSolu.textContent = (k.auto || "–") + (k.autonumero ? " (" + k.autonumero + ")" : "");
      rivi.appendChild(autoSolu);

      /* Kokemus */
      const kokemusSolu = document.createElement("td");
      kokemusSolu.textContent = k.kokemus ? k.kokemus + " v" : "–";
      rivi.appendChild(kokemusSolu);

      /* Erikoisalat */
      const alatSolu = document.createElement("td");
      const tagit = document.createElement("div");
      tagit.className = "tagit";
      (k.erikoisalat || []).slice(0, 3).forEach((ala) => {
        const tagi = document.createElement("span");
        tagi.className = "tagi tagi--harmaa";
        tagi.textContent = ala;
        tagit.appendChild(tagi);
      });
      if (!(k.erikoisalat || []).length) tagit.textContent = "–";
      alatSolu.appendChild(tagit);
      rivi.appendChild(alatSolu);

      /* Toiminnot */
      const toimintoSolu = document.createElement("td");
      const toiminnot = document.createElement("div");
      toiminnot.className = "toiminnot";

      const muokkaa = document.createElement("button");
      muokkaa.type = "button";
      muokkaa.className = "nappi nappi--pieni nappi--tumma";
      muokkaa.textContent = "Muokkaa";
      muokkaa.addEventListener("click", () => aloitaMuokkaus(k.id));

      const poista = document.createElement("button");
      poista.type = "button";
      poista.className = "nappi nappi--pieni nappi--vaara";
      poista.textContent = "Poista";
      poista.addEventListener("click", () => poistaKuljettaja(k.id));

      toiminnot.append(muokkaa, poista);
      toimintoSolu.appendChild(toiminnot);
      rivi.appendChild(toimintoSolu);

      runko.appendChild(rivi);
    });
  }

  /* =======================================================
     Mittarit ja esikatselu
     ======================================================= */

  function paivitaMittarit() {
    const lista = KuljettajaVarasto.lataa();
    const alat = new Set();
    const kielet = new Set();
    let kokemus = 0;

    lista.forEach((k) => {
      (k.erikoisalat || []).forEach((a) => alat.add(a.toLowerCase()));
      (k.kielet || []).forEach((kk) => kielet.add(kk.toLowerCase()));
      kokemus += Number(k.kokemus) || 0;
    });

    document.getElementById("mittari-maara").textContent = lista.length;
    document.getElementById("mittari-kokemus").textContent = kokemus;
    document.getElementById("mittari-erikoisalat").textContent = alat.size;
    document.getElementById("mittari-kielet").textContent = kielet.size;

    const kt = KuljettajaVarasto.kokoKt();
    document.getElementById("mittari-tila").textContent =
      kt >= 1024 ? (Math.round((kt / 1024) * 10) / 10) + " Mt" : kt + " kt";
  }

  function paivitaEsikatselu() {
    piirraKuljettajat(esikatselu, KuljettajaVarasto.lataa(), {
      tyhjaTeksti: "Ei kuljettajia näytettäväksi."
    });
  }

  function paivitaKaikki() {
    piirraTaulukko();
    paivitaMittarit();
    paivitaEsikatselu();
    paivitaJulkaisutila();
  }

  /* =======================================================
     Julkaisu

     Luonnos muunnetaan tiedostoiksi, jotka kopioidaan sivuston
     kansioon. Kuvat irrotetaan data-URL-muodosta tavallisiksi
     .jpg-tiedostoiksi kuvat/-kansioon, ja kuljettajien tiedot
     kirjoitetaan tiedostoon js/kuljettajat.js. Tämän jälkeen
     kuvat näkyvät sivuston kaikille kävijöille.
     ======================================================= */

  const julkaisuModaali = document.getElementById("julkaisu-modaali");
  const julkaisuTiedostot = document.getElementById("julkaisu-tiedostot");

  /** data:image/jpeg;base64,... -> Blob */
  function dataUrlBlobiksi(dataUrl) {
    const [alku, base64] = dataUrl.split(",");
    const tyyppi = (alku.match(/:(.*?);/) || [])[1] || "image/jpeg";
    const merkit = atob(base64);
    const tavut = new Uint8Array(merkit.length);
    for (let i = 0; i < merkit.length; i++) tavut[i] = merkit.charCodeAt(i);
    return new Blob([tavut], { type: tyyppi });
  }

  /** Käynnistää tiedoston latauksen selaimessa. */
  function lataaTiedosto(blob, nimi) {
    const osoite = URL.createObjectURL(blob);
    const linkki = document.createElement("a");
    linkki.href = osoite;
    linkki.download = nimi;
    document.body.appendChild(linkki);
    linkki.click();
    linkki.remove();
    setTimeout(() => URL.revokeObjectURL(osoite), 5000);
  }

  const odota = (ms) => new Promise((r) => setTimeout(r, ms));

  async function julkaise() {
    const luonnos = KuljettajaVarasto.lataa();

    if (!luonnos.length && !window.confirm("Luonnoksessa ei ole yhtään kuljettajaa. Julkaistaanko tyhjä lista?")) {
      return;
    }

    /* 1. Erota kuvat omiksi tiedostoikseen */
    const { lista: julkaistava, kuvat } = KuljettajaVarasto.julkaistavaMuoto(luonnos);
    const kuvatiedostot = kuvat.map((k) => ({ nimi: k.nimi, blob: dataUrlBlobiksi(k.dataUrl) }));

    /* 2. Rakenna js/kuljettajat.js */
    const pvm = new Date().toLocaleDateString("fi-FI");
    const sisalto =
      "/* =========================================================\n" +
      "   kuljettajat.js – JULKAISTUT KULJETTAJAT\n\n" +
      "   Tämän tiedoston sisältö on se, minkä sivuston KAIKKI kävijät\n" +
      "   näkevät. Kuvat ovat tavallisia tiedostoja kuvat/-kansiossa.\n\n" +
      "   Tiedosto on luotu ylläpitosivun \"Julkaise sivustolle\"\n" +
      "   -painikkeella. Voit myös muokata sitä käsin.\n\n" +
      "   Päivitetty: " + pvm + "\n" +
      "   ========================================================= */\n\n" +
      "const JULKAISTUT_KULJETTAJAT = " + JSON.stringify(julkaistava, null, 2) + ";\n";

    /* 3. Lataa tiedostot */
    lataaTiedosto(new Blob([sisalto], { type: "text/javascript;charset=utf-8" }), "kuljettajat.js");
    for (const kuva of kuvatiedostot) {
      await odota(350); // selain sallii latausten jonon paremmin pienellä välillä
      lataaTiedosto(kuva.blob, kuva.nimi);
    }

    /* 4. Luonnos jätetään ennalleen (kuvat säilyvät data-URL-muodossa),
          jotta saman kuvan voi ladata uudelleen, jos kopiointi unohtui.
          Palkki "julkaisemattomia muutoksia" katoaa itsestään, kun uusi
          js/kuljettajat.js on kopioitu paikalleen ja sivu ladataan uudelleen.

       5. Näytä ohje */
    julkaisuTiedostot.innerHTML = "";
    const rivit = [{ nimi: "kuljettajat.js", kohde: "→ kansioon js/" }].concat(
      kuvatiedostot.map((k) => ({ nimi: k.nimi, kohde: "→ kansioon kuvat/" }))
    );
    rivit.forEach((r) => {
      const rivi = document.createElement("div");
      const nimi = document.createElement("strong");
      nimi.textContent = r.nimi;
      const kohde = document.createElement("span");
      kohde.className = "kohde";
      kohde.textContent = r.kohde;
      rivi.append(nimi, kohde);
      julkaisuTiedostot.appendChild(rivi);
    });

    julkaisuModaali.classList.add("nakyy");
    document.body.style.overflow = "hidden";
    paivitaKaikki();
  }

  function suljeJulkaisuModaali() {
    julkaisuModaali.classList.remove("nakyy");
    document.body.style.overflow = "";
  }

  document.getElementById("julkaise-nappi").addEventListener("click", julkaise);
  document.getElementById("julkaisu-sulje").addEventListener("click", suljeJulkaisuModaali);
  julkaisuModaali.addEventListener("click", (e) => {
    if (e.target === julkaisuModaali) suljeJulkaisuModaali();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && julkaisuModaali.classList.contains("nakyy")) suljeJulkaisuModaali();
  });

  /** Näyttää tilapalkin: onko luonnos julkaistu vai ei. */
  function paivitaJulkaisutila() {
    const kesken = KuljettajaVarasto.onJulkaisemattomia();
    document.getElementById("julkaisupalkki").hidden = !kesken;
    document.getElementById("ajantasalla-palkki").hidden = kesken;

    if (kesken) {
      const luonnos = KuljettajaVarasto.lataa().length;
      const julkaistu = KuljettajaVarasto.julkaistut().length;
      document.getElementById("julkaisupalkki-otsikko").textContent =
        luonnos === julkaistu
          ? "Sinulla on julkaisemattomia muutoksia"
          : "Julkaisematta: " + luonnos + " kuljettajaa luonnoksessa, " + julkaistu + " sivustolla";
    }
  }

  /* =======================================================
     Työkalut
     ======================================================= */

  adminHaku.addEventListener("input", piirraTaulukko);

  document.getElementById("vie-nappi").addEventListener("click", () => {
    const data = JSON.stringify(KuljettajaVarasto.lataa(), null, 2);
    const blob = new Blob([data], { type: "application/json" });
    const linkki = document.createElement("a");
    linkki.href = URL.createObjectURL(blob);
    linkki.download = "kuljettajat-" + new Date().toISOString().split("T")[0] + ".json";
    linkki.click();
    URL.revokeObjectURL(linkki.href);
    naytaIlmoitusAdmin(ilmoitusalue, "info", "Varmuuskopio ladattiin. Kuvat ovat tiedostossa mukana.");
  });

  /* Varmuuskopion tuonti */
  const tuoTiedosto = document.getElementById("tuo-tiedosto");
  document.getElementById("tuo-nappi").addEventListener("click", () => tuoTiedosto.click());
  tuoTiedosto.addEventListener("change", () => {
    const tiedosto = tuoTiedosto.files && tuoTiedosto.files[0];
    if (!tiedosto) return;

    const lukija = new FileReader();
    lukija.onload = () => {
      try {
        const data = JSON.parse(lukija.result);
        if (!Array.isArray(data)) throw new Error("Tiedosto ei sisällä kuljettajalistaa.");
        if (!window.confirm("Korvataanko nykyiset kuljettajat tiedoston " + data.length + " kuljettajalla?")) return;
        KuljettajaVarasto.korvaaKaikki(data);
        nollaaLomake();
        naytaIlmoitusAdmin(ilmoitusalue, "ok", "Varmuuskopio tuotiin: " + data.length + " kuljettajaa.");
        paivitaKaikki();
      } catch (e) {
        naytaIlmoitusAdmin(ilmoitusalue, "virhe", "Tuonti epäonnistui: " + e.message);
      } finally {
        tuoTiedosto.value = "";
      }
    };
    lukija.readAsText(tiedosto);
  });

  /* Keksityt esimerkkikuljettajat kokeilua varten */
  document.getElementById("esimerkit-nappi").addEventListener("click", () => {
    if (!window.confirm("Lisätäänkö kaksi keksittyä esimerkkikuljettajaa? Ne on tarkoitettu vain kokeiluun – muista poistaa ne ennen sivuston julkaisua.")) return;
    KuljettajaVarasto.lisaaEsimerkit();
    naytaIlmoitusAdmin(ilmoitusalue, "info", "Esimerkkikuljettajat lisättiin. Muista poistaa ne ennen julkaisua.");
    paivitaKaikki();
  });

  document.getElementById("palauta-nappi").addEventListener("click", () => {
    if (!window.confirm("Hylätäänkö julkaisemattomat muutokset ja palataan sivustolla olevaan versioon?")) return;
    KuljettajaVarasto.palautaOletukset();
    nollaaLomake();
    naytaIlmoitusAdmin(ilmoitusalue, "info", "Luonnos palautettiin sivustolla olevaan versioon.");
    paivitaKaikki();
  });

  document.getElementById("tyhjenna-nappi").addEventListener("click", () => {
    if (!window.confirm("Poistetaanko KAIKKI kuljettajat?\n\nToimintoa ei voi peruuttaa.")) return;
    KuljettajaVarasto.tyhjenna();
    nollaaLomake();
    naytaIlmoitusAdmin(ilmoitusalue, "info", "Kaikki kuljettajat poistettiin.");
    paivitaKaikki();
  });

  /* Virhemerkintä pois kun kenttää korjataan */
  lomake.querySelectorAll("input, textarea").forEach((kentta) => {
    kentta.addEventListener("input", () => {
      const kaari = kentta.closest(".kentta");
      if (kaari) kaari.classList.remove("virhe");
    });
  });

  /* =======================================================
     Käynnistys
     ======================================================= */
  naytaNakyma();
});

/* ---------- Ilmoituslaatikko ---------- */
function naytaIlmoitusAdmin(kohde, tyyppi, teksti) {
  if (!kohde) return;
  const laatikko = document.createElement("div");
  laatikko.className = "ilmoitus ilmoitus--" + tyyppi;
  laatikko.setAttribute("role", tyyppi === "virhe" ? "alert" : "status");
  laatikko.textContent = teksti;
  kohde.innerHTML = "";
  kohde.appendChild(laatikko);
  window.setTimeout(() => {
    if (laatikko.parentNode === kohde) laatikko.remove();
  }, 6000);
}
