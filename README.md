# Taksi Mikkeli – VO-LA Verner Oy

Responsiivinen taksiyrityksen sivusto. Rakenne noudattaa nykyisen sivuston sisältöä,
mutta laajennettuna omalla kuljettajasivulla ja ylläpitonäkymällä, jolla kuljettajia
voi lisätä ja poistaa ilman koodin muokkaamista.
PdZuA@BywaUw0SMvmD&#z(%a

## Tiedostot

```
Taxi/
├── index.html              Etusivu: hero, palvelut, Kela-taksi, UKK, varauslomake
├── kuljettajat.html        Kuljettajien esittelysivu (haku, suodatus, modaali)
├── admin.html              Ylläpito: kuljettajien lisäys, muokkaus ja poisto
├── kuvat/                  Logo, sivuston valokuvat ja kuljettajien kuvat
├── css/
│   └── style.css           Koko sivuston tyylit + responsiivisuus
└── js/
    ├── kuljettajat.js      JULKAISTUT kuljettajat – tämän kävijät näkevät
    ├── kuljettajat-data.js Tietojen käsittely + korttien HTML-generointi
    ├── main.js             Valikko, UKK-haitari, varauslomake
    ├── kuljettajat-sivu.js Kuljettajasivun haku, järjestys ja modaali
    └── admin.js            Ylläpidon logiikka, kuvien käsittely, julkaisu
```

## Kuvat

| Tiedosto                      | Käyttö                                                  | Koko   |
| ----------------------------- | ------------------------------------------------------- | ------ |
| `kuvat/Headerlogo.png`        | Logo navipalkissa ja alatunnisteessa, linkki etusivulle | 22 kt  |
| `kuvat/favicon.png`           | Selaimen välilehden kuvake                              | 10 kt  |
| `kuvat/taksi-satama.jpg`      | Etusivun hero + kuljettajasivun otsikkotausta           | 209 kt |
| `kuvat/taksi-jarvi.jpg`       | "Miksi valita" -osion taustakuva                        | 146 kt |
| `kuvat/mikko-muttilainen.jpg` | Mikon kuva kuljettajakortissa                           | 140 kt |

Alkuperäiset pakkaamattomat valokuvat (yhteensä 2,9 Mt) ovat tallessa kansiossa
`kuvat/alkuperaiset/`. Sivusto ei käytä niitä – kansion voi poistaa ennen julkaisua.
Verkkokäyttöön kuvat on pienennetty yhteensä noin 0,5 megatavuun, mikä on
olennaista mobiilikäyttäjille.

Logon taustan sävy on sama `#071923` kuin sivuston tumman palkin, joten se
sulautuu siihen saumattomasti. Siksi navipalkki on läpinäkymätön eikä
läpikuultava – muuten logon ympärille jäisi näkyvä laatikko.

## Julkaistu sisältö vs. luonnos

Kuljettajatiedoilla on kaksi tasoa:

|               | Missä                                 | Kuka näkee                        |
| ------------- | ------------------------------------- | --------------------------------- |
| **Julkaistu** | `js/kuljettajat.js` + `kuvat/`-kansio | Kaikki sivuston kävijät           |
| **Luonnos**   | Selaimen localStorage                 | Vain ylläpitäjä omalla koneellaan |

Ylläpidossa tehdyt muutokset menevät ensin luonnokseen. Kun painat
**Julkaise sivustolle**, selain lataa valmiit tiedostot, jotka kopioidaan
sivuston kansioon – vasta silloin muutokset näkyvät kävijöille.

Ylläpidon yläosassa näkyy tila: keltainen palkki kertoo julkaisemattomista
muutoksista, vihreä siitä että sivusto on ajan tasalla.

## Yhteystiedot sivustolla

| Tieto              | Arvo                    |
| ------------------ | ----------------------- |
| Yritys             | VO-LA Verner Oy         |
| Puhelin            | 040 511 8663            |
| Sähköposti         | mikko@taksimikkeli.com  |
| Kela-taksin tilaus | 0800 415 700 (maksuton) |
| Auton numero       | 12944                   |

Tiedot ovat HTML-tiedostoissa. Jos numero tai osoite muuttuu, hae ja korvaa se
kaikista kolmesta HTML-tiedostosta sekä tiedostosta `js/kuljettajat-data.js`.

## Käyttö

