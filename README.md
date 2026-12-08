# Planner

Planner de disciplină pentru Marian & Andreea - fiecare cu pagina lui
(`#/marian`, `#/andreea`), plus pagina Acasă (`#/`). Pagina personală are
trei taburi: **Ziua** (bifezi pe zile, cu bandă de calendar), **Săptămâna**
(tabel) și **Citire**. Telefonul ține minte ultima pagină deschisă.

**Ce urmărim**

| Domeniu | Obicei | Cine | Când |
|---|---|---|---|
| Cuvântul | Evanghelii + Fapte, 1 capitol/zi (117 zile, din 8 dec 2026) | amândoi | zilnic |
| Cuvântul | Restanțele din planul vechi (Noul Testament) | Marian | bonus |
| Biserică | Marți, joi, duminică dimineața, duminică seara (fiecare bifează pentru el) | amândoi | - |
| Mișcare | 30 min mișcare / plimbare | amândoi | zilnic |
| Mișcare | Sală (bifezi când mergi, de obicei luni - vineri) | Marian | bonus |
| Alimentație | Fără fast food | amândoi | zilnic |
| Alimentație | Fără cafeină (bifat seara), fără ciocolată | Andreea | zilnic |
| Vioară | Repetat vioara (în alte zile se poate bifa ca bonus) | Andreea | joi-duminică |

## Date-uri

Pagina `#/date-uri`: amintirile (grupate pe luni, cu căutare, adăugare, editare
la atingere) și lista de idei („Am făcut-o” cere titlul și data, apoi mută ideea
la amintiri). Sunt comune și stau în `planner/marian`, câmpul `shared`
(`shared.dates`, `shared.ideas`), ca să nu fie nevoie de reguli Firestore noi.
Lista nu e în cod, doar în baza de date.

**Aniversări** (tabul al treilea): `shared.events`, fiecare cu `t`, `d` și
`r` = `yearly` / `monthly` / `once`. Arată câte zile mai sunt și a câta oară e
(ani sau luni). Notificarea de dimineață anunță aniversările de azi și de
mâine, iar cea de seară pe cele de mâine.

## Notificări (8:00 și 21:00)

- **8:00** - ce ai de citit azi, dacă e biserică, dacă e zi de vioară (Andreea).
- **21:00** - ce n-ai bifat încă (sau „Totul bifat azi!”).

**Pe iPhone (iOS 16.4+):** Safari → Share → „Adaugă pe ecranul principal”,
deschide **Planner** de pe ecran, intră pe pagina ta și apasă clopoțelul de lângă nume → „Activează
notificările”. Fiecare își activează notificările pe telefonul lui.

**Cine le trimite:** un Cloudflare Worker gratuit ([notify/](notify/)) cu cron.
Citește progresul din Firestore și trimite Web Push direct (fără biblioteci,
doar WebCrypto). Telefoanele abonate stau în `planner/<persoana>.push`.

Configurare (o singură dată, din folderul `notify/`):

```bash
npx wrangler login
npx wrangler secret put VAPID_PRIVATE_KEY   # cheia privată VAPID (nu intră în repo)
npx wrangler secret put TEST_SECRET         # orice parolă, pentru testul manual
npx wrangler deploy
```

Cheia publică VAPID e în [core.js](core.js). Workerul n-are adresă publică (`workers_dev = false`); test manual de pe calculator:
`VAPID_PRIVATE_KEY=... node notify/cli.mjs morning --send marian`
Verificare locală a textelor, fără trimitere: `node notify/cli.mjs morning`.

Obiceiurile se modifică din lista `HABITS` din [core.js](core.js)
(`people`, `days`: 0 = duminică … 6 = sâmbătă, `optional`/`target`).

Progresul se salvează în **Firebase Firestore** și se sincronizează în timp
real între telefoane. Dacă Firebase pică, se salvează local (`localStorage`).
Pentru teste fără să atingi datele reale, deschide pagina cu `?local` în URL.

---

> **Status: configurat.** Proiectul Firebase `planner-971c6` e conectat și
> testat. Pașii de mai jos sunt păstrați ca referință, dacă vrei să refaci
> configurarea sau să muți site-ul pe alt proiect.

## Configurare Firebase (o singură dată)

### 1. Creează proiectul

1. Intră pe <https://console.firebase.google.com> și apasă **Add project**.
2. Nume: `planner` (sau ce vrei). Google Analytics poate fi dezactivat.

### 2. Creează baza de date

1. În meniul din stânga: **Build → Firestore Database → Create database**.
2. Alege regiunea `eur3 (europe-west)`.
3. Pornește în **production mode** (regulile le punem la pasul 4).

### 3. Ia config-ul aplicației web

1. **Project settings** (rotița din stânga sus) → secțiunea **Your apps**.
2. Apasă iconița **`</>`** (Web) și înregistrează aplicația (fără hosting).
3. Firebase îți arată un obiect `firebaseConfig`. Copiază valorile în
   [index.html](index.html), în blocul `FIREBASE_CONFIG`:

```js
const FIREBASE_CONFIG = {
  apiKey: "AIza...",
  authDomain: "planner-xxxx.firebaseapp.com",
  projectId: "planner-xxxx",
  storageBucket: "planner-xxxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

Cheia `apiKey` de la Firebase **nu e un secret** - e proiectată să stea în cod
public. Accesul real e controlat de regulile de la pasul următor.

### 4. Pune regulile de securitate

**Firestore Database → Rules**, înlocuiește tot cu:

```
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {

    // Doar documentele "marian" si "andreea" din colectia "planner"
    // pot fi citite si scrise. Restul bazei de date e blocata.
    match /planner/{person} {
      allow read, write: if person in ['marian', 'andreea'];
    }
  }
}
```

Apasă **Publish**.

> Notă: site-ul e fără parolă, așa cum ai cerut - oricine are link-ul poate
> bifa. Regulile de mai sus limitează stricat ce se poate scrie (doar cele două
> documente), dar nu împiedică o persoană străină care are link-ul să bifeze.

### 5. Autorizează domeniul

**Authentication → Settings → Authorized domains** - adaugă domeniul de pe care
servești site-ul (ex. `galanmarian.github.io`). `localhost` e deja permis.

---

## Cum sunt stocate datele

Colecția `planner`, câte un document per persoană:

```
planner/marian = {
  days: { d0: true, d110: "20261209", ... },  // planul vechi (Noul Testament)
  ev:   { c0: "20261208", ... },              // Evanghelii + Fapte (valoarea = ziua citirii)
  h:    { "20261208": { nofast: true, bis_ma: true } },  // obiceiuri pe zile
  updatedAt: 1765...
}
```

Regulile Firestore nu trebuie schimbate: totul stă tot în documentele
`planner/marian` și `planner/andreea`.

## Rulare locală

Fișierul folosește module ES, deci trebuie servit prin HTTP (nu `file://`):

```bash
python3 -m http.server 8000
```

Apoi deschide <http://localhost:8000>.
