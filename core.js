// Date comune pentru aplicație (index.html) și pentru notificări (notify/send.mjs).

/* ==================================================================
   CONFIGURARE
================================================================== */
export const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBbtdHzSHbuHrDmRbFs5V22gwvDuGFjVvo",
  authDomain: "planner-971c6.firebaseapp.com",
  projectId: "planner-971c6",
  storageBucket: "planner-971c6.firebasestorage.app",
  messagingSenderId: "626955473061",
  appId: "1:626955473061:web:96604b57bc7d046aea7d4c"
};
export const COLLECTION = "planner";
export const PEOPLE = ["marian", "andreea"];
export const NAMES = { marian: "Marian", andreea: "Andreea" };

// Ziua în care începe planul nou (Evanghelii + Fapte) și obiceiurile.
export const START = new Date(2026, 11, 8); // 8 decembrie 2026

/* ------------------------------------------------------------------
   DOMENII ȘI OBICEIURI
   days: zilele săptămânii (0 = duminică ... 6 = sâmbătă); null = zilnic
   optional: nu intră în scorul zilei (are obiectiv săptămânal)
------------------------------------------------------------------ */
export const DOMAINS = [
  { id: "credinta", name: "Cuvântul",    icon: "book" },
  { id: "biserica", name: "Biserică",    icon: "church" },
  { id: "miscare",  name: "Mișcare",     icon: "walk" },
  { id: "alim",     name: "Alimentație", icon: "leaf" },
  { id: "muzica",   name: "Vioară",      icon: "music" }
];

export const HABITS = [
  { id: "citire",  domain: "credinta", name: "Citire Evanghelii + Fapte", people: ["marian", "andreea"], days: null },
  { id: "bis_ma",  domain: "biserica", name: "Biserică - marți", people: ["marian", "andreea"], days: [2], church: true },
  { id: "bis_jo",  domain: "biserica", name: "Biserică - joi", people: ["marian", "andreea"], days: [4], church: true },
  { id: "bis_dd",  domain: "biserica", name: "Biserică - duminică dimineața", people: ["marian", "andreea"], days: [0], church: true },
  { id: "bis_ds",  domain: "biserica", name: "Biserică - duminică seara", people: ["marian", "andreea"], days: [0], church: true },
  { id: "miscare", domain: "miscare",  name: "30 min mișcare / plimbare", people: ["marian", "andreea"], days: null },
  { id: "sala",    domain: "miscare",  name: "Sală", people: ["marian"], days: null, optional: true, meta: "bifezi când mergi · de obicei luni - vineri" },
  { id: "nofast",  domain: "alim",     name: "Fără fast food", people: ["marian", "andreea"], days: null },
  { id: "nocafe",  domain: "alim",     name: "Fără cafeină", people: ["andreea"], days: null, meta: "bifează seara, la final de zi" },
  { id: "nochoc",  domain: "alim",     name: "Fără ciocolată", people: ["andreea"], days: null },
  { id: "vioara",  domain: "muzica",   name: "Repetat vioara", people: ["andreea"], days: [4, 5, 6, 0], anyDay: true }
];