Avaa `index.html` selaimessa. Sivusto ei tarvitse tietokantaa eikä asennuksia.

Paikallista testausta varten kannattaa käyttää pientä palvelinta, koska osa
selaimista rajoittaa tallennustilaa `file://`-osoitteessa:

```
python -m http.server 8000
```

## Ylläpito (admin.html)

| Kenttä         | Arvo        |
| -------------- | ----------- |
| Käyttäjätunnus | `admin`     |
| Salasana       | `taksi2026` |

Tunnukset vaihdetaan tiedoston `js/admin.js` alusta (vakiot `TUNNUS` ja `SALASANA`).
Kirjautuminen tapahtuu selaimessa: se estää vahingossa muokkaamisen, mutta se ei ole
palvelinpuolen suojaus. Jos sivusto viedään verkkoon, admin-sivu kannattaa suojata
palvelimen puolella (esim. `.htaccess`-salasana).

Ylläpidossa voi:

- lisätä kuljettajan: nimi, titteli, puhelin, sähköposti, auto, autonumero, kokemus,
  päivystysaika, kielet, erikoisalat, kuva ja esittelyteksti
- muokata ja poistaa kuljettajia
- lisätä kaksi keksittyä esimerkkikuljettajaa kokeilua varten (poista ennen julkaisua)
- palauttaa alkuperäisen kuljettajalistan
- viedä ja tuoda varmuuskopion JSON-tiedostona (kuvat mukana)
- seurata käytettyä tallennustilaa
- nähdä esikatselun siitä, miltä kortit näyttävät sivustolla

## Kuvan lisääminen ja julkaisu

Ylläpidon **Kuva**-kentässä voi:

- klikata pudotusaluetta ja valita kuvan tietokoneelta
- raahata kuvatiedoston alueelle
- liittää kuvan leikepöydältä (Ctrl+V)
- vaihtoehtoisesti antaa kuvan verkko-osoitteen erilliseen kenttään

Kuva pienennetään automaattisesti enintään 800 pikselin levyiseksi ja muunnetaan
JPEG-muotoon (laatu 0,82). Jos kuvaa ei ole, kortissa näytetään nimikirjaimet.

**Julkaisu kaikille kävijöille:**

1. Paina ylläpidossa **🚀 Julkaise sivustolle**
2. Selain lataa tiedostot (salli tarvittaessa useiden tiedostojen lataus):
   - `kuljettajat.js`
   - jokaisen kuvan .jpg-tiedosto, nimettynä kuljettajan mukaan
     (esim. `mikko-muttilainen.jpg`)
3. Kopioi `kuljettajat.js` kansioon `js/` (korvaa vanha)
4. Kopioi .jpg-tiedostot kansioon `kuvat/`
5. Päivitä sivu (Ctrl+F5)

Tämän jälkeen kuvat ovat tavallisia kuvatiedostoja, jotka näkyvät kaikille
kävijöille kaikilla laitteilla – eivät enää vain ylläpitäjän selaimessa.

Kuvat voi myös lisätä käsin: kopioi kuva `kuvat/`-kansioon ja kirjoita nimi
tiedostoon `js/kuljettajat.js`, esimerkiksi `"kuva": "kuvat/mikko.jpg"`.

Ennen julkaisua muutoksia voi katsella painikkeella **Esikatsele ↗**, joka avaa
kuljettajasivun osoitteella `kuljettajat.html?esikatselu`. Silloin sivulla näkyy
keltainen palkki muistutuksena siitä, ettei tämä ole se mitä kävijät näkevät.

Säädöt (`js/admin.js`):

```js
const KUVA_MAKSIMILEVEYS = 800; // pikseliä
const KUVA_LAATU = 0.82; // JPEG-laatu
const VAROITUSRAJA_KT = 900; // varoita tätä isommista kuvista
```

## Varauslomake (Formspree)

Etusivun ennakkovarauslomake lähettää varauspyynnöt sähköpostiin Formspreen kautta.
Palvelinta ei tarvita.

Päätepiste on lomakkeen `action`-attribuutissa tiedostossa `index.html`:

```
https://formspree.io/f/xppanqqa
```

