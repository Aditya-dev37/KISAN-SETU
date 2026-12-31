// Comprehensive Crop dictionary mapping vernacular spoken terms across Hindi, Marathi, Punjabi, Tamil, Telugu, and English
const CROP_DICTIONARY = [
  {
    crop: "Tomato",
    category: "Vegetables",
    unit: "kg",
    defaultPrice: 32,
    defaultVariety: "Hybrid Red",
    image: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=600&auto=format&fit=crop&q=80",
    keywords: ["tomato", "tomatoes", "tamatar", "tamata", "tamater", "टोमैटो", "टमाटर", "टोमॅटो", "தக்காளி", "టమోటా", "ਟਮਾਟਰ"]
  },
  {
    crop: "Onion",
    category: "Vegetables",
    unit: "kg",
    defaultPrice: 28,
    defaultVariety: "Nashik Red",
    image: "https://images.unsplash.com/photo-1508747703725-719777637510?w=600&auto=format&fit=crop&q=80",
    keywords: ["onion", "onions", "pyaz", "pyaaz", "kanda", "kande", "कांदा", "प्याज़", "प्याज", "வெங்காயம்", "ఉల్లిపాయ", "ਪਿਆਜ਼"]
  },
  {
    crop: "Potato",
    category: "Vegetables",
    unit: "kg",
    defaultPrice: 24,
    defaultVariety: "Kufri Jyoti",
    image: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=600&auto=format&fit=crop&q=80",
    keywords: ["potato", "potatoes", "aloo", "alu", "aalu", "batata", "batate", "बटाटा", "आलू", "உருளைக்கிழங்கு", "బంగాళాదుంప", "ਆਲੂ"]
  },
  {
    crop: "Wheat",
    category: "Grains",
    unit: "quintal",
    defaultPrice: 2450,
    defaultVariety: "Sharbati Golden",
    image: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&auto=format&fit=crop&q=80",
    keywords: ["wheat", "gehun", "gehu", "gahu", "kanak", "गहूँ", "गेहूं", "गहू", "कनक", "கோதுமை", "గోధుమలు", "ਕਣਕ"]
  },
  {
    crop: "Rice",
    category: "Grains",
    unit: "quintal",
    defaultPrice: 3500,
    defaultVariety: "Basmati 1121",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80",
    keywords: ["rice", "paddy", "chawal", "tandul", "dhan", "चावल", "तांदूळ", "धान", "அரிசி", "వరి", "ਚੌਲ"]
  },
  {
    crop: "Green Chilli",
    category: "Vegetables",
    unit: "kg",
    defaultPrice: 65,
    defaultVariety: "Guntur Hot",
    image: "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=600&auto=format&fit=crop&q=80",
    keywords: ["chilli", "chili", "mirchi", "mirch", "hari mirch", "lal mirch", "मिर्ची", "मिरची", "பச்சை மிளகாய்", "పచ్చి మిరపకాయలు", "ਹਰੀ ਮਿਰਚ"]
  },
  {
    crop: "Garlic",
    category: "Vegetables",
    unit: "kg",
    defaultPrice: 140,
    defaultVariety: "Ooty White",
    image: "https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=600&auto=format&fit=crop&q=80",
    keywords: ["garlic", "lahsun", "lasun", "लहसुन", "लसूण", "பூண்டு", "వెల్లుల్లి", "ਲਸਣ"]
  },
  {
    crop: "Ginger",
    category: "Vegetables",
    unit: "kg",
    defaultPrice: 95,
    defaultVariety: "Fresh Root",
    image: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=600&auto=format&fit=crop&q=80",
    keywords: ["ginger", "adrak", "ale", "अदरक", "आले", "இஞ்சி", "అల్లం", "ਅਦਰਕ"]
  },
  {
    crop: "Cauliflower",
    category: "Vegetables",
    unit: "kg",
    defaultPrice: 38,
    defaultVariety: "Snowball White",
    image: "https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?w=600&auto=format&fit=crop&q=80",
    keywords: ["cauliflower", "gobhi", "gobi", "phool gobhi", "phoolkobi", "flower", "गोभी", "फुलकोबी", "காலிஃபிளவர்", "క్యాలీఫ్లవర్", "ਗੋਭੀ"]
  },
  {
    crop: "Cabbage",
    category: "Vegetables",
    unit: "kg",
    defaultPrice: 28,
    defaultVariety: "Green Pride",
    image: "https://images.unsplash.com/photo-1611105637889-3e75b9f71c4c?w=600&auto=format&fit=crop&q=80",
    keywords: ["cabbage", "patta gobhi", "bandgobhi", "kobee", "kobi", "पत्तागोभी", "पत्ता गोभी", "कोबी", "முட்டைக்கோஸ்", "క్యాబేజీ"]
  },
  {
    crop: "Lady Finger (Bhindi)",
    category: "Vegetables",
    unit: "kg",
    defaultPrice: 42,
    defaultVariety: "Fresh Green",
    image: "https://images.unsplash.com/photo-1425543103986-22abb7d7e8d2?w=600&auto=format&fit=crop&q=80",
    keywords: ["bhindi", "bhendi", "okra", "ladyfinger", "भिंडी", "भेंडी", "வெண்டைக்காய்", "బెండకాయ", "ਭਿੰਡੀ"]
  },
  {
    crop: "Green Peas",
    category: "Vegetables",
    unit: "kg",
    defaultPrice: 55,
    defaultVariety: "Sweet Green",
    image: "https://images.unsplash.com/photo-1587735243615-c03f25aaff15?w=600&auto=format&fit=crop&q=80",
    keywords: ["peas", "matar", "vatana", "wathana", "मटर", "वाटाणा", "பட்டாணி", "బఠానీలు", "ਮਟਰ"]
  },
  {
    crop: "Carrot",
    category: "Vegetables",
    unit: "kg",
    defaultPrice: 35,
    defaultVariety: "Red Ooty",
    image: "https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=600&auto=format&fit=crop&q=80",
    keywords: ["carrot", "gajar", "गाजर", "கேரட்", "క్యారెట్", "ਗਾਜਰ"]
  },
  {
    crop: "Brinjal (Eggplant)",
    category: "Vegetables",
    unit: "kg",
    defaultPrice: 30,
    defaultVariety: "Purple Round",
    image: "https://images.unsplash.com/photo-1590165482129-1b8b27698780?w=600&auto=format&fit=crop&q=80",
    keywords: ["brinjal", "eggplant", "baingan", "vangi", "ringna", "बैंगन", "वांगी", "கத்தரிக்காய்", "వంకాయ", "ਬੈਂਗਣ"]
  },
  {
    crop: "Spinach",
    category: "Vegetables",
    unit: "kg",
    defaultPrice: 25,
    defaultVariety: "Desi Palak",
    image: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600&auto=format&fit=crop&q=80",
    keywords: ["spinach", "palak", "पालक", "பசலைக்கீரை", "పాలకూర", "ਪਾਲਕ"]
  },
  {
    crop: "Fenugreek (Methi)",
    category: "Vegetables",
    unit: "kg",
    defaultPrice: 30,
    defaultVariety: "Fresh Green Methi",
    image: "https://images.unsplash.com/photo-1628773822503-930a84499d63?w=600&auto=format&fit=crop&q=80",
    keywords: ["methi", "fenugreek", "मेथी", "வெந்தயக்கீரை", "ਮੇਥੀ"]
  },
  {
    crop: "Coriander",
    category: "Vegetables",
    unit: "kg",
    defaultPrice: 40,
    defaultVariety: "Fresh Leaves",
    image: "https://images.unsplash.com/photo-1606914469725-e398d2f1d7ee?w=600&auto=format&fit=crop&q=80",
    keywords: ["coriander", "dhaniya", "kothimbir", "धनिया", "कोथिंबीर", "கொத்தமல்லி", "కొత్తిమీర", "ਧਨੀਆ"]
  },
  {
    crop: "Cucumber",
    category: "Vegetables",
    unit: "kg",
    defaultPrice: 28,
    defaultVariety: "Green Crisp",
    image: "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?w=600&auto=format&fit=crop&q=80",
    keywords: ["cucumber", "kheera", "kakdi", "खीरा", "काकडी", "வெள்ளரிக்காய்", "దోసకాయ", "ਖੀਰਾ"]
  },
  {
    crop: "Capsicum",
    category: "Vegetables",
    unit: "kg",
    defaultPrice: 50,
    defaultVariety: "Green Bell Pepper",
    image: "https://images.unsplash.com/photo-1563565375-f3fdfdbefa83?w=600&auto=format&fit=crop&q=80",
    keywords: ["capsicum", "shimla mirch", "bell pepper", "शिमला मिर्च", "ਢੋਲ ਮਿਰਚ"]
  },
  {
    crop: "Banana",
    category: "Fruits",
    unit: "dozen",
    defaultPrice: 45,
    defaultVariety: "Robusta Golden",
    image: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600&auto=format&fit=crop&q=80",
    keywords: ["banana", "kela", "keli", "केला", "केळी", "வாழைப்பழம்", "అరటిపండు", "ਕੇਲਾ"]
  },
  {
    crop: "Apple",
    category: "Fruits",
    unit: "kg",
    defaultPrice: 110,
    defaultVariety: "Kinnaur Royal",
    image: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=600&auto=format&fit=crop&q=80",
    keywords: ["apple", "seb", "safarchand", "सेब", "सफरचंद", "ஆப்பிள்", "ఆపిల్", "ਸੇਬ"]
  },
  {
    crop: "Mango",
    category: "Fruits",
    unit: "dozen",
    defaultPrice: 280,
    defaultVariety: "Alphonso Hapus",
    image: "https://images.unsplash.com/photo-1553279768-865429fa0078?w=600&auto=format&fit=crop&q=80",
    keywords: ["mango", "aam", "amba", "hapus", "आम", "आंबा", "மாம்பழம்", "మామిడి", "ਅੰਬ"]
  },
  {
    crop: "Pomegranate",
    category: "Fruits",
    unit: "kg",
    defaultPrice: 120,
    defaultVariety: "Bhagawa Red",
    image: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=600&auto=format&fit=crop&q=80",
    keywords: ["pomegranate", "anar", "dalimb", "अनार", "डाळिंब", "மாதுளை", "దానిమ్మ", "ਅਨਾਰ"]
  },
  {
    crop: "Orange",
    category: "Fruits",
    unit: "kg",
    defaultPrice: 60,
    defaultVariety: "Nagpur Sweet",
    image: "https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?w=600&auto=format&fit=crop&q=80",
    keywords: ["orange", "santra", "narangi", "संतरा", "संत्रे", "ஆரஞ்சு", "నారింజ", "ਸੰਤਰਾ"]
  },
  {
    crop: "Grapes",
    category: "Fruits",
    unit: "kg",
    defaultPrice: 75,
    defaultVariety: "Nashik Thompson",
    image: "https://images.unsplash.com/photo-1537640538966-79f369143f8f?w=600&auto=format&fit=crop&q=80",
    keywords: ["grapes", "angoor", "draksh", "द्राक्षे", "अंगूर", "திராட்சை", "ద్రాక్ష", "ਅੰਗੂਰ"]
  },
  {
    crop: "Papaya",
    category: "Fruits",
    unit: "kg",
    defaultPrice: 35,
    defaultVariety: "Taiwan 786 Red",
    image: "https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?w=600&auto=format&fit=crop&q=80",
    keywords: ["papaya", "papita", "popai", "पपीता", "पपई", "பப்பாளி", "బొప్పాయి", "ਪਪੀਤਾ"]
  },
  {
    crop: "Watermelon",
    category: "Fruits",
    unit: "kg",
    defaultPrice: 18,
    defaultVariety: "Kiran Sugar Pack",
    image: "https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&auto=format&fit=crop&q=80",
    keywords: ["watermelon", "tarbooj", "kalingad", "तरबूज", "कलिंगड", "தர்பூசணி", "పుచ్చకాయ", "ਤਰਬੂਜ਼"]
  },
  {
    crop: "Lemon",
    category: "Fruits",
    unit: "kg",
    defaultPrice: 80,
    defaultVariety: "Seedless Kagzi",
    image: "https://images.unsplash.com/photo-1590502593747-42a996133562?w=600&auto=format&fit=crop&q=80",
    keywords: ["lemon", "nimbu", "limbu", "नींबू", "लिंबू", "எலுமிச்சை", "నిమ్మకాయ", "ਨਿੰਬੂ"]
  },
  {
    crop: "Cow Milk",
    category: "Dairy",
    unit: "litre",
    defaultPrice: 54,
    defaultVariety: "Fresh A2 Cow Milk",
    image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&auto=format&fit=crop&q=80",
    keywords: ["milk", "doodh", "dudh", "gai ka doodh", "दूध", "பால்", "పాలు", "ਦੁੱਧ"]
  },
  {
    crop: "Buffalo Milk",
    category: "Dairy",
    unit: "litre",
    defaultPrice: 68,
    defaultVariety: "Murrah Pure Milk",
    image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600&auto=format&fit=crop&q=80",
    keywords: ["buffalo milk", "bhains doodh", "म्हैशीचे दूध", "भैंस का दूध"]
  },
  {
    crop: "Paneer",
    category: "Dairy",
    unit: "kg",
    defaultPrice: 340,
    defaultVariety: "Fresh Malai Paneer",
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=600&auto=format&fit=crop&q=80",
    keywords: ["paneer", "panir", "पनीर"]
  },
  {
    crop: "Ghee",
    category: "Dairy",
    unit: "litre",
    defaultPrice: 650,
    defaultVariety: "Desi Bilona Ghee",
    image: "https://images.unsplash.com/photo-1589927986086-3d48d30d6118?w=600&auto=format&fit=crop&q=80",
    keywords: ["ghee", "tup", "desi ghee", "घी", "तूप", "நெய்", "నెయ్యి", "ਘਿਓ"]
  },
  {
    crop: "Soybean",
    category: "Grains",
    unit: "quintal",
    defaultPrice: 4650,
    defaultVariety: "Yellow Seed",
    image: "https://images.unsplash.com/photo-1599940824399-b87987ceb72a?w=600&auto=format&fit=crop&q=80",
    keywords: ["soybean", "soya", "soyabean", "सोयाबीन", "சோயாபீன்", "సోయాబీన్", "ਸੋਇਆਬੀਨ"]
  },
  {
    crop: "Mustard",
    category: "Grains",
    unit: "quintal",
    defaultPrice: 5800,
    defaultVariety: "Black Seeded",
    image: "https://images.unsplash.com/photo-1508873696983-2df5703bc20d?w=600&auto=format&fit=crop&q=80",
    keywords: ["mustard", "sarson", "rai", "mohari", "सरसों", "मोहरी", "கடுகு", "ఆవాలు", "ਸਰ੍ਹੋਂ"]
  },
  {
    crop: "Cotton",
    category: "Grains",
    unit: "quintal",
    defaultPrice: 7200,
    defaultVariety: "Medium Staple",
    image: "https://images.unsplash.com/photo-1594897030560-69c57d760b9c?w=600&auto=format&fit=crop&q=80",
    keywords: ["cotton", "kapas", "rui", "कपास", "कापूस", "பருத்தி", "పత్తి", "ਕਪਾਹ"]
  },
  {
    crop: "Sugarcane",
    category: "Grains",
    unit: "quintal",
    defaultPrice: 340,
    defaultVariety: "Co-0238",
    image: "https://images.unsplash.com/photo-1597916829826-02e5bb4a54e0?w=600&auto=format&fit=crop&q=80",
    keywords: ["sugarcane", "ganna", "oos", "us", "गन्ना", "ऊस", "கரும்பு", "చెరకు", "ਗੰਨਾ"]
  },
  {
    crop: "Corn (Maize)",
    category: "Grains",
    unit: "quintal",
    defaultPrice: 2250,
    defaultVariety: "Yellow Corn",
    image: "https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=600&auto=format&fit=crop&q=80",
    keywords: ["corn", "maize", "makka", "bhutta", "makkai", "मक्का", "मका", "भुट्टा", "மக்காச்சோளம்", "మొక్కజొన్న", "ਮੱਕੀ"]
  },
  {
    crop: "Chickpea (Chana)",
    category: "Grains",
    unit: "quintal",
    defaultPrice: 5400,
    defaultVariety: "Desi Brown",
    image: "https://images.unsplash.com/photo-1515543237350-b3eea1ec8082?w=600&auto=format&fit=crop&q=80",
    keywords: ["chana", "chickpea", "gram", "harbara", "चना", "हरभरा", "கொண்டைக்கடலை", "శనగలు", "ਛੋਲੇ"]
  },
  {
    crop: "Groundnut (Peanut)",
    category: "Grains",
    unit: "quintal",
    defaultPrice: 6200,
    defaultVariety: "Bold Pods",
    image: "https://images.unsplash.com/photo-1567894340315-735d7c361db0?w=600&auto=format&fit=crop&q=80",
    keywords: ["groundnut", "peanut", "mungfali", "shengdana", "मूंगफली", "शेंगदाणा", "நிலக்கடலை", "వేరుశెనగ", "ਮੂੰਗਫਲੀ"]
  },
  {
    crop: "Bajra (Pearl Millet)",
    category: "Grains",
    unit: "quintal",
    defaultPrice: 2500,
    defaultVariety: "Desi Pearl",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600&auto=format&fit=crop&q=80",
    keywords: ["bajra", "bajri", "pearl millet", "बाजरा", "बाजरी", "கம்பு", "సజ్జలు", "ਬਾਜਰਾ"]
  },
  {
    crop: "Jowar (Sorghum)",
    category: "Grains",
    unit: "quintal",
    defaultPrice: 3100,
    defaultVariety: "Maldandi White",
    image: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600&auto=format&fit=crop&q=80",
    keywords: ["jowar", "jowari", "sorghum", "ज्वार", "ज्वारी", "சோளம்", "జొన్నలు", "ਜਵਾਰ"]
  }
];

