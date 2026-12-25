// Boshlang'ich ma'lumotlar (demo rejim va supabase/seed.sql uchun yagona manba).
(function (root) {
  const categories = [
    ["c1", "Tarixiy roman", "Tarixiy davr va shaxslar asosidagi yirik asarlar", "🏛️"],
    ["c2", "Ijtimoiy-psixologik", "Inson ruhiyati va jamiyat haqida asarlar", "🕯️"],
    ["c3", "Mumtoz adabiyot", "G‘azal, doston va mumtoz nasr", "📜"],
    ["c4", "Sarguzasht", "Voqealarga boy, shiddatli hikoyalar", "🧭"],
    ["c5", "Falsafiy asar", "Hayot mazmuni haqida o‘ylashga chorlovchi kitoblar", "🦉"],
    ["c6", "Bolalar va o‘smirlar", "Yosh kitobxonlar sevgan asarlar", "🪁"],
    ["c7", "Dramaturgiya", "Sahna uchun yozilgan asarlar", "🎭"],
    ["c8", "Fantastika va distopiya", "Xayol va kelajak olamlari", "🌌"]
  ].map(([id, name, description, icon]) => ({ id, name, description, icon }));

  const authorRows = [
    ["a01", "Abdulla Qodiriy", "O‘zbekiston", "O‘zbek romanchiligi asoschisi (1894–1938)."],
    ["a02", "Cho‘lpon", "O‘zbekiston", "Shoir, nosir va tarjimon (1897–1938)."],
    ["a03", "Abdulla Qahhor", "O‘zbekiston", "Hikoya va qissa ustasi (1907–1968)."],
    ["a04", "G‘afur G‘ulom", "O‘zbekiston", "Shoir va adib (1903–1966)."],
    ["a05", "Pirimqul Qodirov", "O‘zbekiston", "Tarixiy romanlar muallifi (1928–2010)."],
    ["a06", "O‘tkir Hoshimov", "O‘zbekiston", "O‘zbekiston xalq yozuvchisi (1941–2013)."],
    ["a07", "Odil Yoqubov", "O‘zbekiston", "Romannavis (1926–2009)."],
    ["a08", "Xudoyberdi To‘xtaboyev", "O‘zbekiston", "Bolalar adabiyoti ustasi."],
    ["a09", "Alisher Navoiy", "Temuriylar davlati", "Buyuk shoir va mutafakkir (1441–1501)."],
    ["a10", "Zahiriddin Muhammad Bobur", "Temuriylar", "Shoh, shoir va memuarist (1483–1530)."],
    ["a11", "Fyodor Dostoyevskiy", "Rossiya", "Psixologik roman ustasi (1821–1881)."],
    ["a12", "Antuan de Sent-Ekzyuperi", "Fransiya", "Adib va uchuvchi (1900–1944)."],
    ["a13", "Ernest Xeminguey", "AQSH", "Nobel mukofoti sovrindori (1899–1961)."],
    ["a14", "Paulo Koelo", "Braziliya", "Zamonaviy braziliyalik adib."],
    ["a15", "Lev Tolstoy", "Rossiya", "Jahon adabiyoti klassigi (1828–1910)."],
    ["a16", "Uilyam Shekspir", "Angliya", "Dramaturg va shoir (1564–1616)."],
    ["a17", "Daniel Defo", "Angliya", "Adib va publitsist (taxm. 1660–1731)."],
    ["a18", "Migel de Servantes", "Ispaniya", "Ilk yevropa romanlaridan birining muallifi (1547–1616)."],
    ["a19", "Jorj Oruell", "Buyuk Britaniya", "Adib va publitsist (1903–1950)."],
    ["a20", "Chingiz Aytmatov", "Qirg‘iziston", "Qirg‘iz va rus tillarida yozgan adib (1928–2008)."]
  ];
  const authors = authorRows.map(([id, name, country, bio]) => ({ id, name, country, bio }));

  // id, nom, muallif, janr, kelib chiqishi, birinchi nashr, reyting (namunaviy), rang, mavzular, tavsif
  const rows = [
    ["b01","O‘tkan kunlar","a01","c1","uz","1925",4.9,"#702F3D","muhabbat,tarix,vatan","Otabek va Kumush muhabbati orqali XIX asr Turkistonidagi ziddiyatlar ochib beriladi. O‘zbek adabiyotidagi ilk roman."],
    ["b02","Mehrobdan chayon","a01","c1","uz","1929",4.7,"#3d4a2f","tarix,adolat,muhabbat","Anvar va Ra’no taqdiri, xon saroyidagi fitna va adolatsizlik haqida roman."],
    ["b03","Kecha va kunduz","a02","c2","uz","1936",4.6,"#1f2f45","jamiyat,adolat,oila","Zebi taqdiri misolida mustamlaka davridagi jamiyat va ayol erkinligi masalasi yoritiladi."],
    ["b04","Sarob","a03","c2","uz","1930-yillar",4.3,"#4a3a22","jamiyat,o‘zlikni anglash","Iqtidorli yigit Saidiyning adashishlari va ichki kurashi haqida psixologik roman."],
    ["b05","Shum bola","a04","c4","uz","1936",4.8,"#7a4a21","sarguzasht,hazil,bolalik","Qiziquvchan va topqir bolaning kulgili hamda ibratli sarguzashtlari."],
    ["b06","Yulduzli tunlar","a05","c1","uz","1978",4.8,"#20283d","tarix,vatan,taqdir","Bobur hayoti, uning taxt uchun kurashi, sog‘inchi va ijodi haqida tarixiy roman."],
    ["b07","Dunyoning ishlari","a06","c2","uz","1982",4.9,"#5a2a35","oila,mehr,bolalik","Ona mehri haqidagi samimiy hikoyalardan tuzilgan ta’sirli qissa."],
    ["b08","Ikki eshik orasi","a06","c2","uz","1986",4.8,"#2f3b35","urush,oila,taqdir","Urush va undan keyingi yillarda bir necha avlod boshidan kechirgan sinovlar."],
    ["b09","Ulug‘bek xazinasi","a07","c1","uz","1973",4.6,"#4b3560","tarix,ilm,adolat","Mirzo Ulug‘bek hayotining so‘nggi davri va uning ilmiy merosini saqlab qolish kurashi."],
    ["b10","Sariq devni minib","a08","c6","uz","1968",4.7,"#8a6a1f","sarguzasht,hazil,bolalik","Sehrli qalpoqcha topib olgan Hoshimjonning quvnoq va saboqli sarguzashtlari."],
    ["b11","Xamsa","a09","c3","uz","1483–1485",5.0,"#1d4038","muhabbat,adolat,hikmat","Besh dostondan iborat buyuk asar: axloq, muhabbat, adolat va komillik haqida."],
    ["b12","Boburnoma","a10","c3","uz","XVI asr",4.7,"#5b4024","tarix,safar,taqdir","Boburning voqealar, yurtlar va odamlarni jonli tasvirlagan memuar asari."],
    ["b13","Jinoyat va jazo","a11","c2","world","1866",4.8,"#2b1d1d","vijdon,adolat,o‘zlikni anglash","Raskolnikovning jinoyati va vijdon azobi orqali inson ruhining tubiga nazar."],
    ["b14","Kichkina shahzoda","a12","c5","world","1943",4.9,"#24486a","do‘stlik,mehr,hikmat","Sayyoralararo sayohat qilgan bolakay orqali do‘stlik va mas’uliyat haqida ertak-qissa."],
    ["b15","Chol va dengiz","a13","c5","world","1952",4.6,"#1c4b57","iroda,tabiat,taqdir","Keksa baliqchi Santyagoning ulkan baliq bilan olishuvi va yengilmas irodasi."],
    ["b16","Alkimyogar","a14","c5","world","1988",4.5,"#8a5a2b","orzu,safar,o‘zlikni anglash","Cho‘pon yigit Santyago xazina izlab yo‘lga chiqadi va o‘z taqdirini anglaydi."],
    ["b17","Urush va tinchlik","a15","c1","world","1869",4.8,"#3a3027","urush,tarix,oila","Napoleon urushlari davrida bir necha oila taqdiri aks etgan epik roman."],
    ["b18","Romeo va Juletta","a16","c7","world","1597",4.6,"#6b2233","muhabbat,taqdir,oila","Ikki dushman xonadon farzandlarining fojiali muhabbati."],
    ["b19","Robinzon Kruzo","a17","c4","world","1719",4.5,"#2e5043","sarguzasht,iroda,tabiat","Kimsasiz orolda yillar davomida yashab qolgan dengizchi hikoyasi."],
    ["b20","Don Kixot","a18","c4","world","1605",4.7,"#76521f","sarguzasht,hazil,orzu","Ritsarlik romanlariga berilib ketgan zodagon va sodiq Sancho Pansaning sayohatlari."],
    ["b21","1984","a19","c8","world","1949",4.7,"#40201c","jamiyat,erkinlik","To‘liq nazorat ostidagi jamiyatda erkin fikrlashga urinish haqida distopiya."],
    ["b22","Oq kema","a20","c2","world","1970",4.7,"#2a5870","bolalik,tabiat,vijdon","Ertaklarga ishonuvchi bolakayning kattalar dunyosi bilan to‘qnashuvi."]
  ];
  const featured = ["b01","b06","b07","b11","b14","b13"];
  const books = rows.map((r, i) => ({
    id: r[0], title: r[1], author_id: r[2], category_id: r[3], origin: r[4], publication: r[5], rating: r[6], color: r[7],
    tags: r[8].split(","), description: r[9],
    translation: r[4] === "uz"
      ? "O‘zbek tilidagi asar"
      : "Jahon adabiyoti, o‘zbek tiliga tarjima qilingan. Tarjimon nashrga qarab farq qiladi.",
    cover_url: "", featured: featured.includes(r[0]),
    popularity: Math.round(r[6] * 100) - i,
    created_at: new Date(Date.UTC(2026, 0, 1 + i * 14)).toISOString()
  }));

  // savol, [variantlar], to'g'ri indeks, izoh
  const Q = (t) => t.map(([text, options, correct, explanation]) => ({ text, options, correct, explanation }));
  const assessment = Q([
    ["“O‘tkan kunlar” romanining muallifi kim?",["Abdulla Qodiriy","Cho‘lpon","Oybek","Abdulla Qahhor"],0,"Roman 1920-yillarda Abdulla Qodiriy tomonidan yozilgan."],
    ["Otabek sevib uylangan qizning ismi nima?",["Ra’no","Kumush","Zebi","Gulnor"],1,"Kumush — “O‘tkan kunlar” qahramoni."],
    ["“Xamsa” asarini kim yaratgan?",["Bobur","Mashrab","Alisher Navoiy","Ogahiy"],2,"Navoiy turkiy tilda “Xamsa” yaratgan."],
    ["“Shum bola” qissasi kimning qalamiga mansub?",["Said Ahmad","G‘afur G‘ulom","Oybek","Mirtemir"],1,"G‘afur G‘ulomning mashhur qissasi."],
    ["Raskolnikov qaysi asarning bosh qahramoni?",["Urush va tinchlik","Telba","Jinoyat va jazo","Anna Karenina"],2,"Dostoyevskiyning “Jinoyat va jazo” romani."],
    ["“Kichkina shahzoda”ni kim yozgan?",["Antuan de Sent-Ekzyuperi","Jyul Vern","Viktor Gyugo","Alber Kamyu"],0,"Fransuz adibi va uchuvchisi."],
    ["“Chol va dengiz” qissasidagi cholning ismi?",["Manolin","Santyago","Pedro","Xuan"],1,"Santyago — keksa baliqchi; Manolin uning yosh do‘sti."],
    ["Boburning mashhur memuar asari qaysi?",["Shajarayi turk","Boburnoma","Temurnoma","Humoyunnoma"],1,"“Boburnoma” — o‘zbek mumtoz nasrining durdonasi."],
    ["“Romeo va Juletta” muallifi kim?",["Bayron","Dikkens","Shekspir","Gyote"],2,"Uilyam Shekspir tragediyasi."],
    ["G‘azaldagi ikki misralik birlik nima deb ataladi?",["Band","Bayt","Fard","Turoq"],1,"G‘azal baytlardan tuziladi."],
    ["“Yulduzli tunlar” romani kim haqida?",["Amir Temur","Ulug‘bek","Bobur","Jaloliddin"],2,"Pirimqul Qodirovning Bobur haqidagi romani."],
    ["“Alkimyogar” qahramoni xazina izlab qayerga boradi?",["Hindistonga","Misr ehromlariga","Braziliyaga","Xitoyga"],1,"Santyago Misr ehromlari tomon yo‘lga chiqadi."]
  ]).map((q, i) => ({ id: "aq" + (i + 1), ...q, sort: i + 1 }));

  const quizDefs = [
    ["z1","O‘zbek adabiyoti alifbosi","beginner","O‘zbek adabiyoti",180, Q([
      ["Otabekning otasi kim?",["Mirzakarim qutidor","Yusufbek hoji","Usta Alim","Hasanali"],1,"Yusufbek hoji — Otabekning otasi."],
      ["“Sariq devni minib” asari qahramoni?",["Hoshimjon","Qoravoy","Olimjon","Tursunboy"],0,"Sarguzashtlar Hoshimjon tilidan hikoya qilinadi."],
      ["“Kecha va kunduz” muallifi?",["Fitrat","Cho‘lpon","Behbudiy","Avloniy"],1,"Cho‘lponning romani."],
      ["“Dunyoning ishlari” qissasi asosan kim haqida?",["Ustoz","Ona","Do‘st","Askar"],1,"Asar ona mehriga bag‘ishlangan."],
      ["“Ikki eshik orasi” muallifi?",["O‘tkir Hoshimov","Said Ahmad","Tog‘ay Murod","Erkin A’zam"],0,"O‘tkir Hoshimov romani."],
      ["“Mehrobdan chayon” qahramoni?",["Anvar","Saidiy","Yo‘lchi","Miryoqub"],0,"Anvar — Mirzo Anvar obrazi."]])],
    ["z2","Jahon bo‘ylab kitob sayohati","beginner","Jahon adabiyoti",180, Q([
      ["“Robinzon Kruzo” muallifi?",["Jonatan Svift","Daniel Defo","Mark Tven","Jek London"],1,"Daniel Defo, 1719-yil."],
      ["Don Kixotning sodiq hamrohi?",["Sancho Pansa","Rosinant","Dulsineya","Karrasko"],0,"Sancho Pansa uning qurolbardori."],
      ["“Urush va tinchlik” muallifi?",["Turgenev","Tolstoy","Chexov","Gogol"],1,"Lev Tolstoy epopeyasi."],
      ["“Oq kema” qissasini kim yozgan?",["Muxtor Avezov","Chingiz Aytmatov","Rasul Hamzatov","Abay"],1,"Chingiz Aytmatov, 1970-yil."],
      ["Tom Soyerni yaratgan adib?",["Mark Tven","O. Genri","Dikkens","Stivenson"],0,"Mark Tven."],
      ["Sherlok Xolmsni kim yaratgan?",["Agata Kristi","Artur Konan Doyl","Edgar Po","Jorj Simenon"],1,"Artur Konan Doyl."]])],
    ["z3","Mumtoz xazina","intermediate","Mumtoz adabiyot",150, Q([
      ["“Xamsa” nechta dostondan iborat?",["Uchta","To‘rtta","Beshta","Yettita"],2,"“Xamsa” — beshlik degani."],
      ["Navoiy “Xamsa”sining birinchi dostoni?",["Hayrat ul-abror","Farhod va Shirin","Sab’ai sayyor","Saddi Iskandariy"],0,"“Hayrat ul-abror” birinchi doston."],
      ["Navoiyning forscha she’rlardagi taxallusi?",["Foniy","Furqat","Muqimiy","Nodira"],0,"Forsiy she’rlarini Foniy taxallusi bilan yozgan."],
      ["Ruboiy necha misradan iborat?",["Ikki","To‘rt","Olti","Sakkiz"],1,"Ruboiy — to‘rtlik."],
      ["Bobur qaysi shaharda tug‘ilgan?",["Samarqand","Hirot","Andijon","Kobul"],2,"1483-yil Andijonda."],
      ["“Muhokamat ul-lug‘atayn”da qaysi tillar qiyoslanadi?",["Turkiy va forsiy","Arab va turkiy","Forsiy va hind","Arab va forsiy"],0,"Navoiy turkiy tilning imkoniyatlarini isbotlagan."]])],
    ["z4","Buyuk romanlar","intermediate","Jahon adabiyoti",150, Q([
      ["“1984” distopiyasi muallifi?",["Oldos Haksli","Jorj Oruell","Rey Bredberi","Frans Kafka"],1,"Jorj Oruell, 1949-yil."],
      ["“Jinoyat va jazo” voqealari qaysi shaharda?",["Moskva","Qozon","Peterburg","Kiyev"],2,"Voqealar Peterburgda kechadi."],
      ["“Yuz yillik yolg‘izlik” muallifi?",["Markes","Borxes","Koelo","Xeminguey"],0,"Gabriel Garsia Markes."],
      ["“Faust” asarini kim yozgan?",["Shiller","Gyote","Geyne","Bayron"],1,"Gyotening tragediyasi."],
      ["Xeminguey Nobel mukofotini qachon olgan?",["1946","1954","1962","1970"],1,"1954-yilda."],
      ["“Asrga tatigulik kun” muallifi?",["Aytmatov","Sholoxov","Bulgakov","Pasternak"],0,"Chingiz Aytmatov romani."]])],
    ["z5","Adabiyot nazariyasi","advanced","Adabiyotshunoslik",120, Q([
      ["Syujetdagi eng keskin nuqta?",["Ekspozitsiya","Tugun","Kulminatsiya","Yechim"],2,"Kulminatsiya — ziddiyatning cho‘qqisi."],
      ["Zid ma’noli so‘zlarni qo‘llash san’ati?",["Tazod","Tashbeh","Tajnis","Talmeh"],0,"Tazod — qarama-qarshi qo‘yish."],
      ["Tashbeh nima?",["O‘xshatish","Mubolag‘a","Takror","Jonlantirish"],0,"Tashbeh — o‘xshatish san’ati."],
      ["G‘azalda qofiyadan keyin takrorlanib keluvchi so‘z?",["Radif","Matla","Maqta","Vazn"],0,"Bu radif."],
      ["Narsaning xususiyatini yashirin o‘xshatish bilan ko‘chirish?",["Metonimiya","Metafora","Sinekdoxa","Giperbola"],1,"Metafora — o‘xshashlikka asoslangan ko‘chim."],
      ["G‘azalning birinchi bayti qanday ataladi?",["Maqta","Matla","Husni maqta","Qofiya"],1,"Birinchi bayt — matla, oxirgisi — maqta."]])],
    ["z6","XX asr o‘zbek nasri","advanced","O‘zbek adabiyoti",150, Q([
      ["Abdulla Qodiriyning taxalluslaridan biri?",["Julqunboy","Elbek","Uyg‘un","Botu"],0,"Qodiriy Julqunboy taxallusi bilan ham yozgan."],
      ["“Sarob” romani qahramoni?",["Saidiy","Otabek","Anvar","Yo‘lchi"],0,"Rahimjon Saidiy."],
      ["“Kecha va kunduz” qahramoni bo‘lgan qiz?",["Kumush","Zebi","Ra’no","Unsin"],1,"Zebi."],
      ["“Ulug‘bek xazinasi” muallifi?",["Odil Yoqubov","Pirimqul Qodirov","Oybek","Mirmuhsin"],0,"Odil Yoqubov."],
      ["“Padarkush” dramasini kim yozgan?",["Behbudiy","Hamza","Fitrat","Avloniy"],0,"Mahmudxo‘ja Behbudiy."],
      ["“Navoiy” romanining muallifi?",["Oybek","G‘afur G‘ulom","Qodiriy","Shuhrat"],0,"Oybek."]])]
  ];
  const quizzes = [], questions = [];
  quizDefs.forEach(([id, title, level, category, time_limit, qs]) => {
    quizzes.push({ id, title, level, category, time_limit, created_at: "2026-09-01T00:00:00Z" });
    qs.forEach((q, i) => questions.push({ id: id + "q" + (i + 1), quiz_id: id, ...q }));
  });

  const achievements = [
    ["h1","Ilk qadam","Kitobxonlik testidan birinchi marta o‘tdingiz","🌱","assessment",1],
    ["h2","Birinchi kitob","1 ta kitobni tugatdingiz","📖","completed",1],
    ["h3","Kitob javoni","5 ta kitobni tugatdingiz","📚","completed",5],
    ["h4","Donishmand","10 ta kitobni tugatdingiz","🦉","completed",10],
    ["h5","Sevimlilar","3 ta kitobni sevimlilarga qo‘shdingiz","❤️","favorites",3],
    ["h6","Hoshiyadagi qaydlar","3 ta kitobga qayd yozdingiz","✒️","notes",3],
    ["h7","Sinovchi","3 ta viktorina yakunladingiz","🎯","quizzes",3],
    ["h8","Benuqson","Viktorinada barcha savolga to‘g‘ri javob berdingiz","🏆","perfect",1],
    ["h9","Uch kunlik shijoat","3 kun ketma-ket o‘qidingiz","🔥","streak",3],
    ["h10","Haftalik odat","7 kun ketma-ket o‘qidingiz","⚡","streak",7],
    ["h11","Ming sahifa","1000 sahifa o‘qidingiz","🗝️","pages",1000]
  ].map(([id, name, description, icon, metric, target]) => ({ id, name, description, icon, metric, target }));

  const announcements = [
    { id: "n1", title: "BOOKLY ochildi!", body: "Kutubxonani ko‘zdan kechiring va birinchi kitobingizni belgilang.", published: true, created_at: new Date().toISOString() }
  ];
  const app_settings = [{ id: "main", data: { points_book: 50, points_quiz: 5, pages_per_point: 10, default_goal: 12, site_notice: "" } }];

  const seed = { categories, authors, books, assessment_questions: assessment, quizzes, questions, achievements, announcements, app_settings };
  root.BOOKLY_SEED = seed;
  if (typeof module !== "undefined") module.exports = seed;
})(typeof window !== "undefined" ? window : globalThis);
