/* =========================================================================
   SINAQLAR
   Hər sınaq bu massivə bir obyekt kimi əlavə olunur.
   Sual növləri:
     mcq    — qapalı (A–E), answer: "B"
     tf     — doğru/yanlış, 4 bənd, answer: ["T","F",...]  (4 doğru = 1 bal, 3 doğru = 0.5 bal)
     coded  — kodlaşdırılan açıq cavab (rəqəmlər), answer: "1,3"; ordered:false → sıra fərq etmir
     essay  — şəkillər üzrə hekayə (0–5 bal, DİM meyarları ilə avtomatik)
   Sahələr: text — sualdan əvvəlki mətn/cümlə; items — nömrələnmiş siyahı;
            __söz__ — altından xətt çəkilmiş söz.
   ========================================================================= */
window.TESTS = window.TESTS || [];

window.TESTS.push({
  id: "9-sinaq-01",
  grade: 9,
  title: "Sınaq 1",
  note: "Buraxılış imtahanı modelində ingilis dili sınağı: 26 tapşırıq.",
  minutes: null,   // vaxt məhdudiyyəti yoxdur — şagird özü «Sınağı bitir» düyməsini basır
  sections: [
    {
      kind: "listening",
      title: "Listening",
      instruction: "Listen to the passage and fulfil the tasks 1 – 4. You can listen 2 times.",
      audio: null,
      maxPlays: 2,
      transcript: "Most spiders live on land, but one kind spends almost its whole life under water. It is called the diving bell spider and can be found in quiet ponds and slow-moving water in parts of Europe and Asia. Like other spiders, it needs air to breathe. However, it has a clever way of taking air below the water. First, the spider makes a small home from silk between water plants. Then it swims to the surface. A thin layer of air is caught around its body. The spider takes this air down to its silk home and leaves the air there. It repeats the trip several times. After a while, the silk home contains a large bubble of air. The spider can sit inside this bubble of air while remaining under water. It uses this underwater home for resting, eating, and keeping its young safe. The spider still needs to return to the surface from time to time to bring down more air. However, it can spend long periods below the water. Its body is also covered with tiny hairs that help hold air while it swims. This unusual spider shows that an animal does not need to be a fish to spend most of its life under water.",
      questions: [
        { n: 1, type: "mcq", q: "What is the passage mainly about?",
          options: ["a spider that lives below water", "how animals build homes using plants", "the dangers of living in ponds", "insects that breathe without any air", "fish that build underwater silk homes"],
          answer: "A", explain: "Mətn ömrünü su altında keçirən hörümçəkdən (diving bell spider) bəhs edir." },
        { n: 2, type: "mcq", q: "Choose the correct answer to the question according to the passage.",
          text: "What helps the spider keep air around its body while swimming?",
          options: ["The silk it carries on its legs", "The long legs it uses to move", "The leaves of plants near its home", "The slow movement of the water", "The small hairs around its body"],
          answer: "E", explain: "«Its body is also covered with tiny hairs that help hold air while it swims.»" },
        { n: 3, type: "mcq", q: "Complete the sentence according to the passage.",
          text: "When the spider carries air to its silk home several times, the home … .",
          options: ["rises to the top and stays on the water", "fills with enough air for the spider to stay inside", "becomes a place where small fish can live", "breaks into pieces and must be made again", "moves away from the plants into deeper water"],
          answer: "B", explain: "«After a while, the silk home contains a large bubble of air. The spider can sit inside this bubble…»" },
        { n: 4, type: "tf", q: "Decide whether the statements are TRUE or FALSE.",
          statements: [
            "The diving bell spider spends almost its whole life on land.",
            "This spider is found in fast-moving water.",
            "The spider must sometimes go back to the water's surface to collect more air.",
            "The spider builds its home using leaves from water plants."
          ],
          answer: ["F", "F", "T", "F"],
          explain: "4.1 — ömrünü su altında keçirir; 4.2 — sakit gölməçələrdə və yavaş axan suda yaşayır; 4.3 — vaxtaşırı səthə qalxıb hava gətirir; 4.4 — yuvanı yarpaqdan yox, ipəkdən (silk) qurur." }
      ]
    },
    {
      kind: "reading",
      title: "Reading — short texts",
      instruction: "Read short texts from 5 to 7 and choose the correct statements.",
      questions: [
        { n: 5, type: "mcq", q: "Choose the correct statement.",
          text: "Dear customers,\nOn Sunday, customers who spend $40 or more in our bookshop will receive a free notebook. The offer is available from 11 a.m. until 5 p.m. Please remember that purchases made through our website are not included in this offer. Each customer can receive only one free notebook.",
          options: ["Customers can get a free notebook if they spend at least $40 in the shop.", "The special offer will continue until 11 p.m. on Sunday.", "Customers who spend $40 online will also receive a free notebook.", "A customer can receive several free notebooks with one purchase.", "Notebooks will be sold for $40 in the bookshop on Sunday."],
          answer: "A", explain: "Mağazada 40$ və ya daha çox xərcləyən pulsuz dəftər alır. Təklif 17:00-a qədərdir, saytdan alışlara aid deyil, hər alıcıya yalnız bir dəftər verilir." },
        { n: 6, type: "mcq", q: "Choose the correct statement.",
          text: "Dear Daniel,\nI'm sorry, but I cannot meet you at the shopping centre tomorrow afternoon as we planned. My aunt is coming to visit us, and my parents want me to stay at home. Could we meet on Saturday instead? I am free any time after 2 p.m.\nSee you soon,\nChris",
          options: ["Daniel has invited Chris to visit his aunt.", "Chris wants to meet Daniel on a different day.", "Chris will go shopping with his parents tomorrow.", "Daniel's aunt is visiting him tomorrow, so he must stay at home.", "Chris asks Daniel to come to his house tomorrow afternoon."],
          answer: "B", explain: "«Could we meet on Saturday instead?» — Chris görüşü başqa günə keçirmək istəyir. Qonaq gələn Chris-in xalasıdır, Daniel-in yox." },
        { n: 7, type: "mcq", q: "Choose the correct statement.",
          text: "Dear students,\nThis Saturday, our school library will be open from 10 a.m. to 2 p.m. for students who need a quiet place to study for their exams. You do not need to bring your student card, but you must leave all food and drinks outside the library. The computer room will not be available that day.",
          options: ["The school library will be closed this Saturday.", "Students must show their student card to enter the library.", "Students can use the library for four hours this Saturday.", "Students are allowed to eat and drink inside the library.", "The computer room will be open for students preparing for exams."],
          answer: "C", explain: "Kitabxana 10:00-dan 14:00-a qədər açıqdır, yəni 4 saat." }
      ]
    },
    {
      kind: "reading",
      title: "Reading — text",
      instruction: "Read the passage and fulfil the tasks 8 – 12.",
      passage: "In the wet forests of Meghalaya in northeast India, some bridges are not built from stone or metal. They are made from the living roots of trees. These structures are known as living root bridges. These bridges are traditionally created from the roots of a type of rubber fig tree. People guide the young roots across rivers and streams. Sometimes they use bamboo or other simple structures to support the roots and help them grow in the correct direction. When the roots reach the opposite bank, they are allowed to grow into the soil there.\n\nMaking such a bridge requires patience. A young bridge may need many years before it becomes strong enough for people to cross safely. However, unlike an ordinary wooden bridge, a living root bridge can become stronger as the roots continue to grow. Local people also care for the bridges by guiding new roots and repairing weak areas.\n\nThese bridges are especially useful in Meghalaya because the region receives very heavy rain. Ordinary wooden structures can quickly break down in such wet conditions, while living roots keep growing in the wet forest. Some root bridges have been used by local communities for generations. They are an example of people working with living plants instead of simply cutting down trees and using dead wood for construction.",
      questions: [
        { n: 8, type: "mcq", q: "Choose the false statement according to the passage.",
          options: ["Living root bridges are made from the roots of trees.", "People guide young roots towards the other side of a river.", "A living root bridge can become stronger as time passes.", "These bridges are normally ready to use after a few days.", "Local people continue to care for the bridges after they begin to grow."],
          answer: "D", explain: "YANLIŞ fikir soruşulur. Mətndə körpünün möhkəmlənməsi üçün «many years» lazım olduğu deyilir, bir neçə gün yox." },
        { n: 9, type: "mcq", q: "What is the passage mainly about?",
          options: ["metal bridges in northeast India", "special natural bridges made by locals", "the best types of rubber trees", "traditional ways to cut down forests", "using bamboo to cross large rivers"],
          answer: "B", explain: "Mətn yerli əhalinin ağac köklərindən düzəltdiyi canlı körpülərdən bəhs edir." },
        { n: 10, type: "mcq", q: "Complete the sentence according to the passage.",
          text: "People use bamboo or other simple structures to ...",
          options: ["stop trees from producing new roots", "keep rain away from the bridge", "guide growing roots in the right direction", "replace the roots when they become old", "make the river flow more slowly"],
          answer: "C", explain: "«...to support the roots and help them grow in the correct direction.»" },
        { n: 11, type: "mcq", q: "Choose the correct answer according to the passage.",
          text: "Why are living root bridges suitable for Meghalaya?",
          options: ["The area has no trees that can be used for wood.", "Living roots can continue growing in its very wet environment.", "Local rivers remain completely dry for most of the year.", "Metal and stone are forbidden in the region.", "The bridges can be completed in a single day."],
          answer: "B", explain: "«...the region receives very heavy rain... living roots keep growing in the wet forest.»" },
        { n: 12, type: "coded", q: "Which statements are true according to the passage?",
          items: ["It can take years for a root bridge to become strong enough to use.", "The roots stop growing as soon as they reach the other side.", "Some root bridges have served communities for generations.", "Heavy rainfall makes ordinary wooden bridges last longer."],
          answer: "1,3", ordered: false,
          explain: "2 — köklər böyüməyə davam edir; 4 — güclü yağış adi taxta körpüləri tez sıradan çıxarır." }
      ]
    },
    {
      kind: "grammar",
      title: "Grammar and vocabulary",
      instruction: "",
      questions: [
        { n: 13, type: "mcq", q: "Choose the words close in meaning.",
          items: ["1. prohibit", "2. admire", "3. transport", "4. hesitate", "5. forbid"],
          options: ["3, 4, 5", "2, 4", "1, 5", "1, 3", "2, 5"],
          answer: "C", explain: "prohibit = forbid (qadağan etmək)." },
        { n: 14, type: "mcq", q: "Choose the correct variant.",
          text: "If you don't want ... scissors, I'll take ... .",
          options: ["these, they", "these, them", "this, them", "these, it", "those, they"],
          answer: "B", explain: "«scissors» həmişə cəmdə işlənir: these scissors; tamamlıq kimi obyekt əvəzliyi: them." },
        { n: 15, type: "mcq", q: "Choose the correct sentences with the nouns in the Possessive Case.",
          items: ["1. The guide's and the womens' suggestions were different.", "2. The Baker's and the Taylor's cars were parked outside.", "3. Sophie's and her cousin's bicycles were stored in the garage.", "4. Both children's and women's paintings were displayed."],
          options: ["2, 3", "3, 4", "1, 2", "1, 3", "1, 4"],
          answer: "B", explain: "1 — women's olmalıdır; 2 — ailə adlarında the Bakers' / the Taylors' olmalıdır; 3 və 4 düzgündür." },
        { n: 16, type: "mcq", q: "Choose the word close in meaning to the underlined one.",
          text: "Sarah felt __embarrassed__ when she made a mistake in front of her classmates.",
          options: ["confident", "proud", "excited", "ashamed", "relaxed"],
          answer: "D", explain: "embarrassed ≈ ashamed (utanmış)." },
        { n: 17, type: "mcq", q: "Choose the correct variant.",
          text: "There is ... art gallery opposite ... cinema.",
          options: ["an, the", "a, the", "the, an", "–, the", "a, an"],
          answer: "A", explain: "Sait səslə başlayan sözdən əvvəl «an» (an art gallery); konkret kinoteatr — the cinema." },
        { n: 18, type: "mcq", q: "Choose the correct variant.",
          items: ["1. many bus stop", "2. few birthday card", "3. a lot of music festivals", "4. a few wooden chairs", "5. much plastic bottles"],
          options: ["3, 4", "3, 5", "1, 4, 5", "1, 2, 5", "1, 2, 3"],
          answer: "A", explain: "many / few sayılan isimlə cəmdə işlənir (many bus stops, few birthday cards); much sayılmayan isimlə işlənir (many plastic bottles olmalıdır)." },
        { n: 19, type: "mcq", q: "Choose the correct pronouns.",
          text: "I've packed the suitcases. Shall I carry ... or will you carry ... ...?",
          options: ["yours, it, yourselves", "your, them, himself", "your, them, themselves", "yours, it, yourself", "yours, them, yourself"],
          answer: "E", explain: "Shall I carry yours (sənin çamadanını) or will you carry them (çamadanları, cəm) yourself?" },
        { n: 20, type: "mcq", q: "Choose the correct variant.",
          text: "... Italy is ... country where tourists can admire ... most famous paintings in Europe.",
          options: ["A, –, the", "–, a, the", "The, the, –", "A, the, the", "–, the, –"],
          answer: "B", explain: "Ölkə adından əvvəl artikl işlənmir (Italy); a country; üstünlük dərəcəsindən əvvəl the most." },
        { n: 21, type: "mcq", q: "Choose the correct variant.",
          text: "... easy to recognise that tree because ... leaves are bright red.",
          options: ["It's, it's", "Its, it", "It's, its", "Its, it's", "Its, its"],
          answer: "C", explain: "It's = It is (It is easy…); its — yiyəlik əvəzliyi (its leaves)." },
        { n: 22, type: "mcq", q: "Match the words to their definitions.",
          items: ["1. a bridge", "2. an island", "3. a basement", "a. a room or floor below the ground level of a building", "b. a structure built over a river or road to let people cross it", "c. a piece of land surrounded by water"],
          options: ["1 – c; 2 – a; 3 – b", "1 – a; 2 – b; 3 – c", "1 – b; 2 – c; 3 – a", "1 – a; 2 – c; 3 – b", "1 – b; 2 – a; 3 – c"],
          answer: "C", explain: "bridge — körpü (b), island — ada (c), basement — zirzəmi (a)." },
        { n: 23, type: "mcq", q: "Choose the line of nouns.",
          options: ["pineapple, clever, income", "lazy, leaf, bicycle", "courage, necklace, wheat", "valley, generous, beauty", "hunger, honest, luggage"],
          answer: "C", explain: "clever, lazy, generous, honest — sifətdir. Yalnız C-də hər üç söz isimdir." },
        { n: 24, type: "mcq", q: "Choose the correct variant.",
          text: "The plants are beginning to die. They have received ... water this month.",
          options: ["a lot", "few", "plenty", "many", "little"],
          answer: "E", explain: "water sayılmayan isimdir: little water (az su). a lot / plenty-dən sonra «of» lazımdır; few / many sayılan isimlə işlənir." },
        { n: 25, type: "coded", q: "Which pairs are antonyms?",
          items: ["curious – interested", "generous – selfish", "beautiful – wealthy", "narrow – wide"],
          answer: "2,4", ordered: false,
          explain: "generous – selfish (səxavətli – xudbin), narrow – wide (dar – enli). 1 — yaxınmənalıdır, 3 — əlaqəsizdir." }
      ]
    },
    {
      kind: "writing",
      title: "Writing",
      instruction: "",
      questions: [
        { n: 26, type: "essay",
          q: "Look at the pictures. Make up a story according to the pictures in the given order. Write at least 35 words.",
          images: ["img/9-sinaq1-1.jpg", "img/9-sinaq1-2.jpg", "img/9-sinaq1-3.jpg"],
          // Şəkillərin təsviri — süni intellekt hekayənin şəkillərə uyğunluğunu buna görə yoxlayır
          pictures: [
            "In a park, a boy and a girl walk away from a bench, talking and smiling. A black backpack has been left under the bench.",
            "A woman has picked up the black backpack next to the bench. The boy and the girl are running back towards her; the girl points at the bag.",
            "The woman gives the backpack back to the boy. The boy and the girl smile happily and thank her."
          ],
          minWords: 35,
          keywords: [
            ["park", "bench", "bag", "backpack", "forget", "forgot", "leave", "left", "walk", "sit", "sat"],
            ["woman", "lady", "teacher", "find", "found", "notice", "run", "ran", "back", "look", "search", "missing", "lost", "remember"],
            ["give", "gave", "return", "thank", "happy", "smile", "glad", "owner", "kind", "took"]
          ],
          model: "One sunny day, Hasan and Nuray were sitting on a bench in the park. After a while, they decided to leave, but they forgot their bag under the bench. Suddenly, they realized that their bag was missing, so they went back to look for it. At the same time, a kind woman found their bag and was looking for its owner. While they were searching for their bag, they saw the woman holding it and approached her. She gave them their bag and they thanked her. In the end, all of them became happy." }
      ]
    }
  ]
});
