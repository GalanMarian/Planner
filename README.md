# Planner

Plan de citire a Noului Testament pentru Marian & Andreea.

Progresul fiecăruia se salvează într-o bază de date online (**Firebase
Firestore**), deci bifările se văd de pe orice telefon sau laptop și se
sincronizează în timp real între dispozitive.

Dacă Firebase nu e configurat (sau conexiunea pică), site-ul cade automat pe
`localStorage`, exact ca varianta veche — nu se pierde nimic.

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

Cheia `apiKey` de la Firebase **nu e un secret** — e proiectată să stea în cod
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

> Notă: site-ul e fără parolă, așa cum ai cerut — oricine are link-ul poate
> bifa. Regulile de mai sus limitează stricat ce se poate scrie (doar cele două
> documente), dar nu împiedică o persoană străină care are link-ul să bifeze.

### 5. Autorizează domeniul

**Authentication → Settings → Authorized domains** — adaugă domeniul de pe care
servești site-ul (ex. `galanmarian.github.io`). `localhost` e deja permis.

---

## Cum sunt stocate datele

Colecția `planner`, câte un document per persoană:

```
planner/marian   → { days: { d0: true, d3: true, ... }, updatedAt: 1753... }
planner/andreea  → { days: { d0: true, ... },           updatedAt: 1753... }
```

`d0` = prima zi din plan, `d1` = a doua ș.a.m.d.

Prima dată când deschizi site-ul după configurare, bifările existente din
`localStorage` sunt urcate automat în Firestore, ca să nu se piardă progresul de
până acum.

## Rulare locală

Fișierul folosește module ES, deci trebuie servit prin HTTP (nu `file://`):

```bash
python3 -m http.server 8000
```

Apoi deschide <http://localhost:8000>.
