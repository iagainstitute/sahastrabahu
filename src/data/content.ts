export type Locale = "en" | "hi";

export interface RelicItem {
  id: "chakra" | "deep" | "shankh" | "crown";
  indexLabel: string;
  angle: number;
  image: string;
  name: Record<Locale, string>;
  devanagari: string;
  subtitle: Record<Locale, string>;
  lore: Record<Locale, string>;
  rotateContinuously?: boolean;
  isFlame?: boolean;
  scale?: number;
}

export interface StatusColumn {
  label: Record<Locale, string>;
  text: Record<Locale, string>;
}

export const SITE_META = {
  title:
    "SAHASTRABAHU — The Thousand-Armed King | New TV Series by Kraft Creation Production",
  description:
    "The legend of Kartavirya Arjuna, king of Mahishmati, comes to television. A new series in production. Be first to know.",
};

export const RELICS: RelicItem[] = [
  {
    id: "chakra",
    indexLabel: "I",
    angle: 0,
    image: "/images/relic-chakra.jpg",
    name: { en: "Sudarshan Chakra", hi: "सुदर्शन चक्र" },
    devanagari: "सुदर्शन चक्र",
    subtitle: {
      en: "The Axis of Justice",
      hi: "न्याय की धुरी",
    },
    lore: {
      en: "A thousand arms were the spokes of one wheel. And justice, like the wheel, never stops turning.",
      hi: "उनकी हज़ार भुजाएँ उसी चक्र के आरे थीं। और न्याय, चक्र की तरह, कभी रुकता नहीं।",
    },
    rotateContinuously: true,
    scale: 0.94,
  },
  {
    id: "deep",
    indexLabel: "II",
    angle: 90,
    image: "/images/relic-deep.jpg",
    name: { en: "Akhand Deep", hi: "अखण्ड दीप" },
    devanagari: "अखण्ड दीप",
    subtitle: {
      en: "The Flame That Endures",
      hi: "वह ज्योति जो कभी नहीं बुझी",
    },
    lore: {
      en: "Lit in the Rajarajeshwar temple at Maheshwar. Light over darkness, justice over adharma. Burning tonight.",
      hi: "माहेश्वर के राजराजेश्वर मंदिर में प्रज्वलित। अंधकार पर प्रकाश, अधर्म पर न्याय। आज रात भी जल रहा है।",
    },
    isFlame: true,
    scale: 0.95,
  },
  {
    id: "shankh",
    indexLabel: "III",
    angle: 180,
    image: "/images/relic-shankh.jpg",
    name: { en: "Panchajanya Shankh", hi: "पाञ्चजन्य शंख" },
    devanagari: "पाञ्चजन्य शंख",
    subtitle: {
      en: "The Call Across Mahishmati",
      hi: "माहिष्मती का महानाद",
    },
    lore: {
      en: "Before the dawn touches the Narmada ghats, a single sacred resonance awakens the city of stone and firelight.",
      hi: "नर्मदा के घाटों पर भोर की पहली किरण से पहले, एक पवित्र शंखनाद पत्थर और ज्योति की नगरी को जगाता है।",
    },
    scale: 0.92,
  },
  {
    id: "crown",
    indexLabel: "IV",
    angle: 270,
    image: "/images/relic-crown.jpg",
    name: { en: "Kirit of Mahishmati", hi: "माहिष्मती किरीट" },
    devanagari: "माहिष्मती किरीट",
    subtitle: {
      en: "Crown of Kartavirya Arjuna",
      hi: "कार्तवीर्य अर्जुन का मुकुट",
    },
    lore: {
      en: "Strength is not cruelty. A sovereign whose thousand arms belonged to his people, never to himself.",
      hi: "शक्ति का अर्थ क्रूरता नहीं है। वह सम्राट जिसकी हज़ार भुजाएँ उसकी प्रजा की थीं, अपनी नहीं।",
    },
    scale: 0.9,
  },
];