Lähetys tapahtuu `js/main.js`:ssä `fetch`-kutsulla JSON-muodossa, jolloin kävijä
pysyy sivulla ja saa suomenkielisen ilmoituksen. Lomakkeessa on myös `action` ja
`method="POST"`, joten se toimii varajärjestelmänä silloinkin, jos JavaScript on
pois käytöstä – silloin selain siirtyy Formspreen omalle kiitossivulle.

Sähköpostiin tulevat kenttien nimet ovat suomeksi (`Nimi`, `Puhelin`,
`Päivämäärä`, `Kellonaika`, `Noutopaikka`, `Määränpää`, `Matkustajia`,
`Toivekuljettaja`, `Lisätiedot`), joten viesti on luettavaa ilman tulkkausta.
Otsikkorivi muodostetaan automaattisesti muotoon
`Ennakkovaraus: Matti Meikäläinen – 2026-09-01 klo 08:30`.

Erityiskentät:

| Kenttä     | Merkitys                                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------------------------- |
| `email`    | Asiakkaan vapaaehtoinen sähköposti. Formspree asettaa sen vastausosoitteeksi, jolloin viestiin voi vastata suoraan. |
| `_subject` | Sähköpostin otsikkorivi.                                                                                            |
| `_gotcha`  | Piilokenttä roskapostibotteja vastaan. Jos se on täytetty, Formspree hylkää lähetyksen.                             |

**Vastaanottajan vaihtaminen:** sähköpostiosoite ei ole koodissa vaan Formspreen
hallintapaneelissa. Kun sivusto siirtyy Mikolle, vaihda vastaanottaja siellä –
tai luo uusi lomake ja päivitä päätepiste `index.html`:ään.

**Ilmaisen tason raja** on 50 lähetystä kuukaudessa.

## Luonnoksen tallennuspaikka

Ylläpidon luonnos on selaimen `localStorage`-varastossa avaimella
`taksimikkeli_kuljettajat_luonnos`. Se on työversio, ei julkaistu sisältö:

- luonnos on selainkohtainen eikä näy kävijöille
- selaimen sivustotietojen tyhjennys nollaa luonnoksen
- tallennustilaa on noin 5 Mt, joten kuvia mahtuu kymmeniä

Ota **Vie varmuuskopio** -tiedosto talteen isompien muutosten jälkeen. Sen saa
palautettua **Tuo varmuuskopio** -painikkeella myös toisella koneella.
Varsinainen turva on kuitenkin julkaistu `js/kuljettajat.js`, joka on osa
sivustoa.

## Kuljettajakortit HTML-elementteinä

Kortit rakennetaan JavaScriptillä `document.createElement`-kutsuilla
(`js/kuljettajat-data.js`, funktio `luoKuljettajaKortti`). Jokainen kortti on
`<article>`, jonka sisällä on kuva-alue, `<h3>`-nimi, titteli, esittelyteksti,
tietorivit sekä erikoisalat `<span>`-tageina ja soita-/sähköpostinapit.
Teksti asetetaan aina `textContent`-ominaisuudella, joten ylläpidosta syötetty
sisältö ei voi rikkoa sivun rakennetta.

## Responsiivisuus

- Mobiili (< 560 px): yksipalstainen asettelu, täysleveät napit, pinottu suodatin
- Tabletti (560–980 px): kaksipalstaiset ruudukot, hampurilaisvalikko alle 820 px
- Työpöytä (> 980 px): kaksipalstainen hero, moniosaiset ruudukot
- Ruudukot käyttävät `auto-fit`/`minmax`-tekniikkaa, joten kortit asettuvat
  automaattisesti ruudun leveyden mukaan
- Fonttikoot skaalautuvat `clamp()`-funktiolla
- Admin-taulukko vierii vaakasuunnassa kapealla näytöllä
- `prefers-reduced-motion` -tuki animaatioiden poistoon

## Ennen julkaisua

- [ ] Tarkista yhteystiedot, hintakuvaukset ja UKK-vastaukset yrittäjän kanssa
- [ ] Poista mahdolliset esimerkkikuljettajat
- [ ] Vaihda ylläpidon salasana
- [ ] Testaa varauslomake kerran oikeasti ja tarkista että viesti tulee perille
      (myös roskapostikansio) – Formspree voi pyytää vahvistamaan lomakkeen
      ensimmäisellä lähetyskerralla
- [ ] Vaihda Formspreen vastaanottajaksi Mikon sähköposti, kun sivusto siirtyy hänelle