/* ------------------------------------------------------------------
   PLAN NOU: EVANGHELII + FAPTE (1 capitol pe zi)
------------------------------------------------------------------ */
export const BOOKS = [
  ["Matei", [
    "Genealogia și nașterea lui Isus", "Magii și fuga în Egipt", "Ioan Botezătorul și botezul lui Isus",
    "Ispitirea în pustie; primii ucenici", "Fericirile; sare și lumină", "Tatăl nostru; comori în cer",
    "Nu judecați; casa pe stâncă", "Vindecări și furtuna potolită", "Chemarea lui Matei; vindecări",
    "Trimiterea celor doisprezece", "Veniți la Mine, cei trudiți", "Domnul Sabatului; semnul lui Iona",
    "Pildele Împărăției", "Hrănirea celor 5000; Isus pe ape", "Tradițiile oamenilor; femeia cananeancă",
    "Mărturisirea lui Petru", "Schimbarea la față", "Cine e cel mai mare; iertarea",
    "Căsătoria; tânărul bogat", "Lucrătorii viei; slujirea", "Intrarea în Ierusalim; curățirea Templului",
    "Nunta fiului de împărat; porunca cea mare", "Vai vouă, farisei", "Semnele sfârșitului",
    "Fecioarele, talanții și judecata", "Cina cea de taină; Ghetsimani", "Răstignirea",
    "Învierea și Marea Trimitere"
  ]],
  ["Marcu", [
    "Începutul Evangheliei; primii ucenici", "Paraliticul coborât prin acoperiș", "Alegerea celor doisprezece",
    "Pilda semănătorului; furtuna", "Legiune; fiica lui Iair", "Respins la Nazaret; hrănirea celor 5000",
    "Curat și necurat; femeia sirofeniciană", "Hrănirea celor 4000; mărturisirea lui Petru",
    "Schimbarea la față; băiatul îndrăcit", "Copiii; orbul Bartimeu", "Intrarea în Ierusalim; smochinul",
    "Vierii răi; banul văduvei", "Semnele vremurilor", "Ungerea din Betania; Ghetsimani",
    "Pilat și crucea", "Învierea"
  ]],
  ["Luca", [
    "Vestirea nașterii lui Ioan și a lui Isus", "Nașterea lui Isus; Isus la Templu", "Ioan Botezătorul; genealogia",
    "Ispitirea; sinagoga din Nazaret", "Pescuirea minunată; chemarea lui Levi", "Fericirile și dragostea de vrăjmași",
    "Sutașul; femeia păcătoasă iertată", "Semănătorul; furtuna; fiica lui Iair", "Trimiterea celor 12; schimbarea la față",
    "Samariteanul milos; Marta și Maria", "Tatăl nostru; cereți și vi se va da", "Bogatul nebun; nu vă îngrijorați",
    "Ușa cea strâmtă", "Marele ospăț; prețul uceniciei", "Oaia, banul și fiul pierdut",
    "Ispravnicul necredincios; bogatul și Lazăr", "Iertarea; cei zece leproși", "Văduva stăruitoare; vameșul și fariseul",
    "Zacheu; intrarea în Ierusalim", "Autoritatea lui Isus; vierii", "Banul văduvei; semnele sfârșitului",
    "Cina; Ghetsimani; lepădarea lui Petru", "Răstignirea", "Învierea; drumul spre Emaus"
  ]],
  ["Ioan", [
    "Cuvântul S-a făcut trup", "Nunta din Cana", "Nicodim - nașterea din nou", "Femeia samariteancă",
    "Vindecarea de la Betesda", "Pâinea vieții", "Râuri de apă vie", "Adevărul vă va face slobozi",
    "Orbul din naștere", "Păstorul cel bun", "Învierea lui Lazăr", "Ungerea și intrarea în Ierusalim",
    "Spălarea picioarelor", "Eu sunt calea, adevărul și viața", "Vița și mlădițele", "Lucrarea Duhului Sfânt",
    "Rugăciunea Marelui Preot", "Arestarea și judecata", "Răstignirea", "Mormântul gol; Toma",
    "Pe malul mării; Petru restaurat"
  ]],
  ["Fapte", [
    "Înălțarea; alegerea lui Matia", "Cincizecimea", "Vindecarea ologului", "Petru și Ioan în fața Sinedriului",
    "Anania și Safira", "Alegerea celor șapte", "Cuvântarea și moartea lui Ștefan", "Filip în Samaria; famenul etiopian",
    "Convertirea lui Saul", "Corneliu", "Biserica din Antiohia", "Petru eliberat din temniță",
    "Prima călătorie misionară", "Listra și Derbe", "Sinodul din Ierusalim", "Lidia; temnicerul din Filipi",
    "Tesalonic, Bereea, Atena", "Corint; Priscila și Acuila", "Efes; răscoala argintarilor",
    "Rămas-bun de la prezbiterii din Efes", "Pavel arestat la Ierusalim", "Mărturia lui Pavel",
    "Uneltirea împotriva lui Pavel", "Pavel înaintea lui Felix", "Apelul la Cezarul",
    "Pavel înaintea lui Agripa", "Furtuna și naufragiul", "Pavel la Roma"
  ]]
];