// Comprehensive spoken number words mapping
const NUMBER_WORDS = {
  // 1-10
  "ek": 1, "do": 2, "teen": 3, "char": 4, "chaar": 4, "panch": 5, "paanch": 5,
  "che": 6, "chheh": 6, "saat": 7, "aath": 8, "nau": 9, "das": 10,
  // 11-20
  "gyarah": 11, "barah": 12, "terah": 13, "chaudah": 14, "pandrah": 15,
  "solah": 16, "satrah": 17, "atharah": 18, "unnis": 19, "bees": 20,
  // 21-30
  "ikkees": 21, "baees": 22, "teyees": 23, "chaubees": 24, "pachees": 25, "pachis": 25,
  "chhabees": 26, "sattaees": 27, "atthaees": 28, "untees": 29, "tees": 30,
  // 31-40
  "iktees": 31, "battis": 32, "tentees": 33, "chauntis": 34, "paintis": 35, "pantis": 35,
  "chhattis": 36, "saintees": 37, "adhtees": 38, "untalis": 39, "chalis": 40, "chaalis": 40,
  // 41-50
  "iktalis": 41, "bayalis": 42, "taintalis": 43, "chavalis": 44, "paintalis": 45,
  "chhiyalis": 46, "saintalis": 47, "adhtalis": 48, "unchas": 49, "pachas": 50, "pachaas": 50,
  // 51-60
  "ikkyavan": 51, "bavan": 52, "tirepan": 53, "chauvan": 54, "pachpan": 55,
  "chhappan": 56, "sattavan": 57, "atthavan": 58, "unsath": 59, "saath": 60,
  // 61-70
  "iksath": 61, "basath": 62, "tirsath": 63, "chausath": 64, "painsath": 65,
  "chhiyasath": 66, "sarsath": 67, "adsath": 68, "unhattar": 69, "sattar": 70,
  // 71-80
  "ikhattar": 71, "bahattar": 72, "tihattar": 73, "chauhattar": 74, "pachhattar": 75,
  "chhihattar": 76, "sathattar": 77, "athhattar": 78, "unyasi": 79, "assi": 80,
  // 81-90
  "ikyasi": 81, "bayasi": 82, "tirasi": 83, "chaurasi": 84, "pachasi": 85,
  "chhiyasi": 86, "satasi": 87, "athasi": 88, "nawasi": 89, "nabbe": 90,
  // 91-100
  "ikyanve": 91, "banve": 92, "tiranve": 93, "chauranve": 94, "pachanve": 95,
  "chhiyanve": 96, "santanve": 97, "athanve": 98, "ninyanve": 99,
  // Multipliers
  "sau": 100, "ek sau": 100, "dedh sau": 150, "do sau": 200, "dhai sau": 250,
  "teen sau": 300, "char sau": 400, "panch sau": 500, "hazar": 1000, "ek hazar": 1000, "do hazar": 2000,
  // Marathi & Devanagari numerals
  "एक": 1, "दोन": 2, "तीन": 3, "चार": 4, "पाच": 5, "सहा": 6, "सात": 7, "आठ": 8, "नऊ": 9, "दहा": 10,
  "अकरा": 11, "बारा": 12, "तेरा": 13, "चौदा": 14, "पंधरा": 15, "सोळा": 16, "सतरा": 17, "अठरा": 18, "एकोणीस": 19, "वीस": 20,
  "पंचवीस": 25, "तीस": 30, "पस्तीस": 35, "चाळीस": 40, "पन्नास": 50, "साठ": 60, "पासष्ठ": 65, "सत्तर": 70, "पंचाहत्तर": 75,
  "ऐंशी": 80, "नव्वद": 90, "शंभर": 100, "दीडशे": 150, "दोनशे": 200, "अडीचशे": 250, "पाचशे": 500, "हजार": 1000
};