export const COPY = {
  en: {
    brand: "SAHASTRABAHU",
    brandSub: "A KRAFT CREATION PRODUCTION",
    notifyCta: "NOTIFY ME",
    hero: {
      eyebrow: "A KRAFT CREATION PRODUCTION",
      title: "SAHASTRABAHU",
      devanagari: "सहस्त्रबाहु",
      tagline: "He was never just a man. He is a way of thinking.",
      meta: "TV SERIES  •  NOW IN PRODUCTION  •  COMING SOON",
      explore: "ENTER THE LEGEND",
      dialCaption: "SACRED RELIC DIAL",
    },
    overture: {
      eyebrow: "PROLOGUE · MAHISHMATI",
      quote: "He was never a man. He was a way of thinking.",
      sub: "Poets gave him a thousand arms; history remembers a mind that could be in a thousand places at once.",
    },
    king: {
      eyebrow: "I — THE KING",
      heading: "Who was Sahastrabahu?",
      body: "Kartavirya Arjuna, king of Mahishmati on the banks of the Narmada. The world remembers him as Sahastrabahu, the king of a thousand arms. He humbled Ravana and set him free, because strength is not cruelty. Under his rule no one went hungry and nothing was stolen, for he believed his thousand arms belonged to his people, not to himself.",
      epigraph:
        "A sovereign of vast reach, vast ambition, and a legend that has outlived his empire.",
      devanagari: "सहस्त्रबाहु",
      meta: "KARTAVIRYA ARJUNA · KING OF MAHISHMATI",
    },
    city: {
      eyebrow: "II — THE CITY",
      heading: "Mahishmati, on the Narmada",
      body: "Long before it was called Maheshwar, it was Mahishmati, the royal city of Sahastrabahu. When the Narmada rose in flood, the king held the river back and saved his city. The ghats still meet the same water. His temple still stands on its bank.",
      epigraph:
        "A capital of stone ghats and river light, whose walls the water has outlasted.",
      meta: "TODAY: MAHESHWAR, MADHYA PRADESH",
      dawnLabel: "SUNRISE GHATS",
      duskLabel: "BLUE HOUR DUSK",
    },
    flame: {
      eyebrow: "III — THE FLAME",
      heading: "The lamp that never went out",
      body: "In the Rajarajeshwar temple at Maheshwar burns an akhand deep, an eternal lamp. Sahastrabahu lit it himself, after he humbled Ravana: light over darkness, justice over adharma. It has never gone out. It is burning tonight. Even today.",
      highlight: "अखंड दीप — आज भी जल रहा है",
      highlightSub: "A small flame, kept alive by devotion, and a reminder of what endures.",
      meta: "RAJARAJESHWAR (SAHASTRARJUN) TEMPLE · MAHESHWAR",
    },
    wheel: {
      eyebrow: "IV — THE WHEEL",
      heading: "A thousand arms. One wheel.",
      body: "Sahastrabahu was the Sudarshan chakra of Shri Vishnu and Shri Krishna, in human form. His thousand arms were the spokes of that wheel. And justice, like the wheel, never stops turning.",
      question:
        "Is power in the reach, or in the one idea that turns everything?",
      quoteDevanagari: "हज़ार हाथ शरीर में नहीं उगते, लोगों के दिल से जुड़ते हैं।",
      quoteEn:
        "A thousand arms don’t grow from a body. They come from people’s hearts.",
      meta: "सुदर्शन चक्र · THE COSMIC AXIS",
    },
    status: {
      eyebrow: "V — STATUS",
      heading: "The series is in production",
      columns: [
        {
          label: "THE LEGEND",
          text: "Drawn from the legend of Kartavirya Arjuna, the thousand-armed king of Mahishmati.",
        },
        {
          label: "THE LAND",
          text: "Rooted in Maheshwar and the Narmada, where his lamp still burns.",
        },
        {
          label: "THE STUDIO",
          text: "Made by Kraft Creation Production in Indore, India.",
        },
      ],
      pillars: [
        {
          label: "THE WORLD",
          text: "Mahishmati rebuilt with the weight of stone, river and firelight.",
        },
        {
          label: "THE STORY",
          text: "A king, a legend and the thinking behind a thousand arms.",
        },
        {
          label: "THE CRAFT",
          text: "Made with patience by Kraft Creation, frame by frame.",
        },
      ],
      footnote: "A NEW TV SERIES · COMING SOON",
    },
    notify: {
      eyebrow: "VI — COMING SOON",
      heading: "Be the first to know",
      body: "Leave your email. When the first light falls on Mahishmati, you will hear it from us first.",
      placeholder: "Your email address",
      button: "NOTIFY ME",
      note: "One email when the series arrives. Nothing else.",
      errorEmpty: "Please enter your email address.",
      errorInvalid: "Please enter a valid email address.",
      successTitle: "You’re on the list.",
      successBody: "We’ll write when the first light falls.",
      blessingCaption: "First light & Mahadev’s blessings await.",
      toLabel: "TO",
      destinationLabel: "Rajarajeshwar Mandir · Maheshwar",
      landedPin: "Reached Mahishmati · Maheshwar",
      notePlaceholder: "Write a thought or prayer for Mahishmati (optional)...",
      scrollHeader: "BHOJPATRA · MAHISHMATI",
      scrollEmptyNote: "Your sealed message awaits the sacred wind to Maheshwar.",
      sendButton: "SEND & NOTIFY",
      sendingButton: "DISPATCHING...",
      sentButton: "SENT",
      writeAnother: "Send another",
      followLabel: "FOLLOW THE SERIES:",
    },
    footer: {
      wordmark: "SAHASTRABAHU",
      production: "A KRAFT CREATION PRODUCTION",
      location: "Indore, India · info@kraftcreation.com",
      copyright: "© 2026 Kraft Creation Pvt. Ltd. All rights reserved.",
      tagline: "REALITY RE-ENGINEERED",
      links: {
        privacy: "Privacy",
        contact: "Contact",
        credits: "Credits",
      },
      modals: {
        privacy: {
          title: "Privacy Notice",
          body: "Your email address is used strictly to send one launch notification when SAHASTRABAHU arrives. We do not sell, rent, or share subscriber details with third parties. During this teaser preview, submissions are saved locally in your browser until the studio mailing endpoint is connected.",
        },
        contact: {
          title: "Contact Kraft Creation",
          body: "Kraft Creation Production Pvt. Ltd.\nIndore, Madhya Pradesh, India\n\nPress, production & partnership enquiries:\ninfo@kraftcreation.com",
        },
        credits: {
          title: "Credits",
          body: "SAHASTRABAHU — A Kraft Creation Production\nReality Re-Engineered · Indore, India\n\nInspired by the legend of Kartavirya Arjuna, Mahishmati & Rajarajeshwar Temple, Maheshwar on the banks of the sacred Narmada.",
        },
      },
    },
    chapters: [
      { id: "king", num: "I", label: "The King" },
      { id: "city", num: "II", label: "The City" },
      { id: "flame", num: "III", label: "The Flame" },
      { id: "wheel", num: "IV", label: "The Wheel" },
      { id: "status", num: "V", label: "Status" },
      { id: "notify", num: "VI", label: "Notify" },
    ],
  },
  hi: {
    brand: "सहस्त्रबाहु",
    brandSub: "क्राफ्ट क्रिएशन प्रोडक्शन की प्रस्तुति",
    notifyCta: "सूचित करें",
    hero: {
      eyebrow: "क्राफ्ट क्रिएशन प्रोडक्शन की प्रस्तुति",
      title: "सहस्त्रबाहु",
      devanagari: "SAHASTRABAHU",
      tagline: "वह कभी सिर्फ़ एक इंसान नहीं था। वह सोचने का एक तरीक़ा है।",
      meta: "टीवी सीरीज़  •  निर्माणाधीन  •  जल्द आ रहा है",
      explore: "गाथा में प्रवेश करें",
      dialCaption: "दिव्य प्रतीक चक्र",
    },
    overture: {
      eyebrow: "प्रस्तावना · माहिष्मती",
      quote: "वह कभी सिर्फ़ एक इंसान नहीं था। वह सोचने का एक तरीक़ा है।",
      sub: "कवियों ने उन्हें हज़ार भुजाएँ दीं; इतिहास उस मस्तिष्क को याद करता है जो एक साथ हज़ार स्थानों पर उपस्थित रह सकता था।",
    },
    king: {
      eyebrow: "I — राजा",
      heading: "सहस्त्रबाहु कौन था?",
      body: "कार्तवीर्य अर्जुन, नर्मदा के तट पर बसे माहिष्मती के राजा। संसार उन्हें सहस्त्रबाहु के नाम से याद करता है, हज़ार भुजाओं वाला राजा। उन्होंने रावण को पराजित किया और फिर मुक्त कर दिया, क्योंकि शक्ति का अर्थ क्रूरता नहीं है। उनके राज में कोई भूखा नहीं सोया और कुछ चोरी नहीं हुआ, क्योंकि वे मानते थे कि उनकी हज़ार भुजाएँ प्रजा की हैं, उनकी अपनी नहीं।",
      epigraph:
        "अपार विस्तार, अपार संकल्प और एक ऐसी गाथा जो उनके साम्राज्य से भी अधिक जीवित रही।",
      devanagari: "सहस्त्रबाहु",
      meta: "कार्तवीर्य अर्जुन · माहिष्मती के राजा",
    },
    city: {
      eyebrow: "II — नगरी",
      heading: "नर्मदा किनारे माहिष्मती",
      body: "माहेश्वर कहलाने से बहुत पहले यह माहिष्मती थी, सहस्त्रबाहु की राजधानी। जब नर्मदा बाढ़ में उफनी, तो राजा ने नदी को थामकर अपनी नगरी बचा ली। घाट आज भी उसी जल से मिलते हैं। उनका मंदिर आज भी उसके तट पर खड़ा है।",
      epigraph:
        "पत्थर के घाटों और नदी की रोशनी की राजधानी, जिसकी दीवारों को समय की धार भी न मिटा सकी।",
      meta: "आज का माहेश्वर, मध्य प्रदेश",
      dawnLabel: "प्रातः घाट",
      duskLabel: "सांध्य वेला",
    },
    flame: {
      eyebrow: "III — ज्योति",
      heading: "वह दीप जो कभी नहीं बुझा",
      body: "माहेश्वर के राजराजेश्वर मंदिर में एक अखंड दीप जलता है। रावण को पराजित करने के बाद सहस्त्रबाहु ने इसे स्वयं प्रज्वलित किया: अंधकार पर प्रकाश, अधर्म पर न्याय। यह कभी नहीं बुझा। यह आज रात भी जल रहा है।",
      highlight: "अखंड दीप — आज भी जल रहा है",
      highlightSub:
        "भक्ति से जीवित एक नन्हीं लौ, और इस बात की याद कि सच्चाई सदा बनी रहती है।",
      meta: "राजराजेश्वर (सहस्त्रार्जुन) मंदिर · माहेश्वर",
    },
    wheel: {
      eyebrow: "IV — चक्र",
      heading: "हज़ार भुजाएँ। एक चक्र।",
      body: "सहस्त्रबाहु मानव रूप में श्री विष्णु और श्री कृष्ण के सुदर्शन चक्र थे। उनकी हज़ार भुजाएँ उसी चक्र के आरे थीं। और न्याय, चक्र की तरह, कभी रुकता नहीं।",
      question:
        "क्या शक्ति फैलाव में है, या उस एक विचार में जो सबको घुमाता है?",
      quoteDevanagari: "हज़ार हाथ शरीर में नहीं उगते, लोगों के दिल से जुड़ते हैं।",
      quoteEn: "A thousand arms don’t grow from a body. They come from people’s hearts.",
      meta: "सुदर्शन चक्र · धर्म की धुरी",
    },
    status: {
      eyebrow: "V — स्थिति",
      heading: "सीरीज़ निर्माणाधीन है",
      columns: [
        {
          label: "गाथा",
          text: "कार्तवीर्य अर्जुन की गाथा से प्रेरित, माहिष्मती के हज़ार भुजाओं वाले राजा।",
        },
        {
          label: "धरा",
          text: "माहेश्वर और नर्मदा में रचा-बसा, जहाँ उनका दीप आज भी जलता है।",
        },
        {
          label: "स्टूडियो",
          text: "क्राफ्ट क्रिएशन प्रोडक्शन, इंदौर, भारत द्वारा निर्मित।",
        },
      ],
      pillars: [
        {
          label: "संसार",
          text: "पत्थर, नदी और अग्नि के भार के साथ पुनः रची गई माहिष्मती।",
        },
        {
          label: "कथा",
          text: "एक राजा, एक गाथा और हज़ार भुजाओं के पीछे की सोच।",
        },
        {
          label: "शिल्प",
          text: "क्राफ्ट क्रिएशन द्वारा धैर्य के साथ, हर एक फ़्रेम में निर्मित।",
        },
      ],
      footnote: "एक नई टीवी सीरीज़ · जल्द आ रहा है",
    },
    notify: {
      eyebrow: "VI — जल्द आ रहा है",
      heading: "सबसे पहले जानें",
      body: "अपना ईमेल दें। जब माहिष्मती पर पहली किरण पड़ेगी, तो आप सबसे पहले हमसे सुनेंगे।",
      placeholder: "आपका ईमेल पता",
      button: "सूचित करें",
      note: "सीरीज़ आने पर एक ईमेल। बस इतना ही।",
      errorEmpty: "कृपया अपना ईमेल पता दर्ज करें।",
      errorInvalid: "कृपया एक मान्य ईमेल पता दर्ज करें।",
      successTitle: "आप सूची में शामिल हो गए हैं।",
      successBody: "पहली किरण पड़ते ही हम आपको लिखेंगे।",
      blessingCaption: "पहली किरण और महादेव के आशीर्वाद के साथ हम लिखेंगे।",
      toLabel: "प्रति",
      destinationLabel: "राजराजेश्वर मंदिर · माहेश्वर",
      landedPin: "माहिष्मती पहुँचा · माहेश्वर",
      notePlaceholder: "माहिष्मती के लिए अपना संदेश या प्रार्थना लिखें (वैकल्पिक)...",
      scrollHeader: "भोजपत्र संदेश · माहिष्मती",
      scrollEmptyNote: "आपका मुहरबंद संदेश माहेश्वर जाने के लिए तैयार है।",
      sendButton: "भेजें व सूचित करें",
      sendingButton: "प्रस्थान...",
      sentButton: "पहुँचा",
      writeAnother: "पुनः भेजें",
      followLabel: "सीरीज़ से जुड़ें:",
    },
    footer: {
      wordmark: "सहस्त्रबाहु",
      production: "क्राफ्ट क्रिएशन प्रोडक्शन की प्रस्तुति",
      location: "इंदौर, भारत · info@kraftcreation.com",
      copyright: "© 2026 क्राफ्ट क्रिएशन प्रा. लि. सर्वाधिकार सुरक्षित।",
      tagline: "रियलिटी री-इंजीनियर्ड",
      links: {
        privacy: "गोपनीयता",
        contact: "संपर्क",
        credits: "श्रेय",
      },
      modals: {
        privacy: {
          title: "गोपनीयता सूचना",
          body: "आपका ईमेल पता केवल SAHASTRABAHU के लॉन्च की एक सूचना भेजने के लिए उपयोग किया जाएगा। हम आपकी जानकारी किसी तीसरे पक्ष के साथ साझा नहीं करते। इस टीज़र पूर्वावलोकन के दौरान ईमेल केवल आपके ब्राउज़र में सुरक्षित रहता है।",
        },
        contact: {
          title: "क्राफ्ट क्रिएशन से संपर्क",
          body: "क्राफ्ट क्रिएशन प्रोडक्शन प्रा. लि.\nइंदौर, मध्य प्रदेश, भारत\n\nप्रेस, प्रोडक्शन व सहयोग संबंधी प्रश्न:\ninfo@kraftcreation.com",
        },
        credits: {
          title: "श्रेय",
          body: "सहस्त्रबाहु — क्राफ्ट क्रिएशन प्रोडक्शन की प्रस्तुति\nरियलिटी री-इंजीनियर्ड · इंदौर, भारत\n\nपवित्र नर्मदा के तट पर स्थित माहिष्मती (माहेश्वर), राजराजेश्वर मंदिर एवं कार्तवीर्य अर्जुन की गाथा से प्रेरित।",
        },
      },
    },
    chapters: [
      { id: "king", num: "I", label: "राजा" },
      { id: "city", num: "II", label: "नगरी" },
      { id: "flame", num: "III", label: "ज्योति" },
      { id: "wheel", num: "IV", label: "चक्र" },
      { id: "status", num: "V", label: "स्थिति" },
      { id: "notify", num: "VI", label: "सूचना" },
    ],
  },
} as const;