export const GOSPEL = [];
BOOKS.forEach(([book, titles]) =>
  titles.forEach((title, i) => GOSPEL.push({ book, ch: i + 1, title })));

/* ------------------------------------------------------------------
   PLANUL VECHI (Noul Testament) - păstrat pentru restanțele lui Marian.
   Indexul rămâne identic, ca bifările vechi ("d0", "d1"...) să se potrivească.
------------------------------------------------------------------ */
export const NT_RAW = [
  ["1 Iulie 2026", "Romani 1 - Puterea Evangheliei și starea omenirii"],
  ["2 Iulie 2026", "Romani 2 - Judecata dreaptă a lui Dumnezeu"],
  ["3 Iulie 2026", "Romani 3 - Toți au păcătuit; neprihănirea prin credință"],
  ["4 Iulie 2026", "Romani 4 - Avraam, pilda credinței"],
  ["5 Iulie 2026", "Romani 5 - Pacea cu Dumnezeu; Adam și Hristos"],
  ["6 Iulie 2026", "Romani 6 - Morți față de păcat, vii în Hristos"],
  ["7 Iulie 2026", "Romani 7 - Lupta dintre fire și duhovnicie"],
  ["8 Iulie 2026", "Romani 8 - Viața în Duhul; dragostea de neclintit"],
  ["9 Iulie 2026", "Romani 9 - Alegerea suverană a lui Dumnezeu"],
  ["10 Iulie 2026", "Romani 10 - Salvarea este pentru oricine crede"],
  ["11 Iulie 2026", "Romani 11 - Îndurarea lui Dumnezeu pentru Israel și Neamuri"],
  ["12 Iulie 2026", "Romani 12 - Jertfa vie și darurile spirituale"],
  ["13 Iulie 2026", "Romani 13 - Supunerea față de autorități și împlinirea Legii"],
  ["14 Iulie 2026", "Romani 14 - Îngăduința frățească și judecata"],
  ["15 Iulie 2026", "Romani 15 - Primiți-vă unii pe alții; planurile lui Pavel"],
  ["16 Iulie 2026", "Romani 16 - Salutări finale și avertismente"],
  ["17 Iulie 2026", "1 Corinteni 1 - Unitatea în biserică și înțelepciunea Crucii"],
  ["18 Iulie 2026", "1 Corinteni 2 - Descoperirea prin Duhul Sfânt"],
  ["19 Iulie 2026", "1 Corinteni 3 - Temelia creștină și slujitorii"],
  ["20 Iulie 2026", "1 Corinteni 4 - Responsabilitatea apostolilor"],
  ["21 Iulie 2026", "1 Corinteni 5 - Disciplina în biserică"],
  ["22 Iulie 2026", "1 Corinteni 6 - Judecățile dintre frați și curăția trupului"],
  ["23 Iulie 2026", "1 Corinteni 7 - Învățături despre căsătorie și celibat"],
  ["24 Iulie 2026", "1 Corinteni 8 - Carnea jertfită idolilor și conștiința slabă"],
  ["25 Iulie 2026", "1 Corinteni 9 - Drepturile și libertatea apostolului"],
  ["26 Iulie 2026", "1 Corinteni 10 - Pilda istoriei lui Israel și Cina Domnului"],
  ["27 Iulie 2026", "1 Corinteni 11 - Rânduiala în adunare și Sfânta Împărtășanie"],
  ["28 Iulie 2026", "1 Corinteni 12 - Darurile spirituale și Trupul lui Hristos"],
  ["29 Iulie 2026", "1 Corinteni 13 - Imnul dragostei creștine"],
  ["30 Iulie 2026", "1 Corinteni 14 - Vorbirea în limbi și prorocia"],
  ["31 Iulie 2026", "1 Corinteni 15 - Învierea lui Hristos și a morților"],
  ["1 August 2026", "1 Corinteni 16 - Strângerea de ajutoare și îndemnuri finale"],
  ["2 August 2026", "2 Corinteni 1 - Mângâierea în suferință"],
  ["3 August 2026", "2 Corinteni 2 - Iertarea celui pocăit și biruința în Hristos"],
  ["4 August 2026", "2 Corinteni 3 - Slujba Noului Legământ"],
  ["5 August 2026", "2 Corinteni 4 - Comoara din vasele de lut"],
  ["6 August 2026", "2 Corinteni 5 - Locuința cerească și slujba împăcării"],
  ["7 August 2026", "2 Corinteni 6 - Încercările slujirii și chemarea la separare"],
  ["8 August 2026", "2 Corinteni 7 - Bucuria lui Pavel la pocăința corintenilor"],
  ["9 August 2026", "2 Corinteni 8 - Pilda dărniciei macedonenilor"],
  ["10 August 2026", "2 Corinteni 9 - Binecuvântarea dărniciei voioase"],
  ["11 August 2026", "2 Corinteni 10 - Apărarea autorității apostolice"],
  ["12 August 2026", "2 Corinteni 11 - Pavel și apostolii mincinoși"],
  ["13 August 2026", "2 Corinteni 12 - Vedeniile lui Pavel și țepușul în carne"],
  ["14 August 2026", "2 Corinteni 13 - Cercetarea de sine și salutul final"],
  ["15 August 2026", "Galateni 1 - Nu există o altă Evanghelie"],
  ["16 August 2026", "Galateni 2 - Pavel primit de apostoli; mustrarea lui Petru"],
  ["17 August 2026", "Galateni 3 - Justificarea prin credință, nu prin Lege"],
  ["18 August 2026", "Galateni 4 - Fii și moștenitori, nu robi"],
  ["19 August 2026", "Galateni 5 - Libertatea creștină și Roada Duhului"],
  ["20 August 2026", "Galateni 6 - Purtarea poverilor și secerișul spiritual"],
  ["21 August 2026", "Efeseni 1 - Binecuvântările spirituale în Hristos"],
  ["22 August 2026", "Efeseni 2 - Mântuiți prin har; dărâmarea zidului despărțitor"],
  ["23 August 2026", "Efeseni 3 - Taina neamurilor și dragostea lui Hristos"],
  ["24 August 2026", "Efeseni 4 - Unitatea Trupului și înnoirea vieții"],
  ["25 August 2026", "Efeseni 5 - Umblarea în lumină; relațiile dintre soți"],
  ["26 August 2026", "Efeseni 6 - Copii și părinți; Armura lui Dumnezeu"],
  ["27 August 2026", "Filipeni 1 - Viața este Hristos, moartea un câștig"],
  ["28 August 2026", "Filipeni 2 - Smerenia lui Hristos și lumina în lume"],
  ["29 August 2026", "Filipeni 3 - Alergarea spre țintă și adevărata valoare"],
  ["30 August 2026", "Filipeni 4 - Bucuria credinței și pacea inimii"],
  ["31 August 2026", "Coloseni 1 - Supremația și divinitatea lui Hristos"],
  ["1 Septembrie 2026", "Coloseni 2 - Plinătatea în Hristos versus filozofii deșarte"],
  ["2 Septembrie 2026", "Coloseni 3 - Viața nouă în Hristos și relațiile de familie"],
  ["3 Septembrie 2026", "Coloseni 4 - Stăruința în rugăciune și salutări"],
  ["4 Septembrie 2026", "1 Tesaloniceni 1 - Exemplul de credință al tesalonicenilor"],
  ["5 Septembrie 2026", "1 Tesaloniceni 2 - Slujirea curată a lui Pavel printre ei"],
  ["6 Septembrie 2026", "1 Tesaloniceni 3 - Trimiterea lui Timotei și bucuria veștilor"],
  ["7 Septembrie 2026", "1 Tesaloniceni 4 - Trăirea curată și venirea Domnului"],
  ["8 Septembrie 2026", "1 Tesaloniceni 5 - Veghea spirituală și îndemnuri practice"],
  ["9 Septembrie 2026", "2 Tesaloniceni 1 - Mângâiere în prigoniri la venirea Domnului"],
  ["10 Septembrie 2026", "2 Tesaloniceni 2 - Arătarea omului fărădelegii"],
  ["11 Septembrie 2026", "2 Tesaloniceni 3 - Rugăciune și mustrarea celor leneși"],
  ["12 Septembrie 2026", "1 Timotei 1 - Păzirea credinței și învățăturile rătăcite"],
  ["13 Septembrie 2026", "1 Timotei 2 - Rugăciunea publică și rânduiala în adunare"],
  ["14 Septembrie 2026", "1 Timotei 3 - Condițiile pentru episcopi și diaconi"],
  ["15 Septembrie 2026", "1 Timotei 4 - Apostazia din zilele din urmă și slujirea bună"],
  ["16 Septembrie 2026", "1 Timotei 5 - Îngrijirea văduvelor și respectul pentru prezbiteri"],
  ["17 Septembrie 2026", "1 Timotei 6 - Sclavie, mulțumire și cursa bogăției"],
  ["18 Septembrie 2026", "2 Timotei 1 - Păstrarea darului primit și duhul de putere"],
  ["19 Septembrie 2026", "2 Timotei 2 - Soldatul bun al lui Hristos și vasul de cinste"],
  ["20 Septembrie 2026", "2 Timotei 3 - Timpurile grele și insuflarea Scripturii"],
  ["21 Septembrie 2026", "2 Timotei 4 - Propovăduirea Cuvântului și sfârșitul alergării"],
  ["22 Septembrie 2026", "Tit 1 - Rânduirea prezbiterilor și caracterul cretanilor"],
  ["23 Septembrie 2026", "Tit 2 - Învățătura sănătoasă pentru toate vârstele"],
  ["24 Septembrie 2026", "Tit 3 - Ascultarea de autorități și faptele bune"],
  ["25 Septembrie 2026", "Filimon 1 - Primirea sclavului Onisim ca pe un frate"],
  ["26 Septembrie 2026", "Evrei 1 - Hristos, mai presus decât îngerii"],
  ["27 Septembrie 2026", "Evrei 2 - Marele preț al mântuirii și umanitatea lui Hristos"],
  ["28 Septembrie 2026", "Evrei 3 - Isus, mai presus decât Moise"],
  ["29 Septembrie 2026", "Evrei 4 - Odihna poporului lui Dumnezeu și Cuvântul viu"],
  ["30 Septembrie 2026", "Evrei 5 - Hristos, Mare Preot după rânduiala lui Melhisedec"],
  ["1 Octombrie 2026", "Evrei 6 - Îndemn la maturitate spirituală și promisiunea sigură"],
  ["2 Octombrie 2026", "Evrei 7 - Melhisedec și preoția veșnică a lui Hristos"],
  ["3 Octombrie 2026", "Evrei 8 - Noul Legământ cel mai bun"],
  ["4 Octombrie 2026", "Evrei 9 - Cortul pământesc și jertfa unică a lui Hristos"],
  ["5 Octombrie 2026", "Evrei 10 - Jertfa desăvârșită și îndemn la statornicie"],
  ["6 Octombrie 2026", "Evrei 11 - Eroii credinței din vechime"],
  ["7 Octombrie 2026", "Evrei 12 - Alergarea cu stăruință și disciplina Tatălui"],
  ["8 Octombrie 2026", "Evrei 13 - Slujirea plăcută lui Dumnezeu și binecuvântarea"],
  ["9 Octombrie 2026", "Iacov 1 - Credința în încercări și împlinirea Cuvântului"],
  ["10 Octombrie 2026", "Iacov 2 - Părtinirea interzisă; credința fără fapte este moartă"],
  ["11 Octombrie 2026", "Iacov 3 - Îmblânzirea limbii și înțelepciunea de sus"],
  ["12 Octombrie 2026", "Iacov 4 - Prietenia cu lumea și smerenia"],
  ["13 Octombrie 2026", "Iacov 5 - Avertisment pentru bogați; răbdarea și rugăciunea"],
  ["14 Octombrie 2026", "1 Petru 1 - Nădejdea vie și chemarea la sfințenie"],
  ["15 Octombrie 2026", "1 Petru 2 - Piatra vie, neamul sfânt și supunerea"],
  ["16 Octombrie 2026", "1 Petru 3 - Relațiile de familie și suferința pentru adevăr"],
  ["17 Octombrie 2026", "1 Petru 4 - Trăirea pentru Dumnezeu și suferința creștină"],
  ["18 Octombrie 2026", "1 Petru 5 - Îndemnuri pentru prezbiteri și tineri; vegherea"],
  ["19 Octombrie 2026", "2 Petru 1 - Dezvoltarea caracterului creștin și Scriptura sigură"],
  ["20 Octombrie 2026", "2 Petru 2 - Profeții mincinoși și judecata lor"],
  ["21 Octombrie 2026", "2 Petru 3 - Ziua Domnului și făgăduința cerurilor noi"],
  ["22 Octombrie 2026", "1 Ioan 1 - Pășirea în lumină și mărturisirea păcatelor"],
  ["23 Octombrie 2026", "1 Ioan 2 - Hristos, Apărătorul nostru; porunca nouă"],
  ["24 Octombrie 2026", "1 Ioan 3 - Copiii lui Dumnezeu și dragostea frățească"],
  ["25 Octombrie 2026", "1 Ioan 4 - Deosebirea duhurilor; Dumnezeu este dragoste"],
  ["26 Octombrie 2026", "1 Ioan 5 - Biruința prin credință și mărturia despre Fiu"],
  ["27 Octombrie 2026", "2 Ioan 1 - Umblarea în adevăr și dragoste; ferirea de amăgitori"],
  ["28 Octombrie 2026", "3 Ioan 1 - Ospitalitatea creștină și pilda lui Diotref"],
  ["29 Octombrie 2026", "Iuda 1 - Lupta pentru credință și păzirea de rătăciri"],
  ["30 Octombrie 2026", "Apocalipsa 1 - Viziunea lui Ioan despre Hristos cel slăvit"],
  ["31 Octombrie 2026", "Apocalipsa 2 - Scrisori către Efes, Smirna, Pergam și Tiatira"],
  ["1 Noiembrie 2026", "Apocalipsa 3 - Scrisori către Sardes, Filadelfia și Laodiceea"],
  ["2 Noiembrie 2026", "Apocalipsa 4 - Scena tronului ceresc și închinarea"],
  ["3 Noiembrie 2026", "Apocalipsa 5 - Cartea pecetluită și Mielul destoinic"],
  ["4 Noiembrie 2026", "Apocalipsa 6 - Ruperea primelor șase peceți"],
  ["5 Noiembrie 2026", "Apocalipsa 7 - Cei 144.000 și marea mulțime în alb"],
  ["6 Noiembrie 2026", "Apocalipsa 8 - A șaptea pecete și primele patru trâmbițe"],
  ["7 Noiembrie 2026", "Apocalipsa 9 - Trâmbițele a cincea și a șasea; urgiile"],
  ["8 Noiembrie 2026", "Apocalipsa 10 - Îngerul cu cărticica deschisă"],
  ["9 Noiembrie 2026", "Apocalipsa 11 - Cei doi martori și a șaptea trâmbiță"],
  ["10 Noiembrie 2026", "Apocalipsa 12 - Femeia, copilul și balaurul"],
  ["11 Noiembrie 2026", "Apocalipsa 13 - Fiara din mare și fiara din pământ"],
  ["12 Noiembrie 2026", "Apocalipsa 14 - Cântarea celor izbăviți și secerișul pământului"],
  ["13 Noiembrie 2026", "Apocalipsa 15 - Cei șapte îngeri cu ultimele șapte urgii"],
  ["14 Noiembrie 2026", "Apocalipsa 16 - Potirele mâniei lui Dumnezeu"],
  ["15 Noiembrie 2026", "Apocalipsa 17 - Judecata desfrânatei celei mari și a fiarei"],
  ["16 Noiembrie 2026", "Apocalipsa 18 - Căderea Babilonului cel mare"],
  ["17 Noiembrie 2026", "Apocalipsa 19 - Nunta Mielului și întoarcerea triumfală a lui Hristos"],
  ["18 Noiembrie 2026", "Apocalipsa 20 - Împărăția de 1000 de ani și Judecata de Apoi"],
  ["19 Noiembrie 2026", "Apocalipsa 21 - Noul Ierusalim, cerul nou și pământul nou"],
  ["20 Noiembrie 2026", "Apocalipsa 22 - Râul vieții, venirea grabnică și încheierea"]];