const MONTH_NAMES = {
  "january": 1, "jan": 1, "जनवरी": 1,
  "february": 2, "feb": 2, "फरवरी": 2,
  "march": 3, "mar": 3, "मार्च": 3,
  "april": 4, "apr": 4, "अप्रैल": 4,
  "may": 5, "मई": 5,
  "june": 6, "jun": 6, "जून": 6,
  "july": 7, "jul": 7, "जुलाई": 7,
  "august": 8, "aug": 8, "अगस्त": 8,
  "september": 9, "sep": 9, "sept": 9, "सितंबर": 9,
  "october": 10, "oct": 10, "अक्टूबर": 10,
  "november": 11, "nov": 11, "नवंबर": 11,
  "december": 12, "dec": 12, "दिसंबर": 12
};

function formatIndianDate(d) {
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export const standardizeVoiceListing = (req, res) => {
  try {
    const { transcript, language = 'hi' } = req.body;

    if (!transcript || typeof transcript !== 'string' || transcript.trim().length === 0) {
      return res.status(400).json({
        success: false,
        isOutOfContext: true,
        error: "Voice transcript is empty. Please speak clearly into the microphone."
      });
    }

    const cleanText = transcript.trim().toLowerCase();
    let workingText = cleanText;

    // 1. Detect Agricultural Produce / Commodity
    let detectedCrop = null;
    for (const item of CROP_DICTIONARY) {
      for (const kw of item.keywords) {
        const regex = new RegExp(`\\b${kw}\\b`, 'i');
        if (regex.test(cleanText) || cleanText.includes(kw.toLowerCase())) {
          detectedCrop = item;
          break;
        }
      }
      if (detectedCrop) break;
    }

    // IF NO RECOGNIZED CROP OR OUT OF CONTEXT:
    if (!detectedCrop) {
      return res.status(200).json({
        success: false,
        isOutOfContext: true,
        error: "Invalid or Out-of-Context Data. We could not recognize any agricultural crop, fruit, vegetable, grain, or dairy produce in your speech. Please mention the crop name and quantity (e.g. 'Mere paas 100 kilo gehun hai 2500 rupaye'), then record again.",
        rawTranscript: transcript.trim()
      });
    }

    // 2. EXTRACT HARVEST DATE IN INDIAN FORMAT (DD/MM/YYYY)
    // Supports dates up to 1-2 years ago for stored crops/grains (e.g. "1 saal pehle", "15/03/2025", "6 mahine pehle")
    const today = new Date();
    let harvestDate = formatIndianDate(today);

    // A. Explicit Slash/Hyphen Date format: DD/MM/YYYY or DD-MM-YYYY or DD/MM/YY
    const explicitDateMatch = workingText.match(/\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})\b/);
    if (explicitDateMatch) {
      let day = parseInt(explicitDateMatch[1]);
      let month = parseInt(explicitDateMatch[2]);
      let year = parseInt(explicitDateMatch[3]);
      if (year < 100) year += 2000;
      harvestDate = `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
      workingText = workingText.replace(explicitDateMatch[0], ' ');
    } else {
      // B. Explicit Spoken Month Date: e.g. "15 March 2025", "10 मार्च 2025", "March 2025"
      const monthNamesRegex = Object.keys(MONTH_NAMES).join('|');
      const spokenDateMatch = workingText.match(new RegExp(`(\\d{1,2})?\\s*(?:th|st|nd|rd)?\\s*(${monthNamesRegex})\\s*(\\d{4})?`, 'i'));
      if (spokenDateMatch && (spokenDateMatch[1] || spokenDateMatch[3])) {
        const day = spokenDateMatch[1] ? parseInt(spokenDateMatch[1]) : 1;
        const month = MONTH_NAMES[spokenDateMatch[2].toLowerCase()];
        let year = spokenDateMatch[3] ? parseInt(spokenDateMatch[3]) : (month > today.getMonth() + 1 ? today.getFullYear() - 1 : today.getFullYear());
        harvestDate = `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
        workingText = workingText.replace(spokenDateMatch[0], ' ');
      } else {
        // C. "X saal pehle" / "1 year ago" / "pichle saal" / "1 saal purana" / "1 varsh aadhi"
        const yearAgoMatch = workingText.match(/(\d+|ek|one|do|two|teen|three|एक|दोन)?\s*(?:saal|year|years|varsh|साल|वर्ष)\s*(?:pehle|ago|aadhi|pehla|purana|पहले|आधी|ਪਹਿਲਾਂ|पुराना)?/i);
        if (yearAgoMatch && (workingText.includes('saal') || workingText.includes('year') || workingText.includes('varsh') || workingText.includes('साल') || workingText.includes('वर्ष') || workingText.includes('last year') || workingText.includes('pichle saal'))) {
          let years = 1;
          if (yearAgoMatch[1]) {
            const num = parseInt(yearAgoMatch[1]);
            years = isNaN(num) ? (NUMBER_WORDS[yearAgoMatch[1]] || 1) : num;
          }
          const d = new Date(today);
          d.setFullYear(today.getFullYear() - years);
          harvestDate = formatIndianDate(d);
          workingText = workingText.replace(yearAgoMatch[0], ' ');
        } else if (workingText.includes('pichle saal') || workingText.includes('last year') || workingText.includes('मागील वर्षी') || workingText.includes('ਪਿਛਲੇ ਸਾਲ')) {
          const d = new Date(today);
          d.setFullYear(today.getFullYear() - 1);
          harvestDate = formatIndianDate(d);
          workingText = workingText.replace(/(?:pichle saal|last year|मागील वर्षी|ਪਿਛਲੇ ਸਾਲ)/gi, ' ');
        } else {
          // D. "X mahine pehle" / "X months ago" / "pichle mahine" / "last month"
          const monthAgoMatch = workingText.match(/(\d+|ek|one|do|two|teen|three|char|four|panch|five|che|chhe|six|एक|दोन|तीन|चार|पाच|सहा)?\s*(?:mahine|mahina|month|months|महीने|महिना)\s*(?:pehle|ago|aadhi|pehla|पहले|आधी|ਪਹਿਲਾਂ)/i);
          if (monthAgoMatch && (workingText.includes('mahine') || workingText.includes('month') || workingText.includes('महीने') || workingText.includes('महिना'))) {
            let months = 1;
            if (monthAgoMatch[1]) {
              const num = parseInt(monthAgoMatch[1]);
              months = isNaN(num) ? (NUMBER_WORDS[monthAgoMatch[1]] || 1) : num;
            }
            const d = new Date(today);
            d.setMonth(today.getMonth() - months);
            harvestDate = formatIndianDate(d);
            workingText = workingText.replace(monthAgoMatch[0], ' ');
          } else if (workingText.includes('last season') || workingText.includes('pichle season') || workingText.includes('pichli fasal')) {
            const d = new Date(today);
            d.setMonth(today.getMonth() - 6);
            harvestDate = formatIndianDate(d);
            workingText = workingText.replace(/(?:last season|pichle season|pichli fasal)/gi, ' ');
          } else {
            // E. "X din pehle" / "X days ago"
            const daysAgoMatch = workingText.match(/(\d+|ek|do|teen|char|chaar|panch|paanch|chheh|saat|aath|दोन|तीन|चार|पाच|एक)\s*(?:din|days|divas|दहा|दिन|दिवस|ਦਿਨ)\s*(?:pehle|ago|aadhi|pehla|पहले|आधी|ਪਹਿਲਾਂ)/i);
            if (daysAgoMatch) {
              let days = parseInt(daysAgoMatch[1]);
              if (isNaN(days)) {
                days = NUMBER_WORDS[daysAgoMatch[1]] || 1;
              }
              const d = new Date(today);
              d.setDate(today.getDate() - days);
              harvestDate = formatIndianDate(d);
              workingText = workingText.replace(daysAgoMatch[0], ' ');
            } else if (workingText.match(/(?:kal|yesterday|काल|ਕੱਲ੍ਹ)/i)) {
              const d = new Date(today);
              d.setDate(today.getDate() - 1);
              harvestDate = formatIndianDate(d);
              workingText = workingText.replace(/(?:kal|yesterday|काल|ਕੱਲ੍ਹ)/gi, ' ');
            } else if (workingText.match(/(?:parso|parson|day before yesterday|परवा|परसों)/i)) {
              const d = new Date(today);
              d.setDate(today.getDate() - 2);
              harvestDate = formatIndianDate(d);
              workingText = workingText.replace(/(?:parso|parson|day before yesterday|परवा|परसों)/gi, ' ');
            } else if (workingText.match(/(?:tarso|tarson)/i)) {
              const d = new Date(today);
              d.setDate(today.getDate() - 3);
              harvestDate = formatIndianDate(d);
              workingText = workingText.replace(/(?:tarso|tarson)/gi, ' ');
            } else if (workingText.match(/(?:aaj|today|आज|today morning|aaj subah|fresh|ताज़ा)/i)) {
              harvestDate = formatIndianDate(today);
              workingText = workingText.replace(/(?:aaj|today|आज|today morning|aaj subah|fresh|ताज़ा)/gi, ' ');
            }
          }
        }
      }
    }

    // 3. EXTRACT QUANTITY & UNIT
    let quantity = null;
    let unit = detectedCrop.unit;

    const digitQtyMatch = workingText.match(/(\d+(?:\.\d+)?)\s*(kilo|kg|kgs|किलो|किग्रा|quintal|kvintal|kuntal|qtl|क्विंटल|litre|liter|ltr|लीटर|लिटर|dozen|darjan|दर्जन|डझन|bori|bag|crate|ton|tonnes)/i);
    if (digitQtyMatch) {
      quantity = parseFloat(digitQtyMatch[1]);
      const u = (digitQtyMatch[2] || '').toLowerCase();
      if (u.includes('quin') || u.includes('kuntal') || u.includes('kvintal') || u.includes('क्विंटल')) unit = 'quintal';
      else if (u.includes('kg') || u.includes('kilo') || u.includes('किलो')) unit = 'kg';
      else if (u.includes('lit') || u.includes('लीटर')) unit = 'litre';
      else if (u.includes('doz') || u.includes('darjan') || u.includes('दर्जन')) unit = 'dozen';
      workingText = workingText.replace(digitQtyMatch[0], ' ');
    }

    // 3.5 EXTRACT CULTIVATION COST (Cost to grow / Lagat / Kharcha)
    let cultivationCost = null;
    const costMatch = workingText.match(/(?:meri|hamari|apni)?\s*(?:lagat|laagat|kharch|kharcha|cost|cultivation cost|growing cost|production cost|लागत|खर्च|खर्चा|उत्पादन खर्च)\s*(?:hai|is|bhi|me|pe|par|prati\s*quintal|per\s*quintal|prati\s*kilo|per\s*kg|around|lagbhag|लगभग|:|=|था)?\s*(\d+(?:\.\d+)?)(?:\s*(?:rupaye|rupees|rs|inr|रुपये|₹))?/i) ||
                      workingText.match(/(\d+(?:\.\d+)?)\s*(?:rupaye|rs|₹|रुपये)?\s*(?:lagat|laagat|kharcha|kharch|cost to grow|per quintal lagat|prati quintal lagat|लागत)/i);
    if (costMatch && costMatch[1]) {
      cultivationCost = parseFloat(costMatch[1]);
      workingText = workingText.replace(costMatch[0], ' ');
    }

    // 4. EXTRACT PRICE (Both digits and spoken Indic number words!)
    let expectedPrice = null;

    // Pattern A: Number preceding rate/bhav/rupaye: e.g. "35 rate", "25 rupaye", "2450 bhav", "35/-", "35 ₹"
    const priceBeforeMatch = workingText.match(/(\d+(?:\.\d+)?)\s*(?:rupaye|rupees|rs|inr|रुपये|₹|bhav|rate|price|भाव|दर|कीमत|\/-|per kg|prati)/i);
    if (priceBeforeMatch && priceBeforeMatch[1]) {
      expectedPrice = parseFloat(priceBeforeMatch[1]);
      workingText = workingText.replace(priceBeforeMatch[0], ' ');
    }

    // Pattern B: Number following rate/bhav/rupaye: e.g. "bhav 35", "rate 40", "rupaye 25", "भाव 30"
    if (!expectedPrice) {
      const priceAfterMatch = workingText.match(/(?:bhav|rate|price|rupaye|rupees|dhar|रुपये|भाव|दर|कीमत)\s*(?:hai|is|me|pe|par|at|:|=|tha)?\s*(\d+(?:\.\d+)?)/i);
      if (priceAfterMatch && priceAfterMatch[1]) {
        expectedPrice = parseFloat(priceAfterMatch[1]);
        workingText = workingText.replace(priceAfterMatch[0], ' ');
      }
    }

    // Pattern C: Word price associated with rate/bhav/rupaye: e.g. "bhav pachees", "pachees rupaye", "rate chalis"
    if (!expectedPrice) {
      for (const [word, val] of Object.entries(NUMBER_WORDS)) {
        const regex = new RegExp(`(?:bhav|rate|price|rupaye|भाव|दर|कीमत)\\s*\\b${word}\\b|\\b${word}\\b\\s*(?:rupaye|rupees|rs|रुपये|कीमत|दर)`, 'i');
        const m = workingText.match(regex);
        if (m) {
          expectedPrice = val;
          workingText = workingText.replace(m[0], ' ');
          break;
        }
      }
    }

    // Check spoken word quantity if not matched in digits (e.g. "ek sau bori", "sau kilo", "do sau kg")
    if (!quantity) {
      for (const [word, val] of Object.entries(NUMBER_WORDS)) {
        const regex = new RegExp(`\\b${word}\\b`, 'i');
        if (regex.test(workingText)) {
          quantity = val;
          workingText = workingText.replace(regex, ' ');
          break;
        }
      }
    }

    if (!quantity || quantity <= 0) {
      quantity = unit === 'quintal' ? 25 : unit === 'dozen' ? 12 : 100;
    }

    // Pattern D: Any remaining explicit number in workingText
    if (!expectedPrice) {
      const remainingNumMatch = workingText.match(/\b(\d+(?:\.\d+)?)\b/);
      if (remainingNumMatch && remainingNumMatch[1]) {
        expectedPrice = parseFloat(remainingNumMatch[1]);
      }
    }

    // Fallback if no price was spoken
    if (!expectedPrice || expectedPrice <= 0) {
      expectedPrice = detectedCrop.defaultPrice;
    }

    // 5. Extract Variety & Origin
    let variety = detectedCrop.defaultVariety;
    if (cleanText.includes('hybrid') || cleanText.includes('हायब्रिड')) {
      variety = 'Hybrid Prime';
    } else if (cleanText.includes('desi') || cleanText.includes('गावरान') || cleanText.includes('देसी') || cleanText.includes('gavran')) {
      variety = 'Desi / Gavran';
    } else if (cleanText.includes('organic') || cleanText.includes('जैविक') || cleanText.includes('सेंद्रिय')) {
      variety = 'Certified Organic';
    } else if (cleanText.includes('sharbati') || cleanText.includes('शरबती')) {
      variety = 'Sharbati Premium';
    } else if (cleanText.includes('nashik') || cleanText.includes('नाशिक')) {
      variety = 'Nashik Special';
    } else if (cleanText.includes('basmati') || cleanText.includes('बासमती')) {
      variety = 'Basmati 1121';
    } else if (cleanText.includes('grade a') || cleanText.includes('नंबर 1') || cleanText.includes('no 1')) {
      variety = `${variety} Prime`;
    }

    // 6. Extract Quality Grade
    let qualityGrade = 'A';
    if (cleanText.includes('grade b') || cleanText.includes('medium') || cleanText.includes('standard') || cleanText.includes('मध्यम')) {
      qualityGrade = 'B';
    } else if (cleanText.includes('grade c') || cleanText.includes('processing') || cleanText.includes('छोटा') || cleanText.includes('chhota')) {
      qualityGrade = 'C';
    }

    // 7. Standardized English Title & Generated Description
    const standardizedTitle = `${variety} ${detectedCrop.crop}`;
    const generatedDescription = `Freshly harvested ${variety.toLowerCase()} ${detectedCrop.crop.toLowerCase()} (${qualityGrade}-grade quality). Direct from farm inventory. Spoken request: "${transcript.trim()}"`;

    // Default benchmark cultivation cost if farmer did not specify
    if (!cultivationCost || cultivationCost <= 0) {
      // Benchmark is approximately 50-60% of standard commodity value
      cultivationCost = Math.round(detectedCrop.defaultPrice * 0.55);
    }

    const extractedData = {
      crop: detectedCrop.crop,
      name: standardizedTitle,
      category: detectedCrop.category,
      quantity,
      unit,
      variety,
      harvestDate,
      qualityGrade,
      cultivationCost,
      costPerUnit: cultivationCost,
      expectedPrice,
      farmerPrice: expectedPrice,
      description: generatedDescription,
      image: detectedCrop.image,
      rawTranscript: transcript.trim(),
      language
    };

    return res.status(200).json({
      success: true,
      data: extractedData,
      confidenceScore: 0.98
    });
  } catch (error) {
    console.error("NLP Standardization error:", error);
    return res.status(500).json({
      success: false,
      error: error.message || "NLP Standardization failed"
    });
  }
};