// Cheia publică pentru notificări (cea privată stă doar în GitHub Secrets).
export const VAPID_PUBLIC_KEY = "BM1lzJJPlNZ5hASZh7_fQxea0LoMPt5X2B58NGKd0ZCk3xYRoWbW_EjDwsDW2lviuV-4Y1AapgNhA8G4VnUwkRY";

/* ------------------------------------------------------------------
   ANIVERSĂRI
   ev = { t: titlu, d: "YYYYMMDD" (data originală), r: "yearly" | "monthly" | "once", ny?: fără an }
   Întoarce următoarea dată (>= azi), câte zile mai sunt și a câta oară e
   (ani pentru anual, luni pentru lunar).
------------------------------------------------------------------ */
const pad2 = n => String(n).padStart(2, "0");

export function nextOccurrence(ev, todayKey) {
  const y = +todayKey.slice(0, 4), m = +todayKey.slice(4, 6), d = +todayKey.slice(6, 8);
  const oy = +ev.d.slice(0, 4), om = +ev.d.slice(4, 6), od = +ev.d.slice(6, 8);
  const T = Date.UTC(y, m - 1, d);
  // 31 într-o lună scurtă (sau 29 feb) cade pe ultima zi a lunii
  const at = (Y, M, D) => Date.UTC(Y, M - 1, Math.min(D, new Date(Date.UTC(Y, M, 0)).getUTCDate()));
  let t, n;
  if (ev.r === "yearly") {
    t = at(y, om, od); n = y - oy;
    if (t < T) { t = at(y + 1, om, od); n++; }
  } else if (ev.r === "monthly") {
    t = at(y, m, od); n = (y - oy) * 12 + (m - om);
    if (t < T) { const ny = m === 12 ? y + 1 : y, nm = m === 12 ? 1 : m + 1; t = at(ny, nm, od); n++; }
  } else {
    t = Date.UTC(oy, om - 1, od); n = 0;
  }
  const x = new Date(t);
  return {
    days: Math.round((t - T) / 864e5),
    n,
    key: `${x.getUTCFullYear()}${pad2(x.getUTCMonth() + 1)}${pad2(x.getUTCDate())}`
  };
}

/** „1 an”, „3 ani”, „10 luni”, „1 an și 2 luni” - sau "" când nu are sens. */
export function occurrenceLabel(ev, n) {
  // ny = fără an (ex. zi de naștere fără anul nașterii): nu arătăm „a câta oară”
  if (n <= 0 || ev.r === "once" || ev.ny) return "";
  if (ev.r === "yearly") return n === 1 ? "1 an" : `${n} ani`;
  const ani = Math.floor(n / 12), luni = n % 12;
  const a = ani === 1 ? "1 an" : `${ani} ani`, l = luni === 1 ? "1 lună" : `${luni} luni`;
  return ani && luni ? `${a} și ${l}` : ani ? a : l;
}
