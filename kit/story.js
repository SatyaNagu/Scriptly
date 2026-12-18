// Scriptly: the story as text -> a film plan. Runs in the page that edits and in the page that draws.
// One plan feeds both the preview and the export, so what is seen is what is saved.
//
// The story format (plain text):
//   # Title of the story
//   [terrace, evening]          a new scene: the place, and optionally the light (day, evening, night, rain)
//   A plain line is narration.
//   Riya: A line with a name in front is spoken by that character.
//   Hindi line | Caption in English letters     (the part after | replaces the automatic caption)
//   Riya has an umbrella        from here on she holds it (anything in the library, or "nothing")
//   Riya sits / Aman is angry / Riya walks out / Riya wears a red saree     stage directions in plain English
//   == 3 saal baad ==           a card between moments
(function (G) {
'use strict';

// ---------------- other ways of saying the same thing ----------------
// Every place and thing gets these extra words when it registers, whichever library file it comes from.
const PLACE_SYN = {
  terrace: ['chhath', 'chat', 'roof top', 'rooftop terrace', 'top floor', 'upar chhat', 'chhat pe', 'chhat par', 'terrace garden', 'छत पर'],
  busstop: ['bus station', 'bus shelter', 'bus depot', 'bus adda', 'bus ka stop', 'bus stand pe', 'stop', 'बस स्टैंड', 'बस अड्डा'],
  cafe: ['café', 'coffee house', 'coffee bar', 'coffee place', 'cafeteria', 'canteen mein', 'college canteen', 'office canteen', 'tea house', 'starbucks', 'ccd', 'cafe coffee day', 'कैफे', 'कॉफ़ी हाउस'],
  room: ['house', 'home', 'my house', 'his house', 'her house', 'their house', 'flat', 'apartment', 'apartment flat', 'bungalow', 'bangla', 'kothi', 'haveli', 'makaan', 'makan', 'ghar pe', 'ghar par', 'ghar mein', 'living area', 'lounge',
    'sitting room', 'baithak', 'front room', 'family room', 'hall room', 'residence', 'mansion', 'मकान', 'घर पर', 'घर में', 'बैठक', 'हवेली', 'कोठी', 'फ़्लैट'],
  kitchen: ['rasoighar', 'rasoi ghar', 'cooking area', 'pantry', 'kitchen mein', 'रसोईघर', 'रसोई में'],
  street: ['road', 'sadak', 'raasta', 'rasta', 'lane', 'galli', 'gully', 'alley', 'colony', 'mohalla', 'neighbourhood', 'neighborhood', 'footpath', 'sidewalk', 'shops', 'shopping street', 'main road', 'chowraha', 'crossing',
    'सड़क पर', 'रास्ता', 'मोहल्ला', 'कॉलोनी', 'चौराहा'],
  college: ['university', 'uni', 'campus', 'college campus', 'varsity', 'institute', 'iit', 'engineering college', 'college building', 'vishwavidyalaya', 'विश्वविद्यालय', 'कैंपस', 'यूनिवर्सिटी'],
  park: ['public park', 'city park', 'udyan', 'company bagh', 'lawn garden', 'park bench', 'picnic spot', 'picnic', 'उद्यान'],
  bedroom: ['bed', 'sleeping room', 'master bedroom', 'my room', 'apna kamra', 'kamra', 'room mein', 'shayankaksh'],
  dining: ['dining hall', 'dinner', 'breakfast table', 'lunch table', 'khana khane', 'खाना'],
  office: ['work', 'corporate office', 'workstation', 'desk', 'it company', 'cubicle', 'interview', 'naukri', 'job', 'काम'],
  classroom: ['school class', 'lecture hall', 'lecture room', 'tuition', 'tuition class', 'coaching', 'coaching class', 'coaching centre', 'pariksha', 'परीक्षा', 'कोचिंग', 'ट्यूशन'],
  library: ['book shop', 'bookshop', 'bookstore', 'book store', 'study room', 'kitabon ki dukaan', 'किताबों की दुकान'],
  hospital: ['dispensary', 'doctor ka clinic', 'doctors clinic', 'medical', 'icu', 'emergency', 'operation theatre', 'nursing', 'dawakhana', 'दवाखाना'],
  restaurant: ['restaurent', 'restraunt', 'restorant', 'diner', 'eatery', 'hotel restaurant', 'food court', 'buffet', 'candle light dinner', 'dinner restaurant', 'bhojanalaya', 'भोजनालय'],
  clothshop: ['shop', 'store', 'dukaan', 'dukan', 'garment store', 'saree shop', 'tailor', 'darzi', 'trial room', 'दुकान', 'दर्ज़ी'],
  supermarket: ['grocery shop', 'kirana shop', 'kirane ki dukaan', 'general store', 'shopping mall store', 'big bazaar', 'dmart', 'd mart', 'reliance fresh'],
  wedding: ['shaadi hall', 'wedding venue', 'wedding stage', 'sangeet', 'pheras', 'phere', 'saat phere', 'engagement', 'sagai', 'ring ceremony', 'roka', 'संगीत', 'सगाई', 'फेरे'],
  train: ['train ke andar', 'inside train', 'train compartment', 'compartment', 'railway coach', 'sleeper coach', 'ac coach', 'local train', 'train journey', 'train ka safar', 'ट्रेन में'],
  bus: ['inside the bus', 'in the bus', 'bus ride', 'bus journey', 'school bus', 'college bus', 'volvo'],
  hostel: ['hostel room', 'paying guest', 'rented room', 'kiraye ka kamra', 'room mate', 'roommate'],
  gym: ['fitness', 'exercise', 'workout room', 'kasrat'],
  cinema: ['movies', 'movie', 'film', 'picture', 'pvr', 'inox', 'film dekhne', 'फ़िल्म', 'पिक्चर'],
  police: ['police thana', 'kotwali', 'कोतवाली'],
  bank: ['bank branch', 'cash counter', 'atm machine', 'bank ki line'],
  airport: ['flight', 'plane', 'aeroplane', 'airplane', 'check in', 'boarding', 'departure lounge', 'hawaijahaz', 'hawai jahaz', 'हवाई जहाज़', 'फ़्लाइट'],
  hotel: ['hotel room', 'room service', 'guest house', 'dharamshala', 'lodge room', 'motel', 'inn', 'धर्मशाला'],
  party: ['birthday celebration', 'anniversary', 'anniversary party', 'farewell', 'farewell party', 'welcome party', 'kitty party', 'get together', 'celebration party', 'new year party', 'surprise party', 'सालगिरह'],
  balcony: ['verandah', 'veranda', 'varanda', 'baramda', 'baramada', 'gallery', 'window side', 'बरामदा'],
  beach: ['ocean', 'sea beach', 'coast', 'shore', 'sand', 'goa', 'juhu', 'marine drive', 'sagar', 'सागर', 'तट'],
  mountains: ['mountain top', 'valley', 'ghati', 'trek', 'trekking', 'parvat', 'पर्वत', 'घाटी'],
  lakeside: ['pond', 'lake side', 'lake shore', 'sarovar', 'सरोवर'],
  ghat: ['river side', 'riverside', 'banaras', 'varanasi', 'kashi', 'rishikesh', 'haridwar', 'yamuna', 'nadi kinare', 'बनारस', 'वाराणसी'],
  village: ['countryside', 'rural', 'desh', 'apna gaon', 'gram', 'kasba', 'qasba', 'गांव में', 'क़स्बा'],
  fields: ['farmland', 'paddy field', 'wheat field', 'crops', 'kheti', 'खेती'],
  temple: ['shrine', 'mandir mein', 'pooja', 'puja', 'darshan', 'देवालय', 'पूजा'],
  platform: ['railway', 'station platform', 'waiting for train', 'stesan', 'टेशन'],
  market: ['sabzi', 'sabji', 'vegetable shop', 'fruit market', 'local market', 'weekly market', 'sabzi wala', 'सब्ज़ी'],
  teastall: ['chai wala', 'chaiwala', 'chai ki thadi', 'roadside chai', 'kulhad chai', 'cutting chai', 'चाय वाला'],
  dhaba: ['roadside dhaba', 'highway restaurant', 'truck stop', 'punjabi dhaba'],
  garden: ['flower garden', 'rose garden', 'fountain', 'botanical garden', 'udyaan', 'फुलवारी', 'फ़व्वारा'],
  cricket: ['sports ground', 'play ground', 'khel maidan', 'match', 'cricket match', 'net practice', 'खेल का मैदान'],
  school: ['school building', 'school campus', 'outside school', 'school gate pe', 'स्कूल के बाहर'],
  bridge: ['over bridge', 'footbridge', 'foot over bridge', 'river view', 'pull'],
  square: ['shopping mall', 'mall road city', 'city centre', 'city center', 'market square', 'statue', 'downtown area', 'connaught place', 'cp'],
  weddinglawn: ['outdoor shaadi', 'reception lawn', 'wedding reception', 'reception party', 'shaadi ka pandal'],
  mela: ['amusement park', 'ferris wheel', 'jhula', 'fair ground', 'exhibition', 'utsav', 'उत्सव', 'प्रदर्शनी'],
  forest: ['woods', 'trees', 'van', 'jungle safari', 'wild', 'जंगल में'],
  desert: ['sand dunes', 'camel', 'oont', 'jaisalmer', 'jaipur', 'durg', 'दुर्ग'],
  snowtown: ['snow', 'snowy hills', 'hill station town', 'kashmir', 'gulmarg', 'darjeeling', 'nainital', 'मनाली में', 'कश्मीर'],
};
const THING_SYN = {
  umbrella: ['chhata', 'chhaata', 'chata', 'brolly', 'छाता'],
  cup: ['mug', 'kulhad', 'kullad', 'cutting chai', 'cup of tea', 'cup of chai', 'cup of coffee', 'tea cup', 'teacup', 'coffee mug', 'chai ka cup', 'chai ka glass', 'pyala', 'pyaala'],
  phone: ['cellphone', 'cell phone', 'smartphone', 'smart phone', 'iphone', 'mobile phone', 'handphone', 'fone', 'phone call'],
  book: ['novel', 'textbook', 'story book', 'storybook', 'copy', 'kitaabein', 'kitabein', 'pustak'],
  newspaper: ['news paper', 'akhbar', 'times of india', 'daily paper', 'magazine'],
  flower: ['red rose', 'roses', 'gulab', 'lily', 'tulip', 'sunflower', 'marigold', 'genda', 'phool', 'phul'],
  gift: ['gifts', 'present', 'presents', 'gift box', 'surprise gift', 'box', 'packet', 'upahaar', 'tohfa', 'tauhfa'],
};
// the light and the air: more words for each
const MORE_LIGHT = { day: ['noon', 'afternoon', 'daytime', 'day time', 'dopahar', 'savere', 'sunny', 'bright', 'dhoop', 'दोपहर', 'धूप'], evening: ['dusk', 'twilight', 'sundown', 'sanjh', 'saanjh', 'godhuli', 'सांझ'],
  night: ['midnight', 'late night', 'nighttime', 'night time', 'dark', 'andhera', 'aadhi raat', 'आधी रात', 'अंधेरा'], rain: ['rainy', 'raining', 'monsoon', 'drizzle', 'barsaat', 'barsat', 'baarish mein', 'बरसात'] };
const MORE_AIR = { snow: ['snowfall', 'snowy', 'barfbari', 'बर्फ़बारी'], fog: ['foggy', 'misty', 'smog', 'kohre'], leaves: ['autumn leaves', 'falling leaves', 'breeze', 'hawa', 'हवा'], storm: ['stormy', 'thunderstorm', 'aandhi', 'आंधी'],
  hearts: ['love', 'romance'], crowd: ['people', 'rush', 'traffic', 'log'], flashback: ['old days', 'years ago', 'childhood', 'bachpan', 'बचपन'], dream: ['dreaming', 'imagine', 'fantasy', 'kalpana'] };
const words2 = (o, more) => { for (const k in more) o[k] = (o[k] || []).concat(more[k]); };

// ---- matching that forgives: plurals, small spelling mistakes
const singular = w => w.length > 4 && /ies$/.test(w) ? w.slice(0, -3) + 'y' : w.length > 4 && /(ses|xes|ches|shes)$/.test(w) ? w.slice(0, -2) : w.length > 3 && /[^s]s$/.test(w) ? w.slice(0, -1) : w;
function editDistance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const cur = [i]; let low = i;
    for (let j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], prev[j - 2] + 1); low = Math.min(low, cur[j]); }
    if (low > max) return max + 1; prev = cur; }
  return prev[b.length];
}
// the closest single word in a list, if it is close enough to be a typing slip
function nearest(w, list) { if (w.length < 5) return null; const max = w.length >= 8 ? 2 : 1; let best = null, bd = max + 1;
  for (const [x, key] of list) { if (x.includes(' ') || Math.abs(x.length - w.length) > max) continue; const d = editDistance(w, x, max); if (d < bd) { bd = d; best = key; } }
  return best; }

// ---------------- the library: places and things register themselves (kit/sets.js, kit/places-*.js, kit/things*.js) ----------------
const PLACES = {}, THINGS = {};
const uniq = a => [...new Set(a.map(w => String(w).toLowerCase().trim()).filter(Boolean))];
function place(def) { def.words = uniq(def.words.concat(PLACE_SYN[def.key] || [])); PLACES[def.key] = def; }
function thing(def) { def.words = uniq(def.words.concat(THING_SYN[def.key] || [])); THINGS[def.key] = def; if (def.seen) def.seenRe = new RegExp('(' + def.seen + ')'); }
const MOODS = { day: ['day', 'morning', 'subah', 'दिन', 'सुबह'], evening: ['evening', 'sunset', 'shaam', 'शाम'], night: ['night', 'raat', 'रात'], rain: ['rain', 'baarish', 'barish', 'बारिश'] };
words2(MOODS, MORE_LIGHT);
function readTag(tag) {
  const s = ' ' + tag.toLowerCase().replace(/[,;/]+/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  let set = null, best = 0, mood = [];
  // the longest matching word wins, so "railway station" beats "station"
  const s1 = ' ' + s.trim().split(' ').map(singular).join(' ') + ' ';
  for (const k in PLACES) for (const w of PLACES[k].words) if (w.length > best && (s.includes(' ' + w + ' ') || s1.includes(' ' + w + ' '))) { set = k; best = w.length; }
  if (!set) { const all = []; for (const k in PLACES) for (const w of PLACES[k].words) all.push([w, k]);
    const lights = Object.values(MOODS).flat().map(w => w.toLowerCase());
    for (const w of s.trim().split(' ')) if (!lights.includes(w)) { const hit = nearest(w, all); if (hit) { set = hit; break; } } }
  for (const k in MOODS) if (MOODS[k].some(w => s.includes(' ' + w.toLowerCase() + ' '))) mood.push(k);
  if ((mood.includes('storm') || mood.includes('flood')) && !mood.includes('rain')) mood.push('rain');
  return { set, mood };
}

// ---------------- Hindi -> captions in English letters ----------------
const CONS = { 'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n', 'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n', 'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n', 'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'w', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
  'क़': 'q', 'ख़': 'kh', 'ग़': 'g', 'ज़': 'z', 'ड़': 'd', 'ढ़': 'dh', 'फ़': 'f', 'य़': 'y' };
const NUKTA = { 'क': 'क़', 'ख': 'ख़', 'ग': 'ग़', 'ज': 'ज़', 'ड': 'ड़', 'ढ': 'ढ़', 'फ': 'फ़', 'य': 'य़' };
const SIGN = { 'ा': 'A', 'ि': 'i', 'ी': 'I', 'ु': 'u', 'ू': 'U', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ृ': 'ri', 'ॉ': 'o', 'ॅ': 'e' };
const INDEP = { 'अ': 'a', 'आ': 'A', 'इ': 'i', 'ई': 'I', 'उ': 'u', 'ऊ': 'U', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऋ': 'ri', 'ऑ': 'o', 'ऍ': 'e' };
const WORDS = { 'मैं': 'main', 'में': 'mein', 'हैं': 'hain', 'है': 'hai', 'हूँ': 'hoon', 'हूं': 'hoon', 'हाँ': 'haan', 'हां': 'haan', 'नहीं': 'nahi', 'वो': 'wo', 'वह': 'woh', 'यह': 'yeh', 'ये': 'ye',
  'और': 'aur', 'क्या': 'kya', 'क्यों': 'kyun', 'कि': 'ki', 'तो': 'toh', 'न': 'na', 'माँ': 'maa', 'मां': 'maa', 'एक': 'ek', 'उन्होंने': 'unhone', 'इसलिए': 'isliye', 'लिए': 'liye', 'किए': 'kiye',
  'गए': 'gaye', 'गई': 'gayi', 'गयी': 'gayi', 'हुए': 'hue', 'हुई': 'hui', 'आई': 'aayi', 'आए': 'aaye', 'आया': 'aaya', 'आ': 'aa', 'कोई': 'koi', 'कई': 'kai', 'मैंने': 'maine', 'तुम्हें': 'tumhe',
  'उन्हें': 'unhe', 'हमें': 'hume', 'मुझे': 'mujhe', 'तुझे': 'tujhe', 'दोनों': 'dono', 'थैंक': 'thank', 'यू': 'you', 'सॉरी': 'sorry', 'प्लीज़': 'please', 'ओके': 'okay', 'हाय': 'hi', 'हेलो': 'hello',
  'फ़ोन': 'phone', 'कॉल': 'call', 'कॉल्स': 'calls', 'मैसेज': 'message', 'स्टॉप': 'stop', 'कॉलेज': 'college', 'ऑफ़िस': 'office', 'चाय': 'chai', 'टाइम': 'time', 'लेट': 'late', 'मम्मी': 'mummy',
  'पापा': 'papa', 'आंटी': 'aunty', 'अंकल': 'uncle', 'टेरेस': 'terrace', 'डील': 'deal', 'प्लान': 'plan', 'प्लानिंग': 'planning', 'रूम': 'room', 'किचन': 'kitchen', 'कैंटीन': 'canteen', 'टेबल': 'table',
  'कप': 'cup', 'ट्रे': 'tray', 'कार': 'car', 'टॉय': 'toy', 'मिनट': 'minute', 'सेकंड': 'second', 'नंबर': 'number', 'स्पेशल': 'special', 'सेम': 'same', 'नेक्स्ट': 'next', 'पॉइंट': 'point', 'लव': 'love',
  'स्टोरी': 'story', 'मैगी': 'maggi', 'कमेटी': 'committee', 'रिजेक्शन': 'rejection', 'बायोडाटा': 'biodata', 'कुकिंग': 'cooking', 'एक्सपर्ट': 'expert', 'मिशन': 'mission', 'सीट': 'seat', 'टिकट': 'ticket',
  'ट्रेन': 'train', 'स्टेशन': 'station', 'क्लास': 'class', 'नोट्स': 'notes', 'पेन': 'pen', 'बुक': 'book', 'कॉफ़ी': 'coffee', 'रिकॉर्ड': 'record', 'वीडियो': 'video', 'फ़ोटो': 'photo', 'ड्राइंग': 'drawing',
  'सोफ़े': 'sofe', 'प्लास्टिक': 'plastic', 'रिमोट': 'remote', 'टीवी': 'TV', 'गेस्ट': 'guest', 'शोकेस': 'showcase', 'ज़्यादा': 'zyada', 'सिर्फ़': 'sirf', 'वक़्त': 'waqt', 'पर': 'par', 'अब': 'ab',
  'जब': 'jab', 'तब': 'tab', 'सब': 'sab', 'कब': 'kab', 'हम': 'hum', 'तुम': 'tum', 'बस': 'bas', 'मत': 'mat', 'बहुत': 'bahut', 'कुछ': 'kuch', 'सच': 'sach', 'उस': 'us', 'इस': 'is', 'थी': 'thi', 'थीं': 'thi',
  'अच्छा': 'achha', 'अच्छी': 'achhi', 'अच्छे': 'achhe', 'ज़िंदगी': 'zindagi', 'इंतज़ार': 'intezaar', 'शहर': 'sheher', 'पहली': 'pehli', 'पहला': 'pehla', 'पहले': 'pehle', 'पहन': 'pehen', 'कहना': 'kehna',
  'रहा': 'raha', 'रही': 'rahi', 'रहे': 'rahe', 'चाहिए': 'chahiye', 'दिल': 'dil', 'प्यार': 'pyaar', 'छतरी': 'chhatri', 'ख़ुश': 'khush', 'ख़ुद': 'khud', 'मुलाक़ात': 'mulaqat', 'कहानी': 'kahani',
  'बारिश': 'baarish', 'शादी': 'shaadi', 'रिश्ता': 'rishta', 'रिश्ते': 'rishte', 'साड़ी': 'saree', 'कुर्ता': 'kurta', 'कुर्ते': 'kurte', 'अख़बार': 'akhbaar', 'अखबार': 'akhbaar', 'पेज': 'page', 'क्रॉसवर्ड': 'crossword', 'सत्या': 'Satya', 'मोहब्बत': 'mohabbat', 'हनीमून': 'honeymoon', 'रोज़': 'roz', 'शब्द': 'shabd', 'अक्षर': 'akshar' };
const isCons = c => CONS[c] !== undefined, DEV = /[ऀ-ॿ]/;
function oneWord(w) {
  if (WORDS[w]) return WORDS[w];
  // fold base + nukta into one letter
  let s = ''; for (let i = 0; i < w.length; i++) { if (w[i + 1] === '़' && NUKTA[w[i]]) { s += NUKTA[w[i]]; i++; } else if (w[i] !== '़') s += w[i]; }
  // units: a consonant (or none), its vowel, and whether a nasal follows
  const U = [];
  for (let i = 0; i < s.length; i++) { const c = s[i];
    if (isCons(c)) { if (c === 'ज' && s[i + 1] === '्' && s[i + 2] === 'ञ') { U.push({ c: 'gy', v: 'a', inh: true }); i += 2; continue; }
      U.push({ c: CONS[c], v: 'a', inh: true, raw: c }); }
    else if (c === '्') { if (U.length) { U[U.length - 1].v = ''; U[U.length - 1].inh = false; U[U.length - 1].hal = true; } }
    else if (SIGN[c]) { if (U.length) { U[U.length - 1].v = SIGN[c]; U[U.length - 1].inh = false; } }
    else if (INDEP[c]) U.push({ c: '', v: INDEP[c], inh: false })
    else if (c === 'ं' || c === 'ँ') { if (U.length) U[U.length - 1].n = true; }
    else if (c === 'ः') { if (U.length) U[U.length - 1].h = true; }
    else if (c >= '०' && c <= '९') U.push({ c: String(c.charCodeAt(0) - 0x966), v: '', inh: false, hal: true });
  }
  const n = U.length; if (!n) return '';
  // the silent "a": at the end of a word, and between two sounded syllables
  const last = U[n - 1];
  if (n > 1 && last.inh && !last.n) { const afterCluster = U[n - 2].hal; if (!(afterCluster && 'यरलव'.includes(last.raw || ''))) { last.v = ''; last.gone = true; } }
  for (let i = n - 2; i >= 1; i--) { const u = U[i], p = U[i - 1], q = U[i + 1];
    if (u.inh && !u.n && !u.h && p.v && !p.n && !p.hal && q.v && !q.gone && q.c && !u.hal) { u.v = ''; u.gone = true; } }
  let out = '';
  for (let i = 0; i < n; i++) { const u = U[i], end = i === n - 1, q = U[i + 1];
    let v = u.v;
    const closing = q && !q.v && i + 1 === n - 1 && !q.n;       // this vowel sits before one final consonant
    if (v === 'A') v = (closing || (i === 0 && !u.c && n <= 3)) ? 'aa' : 'a';
    else if (v === 'I') v = ((!u.c && i === 0) || closing) ? 'ee' : 'i';
    else if (v === 'U') v = end && !u.n ? 'u' : 'oo';
    let nas = '';
    if (u.n) { const nx = q ? q.c[0] : ''; nas = 'pbm'.includes(nx) && nx ? 'm' : 'n';
      if (end) { if (u.v === 'e') { v = 'ei'; } else if (u.v === 'I') { nas = ''; } } }
    out += u.c + v + nas + (u.h ? 'h' : '');
  }
  return out;
}
function translit(dev) {
  let s = dev.replace(/\[[a-z-]+\]/gi, ' ').replace(/।/g, '.').replace(/॥/g, '.');
  s = s.replace(/[ऀ-ॿ]+/g, oneWord).replace(/\s+([.,!?])/g, '$1').replace(/\s+/g, ' ').trim();
  s = s.replace(/(^|(?<![.…])[.!?]\s+|["“]\s*)([a-z])/g, (m, a, b) => a + b.toUpperCase()).replace(/\bmain\b/g, 'main').replace(/(^|\s)i(\s|$)/g, '$1I$2');
  return s;
}

// ---------------- who is who ----------------
const FEMALE = ['riya', 'meera', 'mira', 'ishita', 'priya', 'prema', 'pooja', 'puja', 'anaya', 'neha', 'kavya', 'sita', 'gita', 'geeta', 'anjali', 'simran', 'naina', 'tara', 'zoya', 'sara', 'diya', 'isha', 'aisha',
  'nisha', 'kiran', 'mummy', 'maa', 'aunty', 'dadi', 'nani', 'didi', 'bhabhi', 'chachi', 'mausi', 'bua', 'shreya', 'tanvi', 'aditi', 'sneha', 'kajal', 'payal', 'radha', 'suman', 'rani', 'nurse', 'dulhan', 'bride',
  'madam', 'teacher', 'saas', 'bahu', 'beti', 'behen', 'sakhi', 'katha', 'khushi', 'muskaan', 'jyoti', 'lakshmi', 'parvati', 'gauri', 'munni', 'pinky', 'guddi', 'chhoti', 'gudiya', 'pari'];
const MALE = ['satya', 'prem', 'rahul', 'aman', 'arjun', 'kabir', 'raj', 'rohan', 'rohit', 'vikram', 'karan', 'dev', 'aryan', 'ayaan', 'sameer', 'samir', 'papa', 'uncle', 'dada', 'nana', 'bhaiya', 'chacha', 'mama', 'bunty',
  'chhotu', 'raju', 'vijay', 'ajay', 'sanjay', 'aditya', 'krishna', 'shiva', 'surya', 'mishra', 'sharma', 'verma', 'gupta', 'waiter', 'driver', 'conductor', 'doctor', 'boss', 'sir', 'police', 'inspector', 'constable',
  'pandit', 'pujari', 'dulha', 'groom', 'dukandaar', 'shopkeeper', 'guard', 'lawyer', 'vakil', 'sasur', 'beta', 'bhai', 'dost', 'chaiwala', 'rickshawala', 'kaka', 'baba', 'munna', 'pappu', 'babloo', 'guddu', 'chintu', 'golu'];
const ELDER = ['mummy', 'maa', 'aunty', 'dadi', 'nani', 'papa', 'uncle', 'dada', 'nana', 'chacha', 'chachi', 'mausi', 'bua', 'mama', 'teacher', 'boss', 'sir', 'doctor', 'pandit', 'pujari', 'saas', 'sasur', 'kaka', 'baba', 'madam', 'inspector'];
const GRAND = ['dadi', 'nani', 'dada', 'nana', 'baba'];
const KID = ['bunty', 'chhotu', 'guddu', 'munni', 'pinky', 'chintu', 'golu', 'raju', 'munna', 'pappu', 'babloo', 'guddi', 'chhoti', 'gudiya', 'pari'];
// a name that is a job gets the job's clothes
const ROLES = { doctor: 'coat', nurse: 'coat', police: 'uniform', inspector: 'uniform', constable: 'uniform', guard: 'uniform', pandit: 'pandit', pujari: 'pandit', waiter: 'waiter', dulhan: 'bride', bride: 'bride',
  dulha: 'groom', groom: 'groom', boss: 'blazer', lawyer: 'blazer', vakil: 'blazer', driver: 'driver', rickshawala: 'driver', shopkeeper: 'shopkeeper', dukandaar: 'shopkeeper', chaiwala: 'shopkeeper', student: 'school' };
function nameKind(name) {
  const n = translit(name).toLowerCase().replace(/[^a-z]/g, '') || name.toLowerCase();
  const female = FEMALE.includes(n) ? true : MALE.includes(n) ? false : /(a|i|ee|aa)$/.test(n);
  return { key: n, female, elder: ELDER.includes(n), grand: GRAND.includes(n), kid: KID.includes(n), role: ROLES[n] || null };
}
// ---- vehicles and animals you can ride: the seat's height above the ground and its place along the vehicle, in the thing's own units
const RIDE = { bicycle: { seat: 262, x: -54, k: 1.4 }, scooter: { seat: 216, x: -110, k: 1.5 }, motorbike: { seat: 195, x: -75, k: 1.6 }, tractor: { seat: 300, x: -55, k: 1.6 }, horse: { seat: 430, x: 0, k: 1.3 },
  cyclerickshaw: { seat: 320, x: 45, k: 1.35 }, bullockcart: { seat: 260, x: -140, k: 1.5 },
  // inside: win is the middle of the window's height, so the head shows through it (the hidden body may go below the ground line)
  rowboat: { win: 330, cut: 160, x: 0, k: 1.5, inside: 1 }, car: { win: 262, x: 90, k: 2.1, inside: 1 }, taxi: { win: 262, x: 90, k: 2.1, inside: 1 }, policejeep: { win: 295, x: 60, k: 1.9, inside: 1 }, ambulance: { win: 335, x: 190, k: 2.3, inside: 1 },
  van: { win: 315, x: 105, k: 2.1, inside: 1 }, truck: { win: 342, x: 270, k: 2.2, inside: 1 }, autorickshaw: { win: 255, x: 60, k: 2, inside: 1 } , jhoola: { seat: 238, x: 0 } , elephant: { seat: 590, x: -40, k: 1 }, camel: { seat: 500, x: -60, k: 1 } };
// ---- the cast, written at the top of the story: "Cast: Riya (girl), Aman (boy), Maa (mother), Dr. Mehta (doctor)"
// Each type sets who the person is (and so their face, clothes and voice); a type with no man or woman in it takes that from the name.
const TYPES = [
  { key: 'girl', name: 'Young woman', kind: { female: true }, names: ['Riya', 'Meera', 'Priya', 'Anaya', 'Kavya', 'Naina', 'Isha', 'Simran', 'Tara', 'Zoya'],
    words: ['girl', 'young woman', 'woman', 'ladki', 'lady', 'young lady', 'wife', 'biwi', 'patni', 'girlfriend', 'gf', 'sister', 'didi', 'behen', 'bahu', 'saheli', 'sakhi', 'she'] },
  { key: 'boy', name: 'Young man', kind: { female: false }, names: ['Aman', 'Rahul', 'Kabir', 'Rohan', 'Arjun', 'Karan', 'Dev', 'Sameer', 'Vikram', 'Ayaan'],
    words: ['boy', 'young man', 'man', 'ladka', 'guy', 'husband', 'pati', 'boyfriend', 'bf', 'brother', 'bhai', 'bhaiya', 'dost', 'friend', 'he'] },
  { key: 'mother', name: 'Mother', kind: { female: true, elder: true }, names: ['Maa', 'Mummy', 'Saas'], words: ['mother', 'maa', 'mom', 'mum', 'mummy', 'mata', 'mataji', 'ammi', 'amma', 'saas', 'mother in law'] },
  { key: 'father', name: 'Father', kind: { female: false, elder: true }, names: ['Papa', 'Pitaji', 'Sasur'], words: ['father', 'papa', 'dad', 'daddy', 'pita', 'pitaji', 'abbu', 'baapu', 'sasur', 'father in law'] },
  { key: 'grandma', name: 'Grandmother', kind: { female: true, elder: true, grand: true }, names: ['Dadi', 'Nani'], words: ['grandmother', 'grandma', 'granny', 'dadi', 'nani', 'old woman', 'old lady', 'budhiya', 'dadi maa'] },
  { key: 'grandpa', name: 'Grandfather', kind: { female: false, elder: true, grand: true }, names: ['Dada', 'Nana', 'Baba'], words: ['grandfather', 'grandpa', 'dada', 'nana', 'old man', 'buzurg', 'baba', 'dadaji', 'nanaji'] },
  { key: 'aunty', name: 'Aunty', kind: { female: true, elder: true }, names: ['Aunty', 'Chachi', 'Mausi', 'Bua', 'Mami'], words: ['aunty', 'aunt', 'chachi', 'mausi', 'bua', 'mami', 'tai', 'padosan', 'neighbour aunty', 'neighbor aunty'] },
  { key: 'uncle', name: 'Uncle', kind: { female: false, elder: true }, names: ['Uncle', 'Chacha', 'Mama', 'Tauji'], words: ['uncle', 'chacha', 'mama', 'tau', 'tauji', 'mausa', 'fufa', 'padosi', 'neighbour uncle', 'neighbor uncle'] },
  { key: 'littlegirl', name: 'Little girl', kind: { female: true, kid: true }, names: ['Pari', 'Munni', 'Gudiya', 'Pinky', 'Chhoti'], words: ['little girl', 'girl child', 'daughter', 'beti', 'chhoti', 'gudiya', 'small girl', 'little sister', 'choti behen'] },
  { key: 'littleboy', name: 'Little boy', kind: { female: false, kid: true }, names: ['Chhotu', 'Golu', 'Bunty', 'Chintu', 'Munna'], words: ['little boy', 'boy child', 'son', 'beta', 'chhotu', 'kid', 'child', 'bachcha', 'small boy', 'little brother', 'chhota bhai'] },
  { key: 'baby', name: 'Baby', kind: { kid: true, baby: true }, f: false, names: ['Baby', 'Munna', 'Gudiya'], words: ['baby', 'newborn', 'infant', 'toddler', 'chhota baby', 'nanha', 'bachchi', 'baby boy', 'baby girl'] },
  { key: 'dog', name: 'Dog', kind: { animal: 'dog' }, f: false, names: ['Tommy', 'Moti', 'Sheru', 'Bruno'], words: ['dog', 'puppy', 'kutta', 'doggy', 'pet dog'] },
  { key: 'cat', name: 'Cat', kind: { animal: 'cat', female: true }, names: ['Kitty', 'Billo', 'Mano'], words: ['cat', 'kitten', 'billi', 'pet cat'] },
  { key: 'parrot', name: 'Parrot', kind: { animal: 'parrot' }, f: false, names: ['Mithu', 'Raja'], words: ['parrot', 'tota', 'mithu', 'popat'] },
  { key: 'cow', name: 'Cow', kind: { animal: 'cow', female: true }, names: ['Gauri', 'Nandini'], words: ['cow', 'gaay', 'gai', 'buffalo', 'bhains'] },
  { key: 'horse', name: 'Horse', kind: { animal: 'horse' }, f: false, names: ['Badal', 'Toofan', 'Chetak'], words: ['horse', 'ghoda', 'ghodi', 'pony'] },
  { key: 'farmer', name: 'Farmer', kind: { female: false, elder: true, role: 'farmer' }, names: ['Ramu Kaka', 'Kisan'], words: ['farmer', 'kisan', 'kisaan', 'villager', 'gaonwala', 'zamindar'] },
  { key: 'soldier', name: 'Soldier', kind: { female: false, role: 'army' }, names: ['Major Vikram', 'Fauji'], words: ['soldier', 'fauji', 'army man', 'jawan', 'army officer', 'major', 'captain', 'colonel'] },
  { key: 'chef', name: 'Chef', kind: { role: 'chef' }, f: false, names: ['Chef', 'Khansama'], words: ['chef', 'cook', 'khansama', 'baker', 'halwai man'] },
  { key: 'villain', name: 'Villain', kind: { female: false, role: 'villain' }, names: ['Shera', 'Daku'], words: ['villain', 'goonda', 'gunda', 'bad guy', 'daku', 'dacoit', 'thief', 'chor', 'gangster', 'don'] },
  { key: 'king', name: 'King', kind: { female: false, elder: true, role: 'king' }, names: ['Raja', 'Maharaj'], words: ['king', 'raja', 'maharaja', 'maharaj', 'samrat', 'badshah', 'nawab'] },
  { key: 'queen', name: 'Queen', kind: { female: true, elder: true, role: 'queen' }, names: ['Rani', 'Maharani'], words: ['queen', 'rani', 'maharani', 'begum', 'empress'] },
  { key: 'prince', name: 'Prince', kind: { female: false, role: 'prince' }, names: ['Rajkumar', 'Yuvraj'], words: ['prince', 'rajkumar', 'yuvraj', 'shehzada', 'kunwar'] },
  { key: 'princess', name: 'Princess', kind: { female: true, role: 'princess' }, names: ['Rajkumari', 'Pari'], words: ['princess', 'rajkumari', 'shehzadi', 'fairy', 'pari rani'] },
  { key: 'sadhu', name: 'Sadhu', kind: { female: false, elder: true, grand: true, role: 'sadhu' }, names: ['Babaji', 'Swamiji'], words: ['sadhu', 'saint', 'swami', 'swamiji', 'babaji', 'yogi', 'monk', 'rishi', 'fakir', 'guru'] },
  { key: 'singer', name: 'Singer / star', kind: { role: 'singer' }, f: true, names: ['Star', 'Singer'], words: ['singer', 'star', 'actor', 'celebrity', 'rockstar', 'heroine star', 'film star', 'superstar', 'performer', 'dancer'] },
  { key: 'elephant', name: 'Elephant', kind: { animal: 'elephant' }, f: false, names: ['Gajju', 'Appu', 'Moti'], words: ['elephant', 'haathi', 'hathi', 'gajraj'] },
  { key: 'camel', name: 'Camel', kind: { animal: 'camel' }, f: false, names: ['Raju', 'Sultan'], words: ['camel', 'oont', 'unt'] },
  { key: 'monkey', name: 'Monkey', kind: { animal: 'monkey' }, f: false, names: ['Bandar', 'Chiku', 'Hanu'], words: ['monkey', 'bandar', 'langur', 'chimp'] },
  { key: 'peacock', name: 'Peacock', kind: { animal: 'peacock' }, f: false, names: ['Mor', 'Neelu'], words: ['peacock', 'mor', 'peahen', 'morni'] },
  { key: 'goat', name: 'Goat', kind: { animal: 'goat' }, f: false, names: ['Bakri', 'Chhutki'], words: ['goat', 'bakri', 'bakra'] },
  { key: 'sheep', name: 'Sheep', kind: { animal: 'sheep', female: true }, names: ['Bholi', 'Lambu'], words: ['sheep', 'bhed', 'lamb', 'memna'] },
  { key: 'lion', name: 'Lion', kind: { animal: 'lion' }, f: false, names: ['Sheru', 'Raja'], words: ['lion', 'sher', 'lioness', 'sherni'] },
  { key: 'tiger', name: 'Tiger', kind: { animal: 'tiger' }, f: false, names: ['Bagha', 'Shera'], words: ['tiger', 'baagh', 'bagh', 'cheetah', 'leopard'] },
  { key: 'rabbit', name: 'Rabbit', kind: { animal: 'rabbit', female: true }, names: ['Bunny', 'Gullu'], words: ['rabbit', 'bunny', 'khargosh', 'hare'] },
  { key: 'duck', name: 'Duck', kind: { animal: 'duck' }, f: false, names: ['Ducky', 'Chiku'], words: ['duck', 'batakh', 'battakh', 'swan', 'hans'] },
  { key: 'hen', name: 'Hen', kind: { animal: 'hen', female: true }, names: ['Murgi', 'Kukdi'], words: ['hen', 'murgi', 'murga', 'chicken', 'rooster'] },
  { key: 'deer', name: 'Deer', kind: { animal: 'deer', female: true }, names: ['Hiran', 'Chandni'], words: ['deer', 'hiran', 'hirni', 'fawn'] },
  { key: 'donkey', name: 'Donkey', kind: { animal: 'donkey' }, f: false, names: ['Gadhu', 'Ramu'], words: ['donkey', 'gadha', 'gadhi', 'mule'] },
  { key: 'pig', name: 'Pig', kind: { animal: 'pig' }, f: false, names: ['Pinky', 'Golu'], words: ['pig', 'suar', 'piglet'] },
  { key: 'bear', name: 'Bear', kind: { animal: 'bear' }, f: false, names: ['Bhalu', 'Baloo'], words: ['bear', 'bhalu', 'bhaloo'] },
  { key: 'giraffe', name: 'Giraffe', kind: { animal: 'giraffe' }, f: false, names: ['Lambu', 'Jiru'], words: ['giraffe', 'jiraf'] },
  { key: 'zebra', name: 'Zebra', kind: { animal: 'zebra' }, f: false, names: ['Zebu', 'Stripey'], words: ['zebra'] },
  { key: 'crocodile', name: 'Crocodile', kind: { animal: 'crocodile' }, f: false, names: ['Magru', 'Croc'], words: ['crocodile', 'magarmachh', 'alligator'] },
  { key: 'snake', name: 'Snake', kind: { animal: 'snake' }, f: false, names: ['Naagu', 'Kaa'], words: ['snake', 'saanp', 'cobra', 'naag', 'nagin'] },
  { key: 'owl', name: 'Owl', kind: { animal: 'owl' }, f: false, names: ['Ullu', 'Gyani'], words: ['owl', 'ullu'] },
  { key: 'crow', name: 'Crow', kind: { animal: 'crow' }, f: false, names: ['Kalu', 'Kauwa'], words: ['crow', 'kauwa', 'kaua'] },
  { key: 'pigeon', name: 'Pigeon', kind: { animal: 'pigeon' }, f: false, names: ['Kabootar', 'Gutar'], words: ['pigeon', 'kabootar', 'dove', 'sparrow', 'chidiya'] },
  { key: 'squirrel', name: 'Squirrel', kind: { animal: 'squirrel' }, f: false, names: ['Gilu', 'Chiki'], words: ['squirrel', 'gilahri'] },
  { key: 'turtle', name: 'Turtle', kind: { animal: 'turtle' }, f: false, names: ['Kachhu', 'Shelly'], words: ['turtle', 'tortoise', 'kachua'] },
  { key: 'frog', name: 'Frog', kind: { animal: 'frog' }, f: false, names: ['Mendhu', 'Tarru'], words: ['frog', 'mendhak', 'toad'] },
  { key: 'mouse', name: 'Mouse', kind: { animal: 'mouse' }, f: false, names: ['Chuchu', 'Mickey'], words: ['mouse', 'chuha', 'rat', 'chuhiya'] },
  { key: 'bride', name: 'Bride', kind: { female: true, role: 'bride' }, names: ['Dulhan'], words: ['bride', 'dulhan', 'dulhaniya'] },
  { key: 'groom', name: 'Groom', kind: { female: false, role: 'groom' }, names: ['Dulha'], words: ['groom', 'dulha', 'dulhe raja', 'bridegroom'] },
  { key: 'doctor', name: 'Doctor', kind: { role: 'coat', elder: true }, f: false, names: ['Doctor', 'Dr. Mehta'], words: ['doctor', 'dr', 'daktar', 'surgeon', 'lady doctor'] },
  { key: 'nurse', name: 'Nurse', kind: { female: true, role: 'coat' }, names: ['Nurse', 'Sister'], words: ['nurse', 'sister nurse'] },
  { key: 'police', name: 'Police', kind: { role: 'uniform' }, f: false, names: ['Inspector', 'Constable'], words: ['police', 'policeman', 'inspector', 'constable', 'cop', 'havaldar', 'lady police', 'policewoman', 'officer'] },
  { key: 'teacher', name: 'Teacher', kind: { elder: true }, f: true, names: ['Madam', 'Sir', 'Masterji'], words: ['teacher', 'madam', 'sir', 'master', 'masterji', 'professor', 'principal', 'tutor', 'ma am'] },
  { key: 'boss', name: 'Boss', kind: { elder: true, role: 'blazer' }, f: false, names: ['Boss', 'Manager'], words: ['boss', 'manager', 'office boss', 'ceo', 'owner', 'malik'] },
  // more kinds of people: the film's hero and heroine, the beautiful and the handsome, the rich, the poor and the rough
  { key: 'hero', name: 'Hero', kind: { female: false, role: 'hero' }, names: ['Raj', 'Veer', 'Kabir', 'Aryan'], words: ['hero', 'male lead', 'film hero', 'action hero', 'cool guy', 'dashing guy', 'biker'] },
  { key: 'handsome', name: 'Handsome man', kind: { female: false, role: 'handsome' }, names: ['Aditya', 'Neil', 'Rehan'], words: ['handsome man', 'handsome', 'handsome guy', 'hunk', 'charming man', 'smart guy', 'good looking man', 'stud', 'sundar ladka'] },
  { key: 'heroine', name: 'Heroine', kind: { female: true, role: 'heroine' }, names: ['Simran', 'Pooja', 'Anjali', 'Rani'], words: ['heroine', 'female lead', 'actress', 'diva', 'leading lady', 'film heroine'] },
  { key: 'beauty', name: 'Beautiful woman', kind: { female: true, role: 'beauty' }, names: ['Natasha', 'Zara', 'Rhea'], words: ['beautiful woman', 'beautiful girl', 'beautiful lady', 'pretty girl', 'pretty woman', 'gorgeous', 'stunning woman', 'elegant lady', 'sundar ladki', 'khoobsurat', 'khubsurat', 'hasina'] },
  { key: 'model', name: 'Model', kind: { female: true, role: 'model' }, names: ['Kiara', 'Mira'], words: ['model', 'fashion model', 'supermodel', 'stylish woman', 'fashionista'] },
  { key: 'beggar', name: 'Beggar', kind: { female: false, elder: true, role: 'beggar' }, names: ['Bholu', 'Baba'], words: ['beggar', 'bhikari', 'bhikhari', 'bhikhaari', 'homeless man', 'poor man', 'garib', 'gareeb', 'beggar man'] },
  { key: 'beggarwoman', name: 'Beggar woman', kind: { female: true, elder: true, role: 'beggar' }, names: ['Amma', 'Kamla'], words: ['beggar woman', 'bhikharin', 'bhikaran', 'poor woman', 'garib aurat', 'homeless woman'] },
  { key: 'rich', name: 'Rich man', kind: { female: false, elder: true, role: 'rich' }, names: ['Seth Dhanraj', 'Malhotra'], words: ['rich man', 'businessman', 'seth', 'sethji', 'millionaire', 'billionaire', 'tycoon', 'amir', 'ameer', 'rais', 'rich guy'] },
  { key: 'goon', name: 'Goon', kind: { female: false, role: 'goon' }, names: ['Tiger', 'Kaalia'], words: ['goon', 'rowdy', 'tapori', 'local goon', 'bouncer', 'henchman', 'chela'] },
  { key: 'labourer', name: 'Labourer', kind: { female: false, role: 'labourer' }, names: ['Ramesh', 'Shambhu'], words: ['labourer', 'laborer', 'mazdoor', 'worker', 'coolie', 'porter', 'construction worker'] },
  { key: 'gym', name: 'Bodybuilder', kind: { female: false, role: 'gym', bx: 1.18 }, names: ['Sultan', 'Bunty'], words: ['bodybuilder', 'gym guy', 'muscular man', 'pehelwan', 'pahalwan', 'wrestler', 'gym boy', 'macho man'] },
  { key: 'modern', name: 'College girl', kind: { female: true, role: 'modern' }, names: ['Tanya', 'Sana', 'Ritika'], words: ['college girl', 'modern girl', 'stylish girl', 'fashionable girl', 'city girl', 'cool girl'] },
  { key: 'village', name: 'Village girl', kind: { female: true, role: 'village' }, names: ['Gauri', 'Basanti', 'Radha'], words: ['village girl', 'gaon ki ladki', 'gaon ki chhori', 'desi girl', 'chhori', 'gori'] },
  { key: 'nerd', name: 'Nerd', kind: { female: false, role: 'nerd' }, names: ['Pappu', 'Chintu'], words: ['nerd', 'geek', 'topper', 'padhaku', 'bookworm', 'studious boy'] },
  { key: 'fatman', name: 'Chubby man', kind: { female: false, bx: 1.26 }, names: ['Gattu', 'Motu'], words: ['fat man', 'chubby man', 'mota', 'fat guy', 'chubby guy', 'tubby'] },
  { key: 'student', name: 'Student', kind: { role: 'school' }, f: true, names: ['Student'], words: ['student', 'school girl', 'school boy', 'schoolgirl', 'schoolboy', 'classmate'] },
  { key: 'shopkeeper', name: 'Shopkeeper', kind: { female: false, role: 'shopkeeper' }, names: ['Shopkeeper', 'Chaiwala', 'Raju'], words: ['shopkeeper', 'dukandaar', 'chaiwala', 'chai wala', 'vendor', 'seller', 'sabziwala', 'thelewala'] },
  { key: 'driver', name: 'Driver', kind: { female: false, role: 'driver' }, names: ['Driver', 'Raju'], words: ['driver', 'auto driver', 'rickshawala', 'taxi driver', 'cab driver', 'bus driver', 'chauffeur'] },
  { key: 'waiter', name: 'Waiter', kind: { female: false, role: 'waiter' }, names: ['Waiter'], words: ['waiter', 'server', 'steward'] },
  { key: 'pandit', name: 'Pandit', kind: { female: false, elder: true, role: 'pandit' }, names: ['Panditji'], words: ['pandit', 'pujari', 'priest', 'panditji', 'purohit'] },
  { key: 'guard', name: 'Guard', kind: { female: false, role: 'uniform' }, names: ['Guard', 'Chowkidar'], words: ['guard', 'watchman', 'chowkidar', 'security', 'security guard', 'gatekeeper'] },
  { key: 'lawyer', name: 'Lawyer', kind: { role: 'blazer' }, f: false, names: ['Vakil'], words: ['lawyer', 'vakil', 'advocate', 'judge'] },
];
let CASTKIND = {};                      // the kinds the story's cast line asks for, by name key; filled by parseStory
/** What a type written in the cast means for this person: their kind, and any clothes it names ("girl in a red saree"). */
function kindFromType(text, name) {
  const base = nameKind(name), t = ' ' + String(text || '').toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  let best = null, len = 0; for (const T of TYPES) for (const w of T.words) if (w.length > len && t.includes(' ' + w + ' ')) { best = T; len = w.length; }
  const k = Object.assign({}, base, { elder: false, grand: false, kid: false, role: base.role, type: best ? best.key : null });
  if (best) { const b = best.kind; if (b.female != null) k.female = b.female; k.elder = !!b.elder; k.grand = !!b.grand; k.kid = !!b.kid; k.role = b.role || null; if (b.bx) k.bx = b.bx; }
  else { k.elder = base.elder; k.grand = base.grand; k.kid = base.kid; }
  if (/ (lady|woman|female|madam|girl|ladki|aurat) /.test(t)) k.female = true; else if (/ (man|male|sir|gentleman|ladka|aadmi) /.test(t) && !(best && best.kind.female === true)) k.female = false;
  if (/ (old|elderly|budhe|boodhe|buddhi|senior) /.test(t)) k.elder = true; if (/ (very old|aged) /.test(t)) k.grand = true; if (/ (young|jawan) /.test(t)) { k.elder = false; k.grand = false; }
  if (/ (little|small|chhota|chhoti|kid|child) /.test(t) && !/ (little brother|little sister) /.test(t) || / (little brother|little sister) /.test(t)) k.kid = true;
  const o = readOutfit(t); if (o) k.outfit = o;
  // body shapes and twins: "Golu (fat little boy)", "Kabir (tall)", "Riya and Priya (twins)", "Priya (twin of Riya)"
  if (/ (fat|chubby|mota|moti|heavy|plump|healthy|gol matol) /.test(t)) k.bx = 1.24; else if (/ (thin|patla|patli|skinny|slim|dubla|dubli) /.test(t)) k.bx = .86;
  if (/ (tall|lamba|lambi|very tall) /.test(t)) k.by = 1.12; else if (/ (short|nata|nati|tingu) /.test(t)) k.by = .9;
  const tw = t.match(/ twin(?: of| sister of| brother of)? ([a-z]+) /); if (/ twins? /.test(t)) k.twin = tw && tw[1] !== 'sister' && tw[1] !== 'brother' ? tw[1] : true;
  if (best && best.kind.animal) k.animal = best.kind.animal; if (best && best.kind.baby) k.baby = true;
  return k;
}
/** The cast word for someone already in the story: their type if the cast gave one, else what their name says (Maa -> mother, Riya -> girl). */
function typeWordOf(name) { const k = kindOf(name); let T = k.type && TYPES.find(t => t.key === k.type);
  if (!T) T = TYPES.find(t => t.words.includes(nameKind(name).key) || t.names.some(n => n.toLowerCase() === nameKind(name).key));
  if (T) return T.words[0];
  return k.kid ? (k.female ? 'little girl' : 'little boy') : k.grand ? (k.female ? 'grandmother' : 'grandfather') : k.elder ? (k.female ? 'aunty' : 'uncle') : k.female ? 'girl' : 'boy'; }
/** A person's kind: the cast line's word for them first, else what their name suggests. */
function kindOf(name) { const n = nameKind(name); return CASTKIND[n.key] || n; }
// a cast line: "Cast: Riya (girl), Aman (boy)", also "Characters:", "Main characters:", "Kirdaar:"; the people may also follow on their own lines
const CAST_HEAD = /^(?:the\s+)?(?:main\s+)?(?:cast|characters?|kirdaar|kirdar|kirdaaron|people|starring|log)\s*(?:[:：\-–]\s*(.*))?$/i;
const CAST_ITEM = /^([A-Za-z][A-Za-z.]{0,15}(?:\s[A-Z][a-z]{1,12})?)\s*(?:\(([^)]*)\)|[-–:=]\s*(.+)|\s+(?:is\s+)?(?:an?\s+|the\s+|as\s+)(.+))?$/;
function splitCast(s) { const out = []; let depth = 0, cur = '';
  for (const ch of s) { if (ch === '(') depth++; if (ch === ')') depth = Math.max(0, depth - 1); if (depth === 0 && (ch === ',' || ch === ';')) { out.push(cur); cur = ''; } else cur += ch; }
  out.push(cur); return out.flatMap(x => depth === 0 && !/\(/.test(x) ? x.split(/\s+and\s+/i) : [x]).map(x => x.trim()).filter(Boolean); }
// faces and everyday clothes. "wear" lists the pieces drawn over the plain body (see WEAR in film.js)
const LOOKS = {
  m: [
    { neat: true, glasses: true, trim: '#b9cbe6', hair: '#17130f', skin: '#d9a273', skin2: '#c98f62', top: '#cfe0f5', top2: '#bcd1ec', jeans: '#3a4766', shoe: '#3a3a3a', wear: ['shirt'] },
    { neat: false, trim: '#f2c14e', hair: '#17130f', skin: '#e0aa7c', skin2: '#cf9868', top: '#e2574c', top2: '#cf4a40', jeans: '#2f3b58', shoe: '#e9e5dc', wear: [] },
    { neat: true, trim: '#5a6a8a', hair: '#2a1a12', skin: '#c68a5e', skin2: '#b27a50', top: '#3f8f7a', top2: '#35806c', jeans: '#2b3350', shoe: '#f4efe6', wear: ['beard'] },
    { hood: true, hair: '#17130f', skin: '#e0aa7c', skin2: '#cf9868', top: '#232633', top2: '#1b1d28', jeans: '#34528c', shoe: '#e9e5dc', wear: [] },
    { neat: true, trim: '#e9e9e9', hair: '#17130f', skin: '#d9a273', skin2: '#c98f62', top: '#f6f3ec', top2: '#e9e5dc', jeans: '#f6f3ec', shoe: '#7a5137', wear: ['kurta', 'moustache'] },
    { neat: false, glasses: true, trim: '#f4efe6', hair: '#2a1a12', skin: '#b27a50', skin2: '#9c6843', top: '#f2c14e', top2: '#e0b03a', jeans: '#3a3a3a', shoe: '#f4efe6', wear: [] },
  ],
  f: [
    { long: true, trim: '#f2c14e', hair: '#2a1a12', skin: '#c68a5e', skin2: '#b27a50', top: '#f2d16b', top2: '#e6c25a', jeans: '#2f6fd6', shoe: '#f2c14e', wear: ['kurta'] },
    { long: true, trim: '#f7b2c4', hair: '#3b2418', skin: '#d9a273', skin2: '#c98f62', top: '#f6c7d4', top2: '#eab4c3', jeans: '#7a5a9a', shoe: '#f4efe6', wear: [] },
    { long: true, trim: '#f2c14e', hair: '#2a1a12', skin: '#c68a5e', skin2: '#b27a50', top: '#2f6fd6', top2: '#2a62bf', jeans: '#2f6fd6', shoe: '#f2c14e', wear: ['saree'] },
    { long: true, trim: '#e3cfa6', hair: '#17130f', skin: '#e0aa7c', skin2: '#cf9868', top: '#f3e7cd', top2: '#ead9b8', jeans: '#3f61a0', shoe: '#f4efe6', wear: [] },
    { neat: true, trim: '#f4efe6', hair: '#17130f', skin: '#d9a273', skin2: '#c98f62', top: '#3f8f7a', top2: '#35806c', jeans: '#2b3350', shoe: '#f4efe6', wear: ['pony', 'suit'] },
    { neat: true, glasses: true, trim: '#ffd98a', hair: '#3b2418', skin: '#b27a50', skin2: '#9c6843', top: '#e2574c', top2: '#cf4a40', jeans: '#e2574c', shoe: '#f2c14e', wear: ['bun', 'skirt'] },
  ],
  em: [{ neat: true, glasses: true, trim: '#8d6e63', hair: '#7a7a7a', skin: '#d9a273', skin2: '#c98f62', top: '#c8b78a', top2: '#b8a77a', jeans: '#4a5273', shoe: '#3a3a3a', wear: ['shirt', 'moustache'] },
       { neat: true, trim: '#b8a77a', hair: '#4a4a4a', skin: '#c68a5e', skin2: '#b27a50', top: '#a1887f', top2: '#937a71', jeans: '#3e4a61', shoe: '#3a3a3a', wear: ['kurta', 'moustache'] },
       { neat: true, trim: '#e9e9e9', hair: '#8a8a8a', skin: '#e0aa7c', skin2: '#cf9868', top: '#f6f3ec', top2: '#e9e5dc', jeans: '#f6f3ec', shoe: '#7a5137', wear: ['bald', 'kurta', 'beard'] }],
  ef: [{ long: true, trim: '#f2c14e', hair: '#3b2418', skin: '#c68a5e', skin2: '#b27a50', top: '#8e44ad', top2: '#7d3c98', jeans: '#8e44ad', shoe: '#f4efe6', wear: ['suit'] },
       { long: true, trim: '#f4efe6', hair: '#3b2418', skin: '#d9a273', skin2: '#c98f62', top: '#c2185b', top2: '#ad1457', jeans: '#c2185b', shoe: '#f4efe6', wear: ['saree'] },
       { neat: true, glasses: true, trim: '#f2c14e', hair: '#bdbdbd', skin: '#d9a273', skin2: '#c98f62', top: '#f3e7cd', top2: '#ead9b8', jeans: '#f3e7cd', shoe: '#f4efe6', wear: ['bun', 'saree'] }],
  km: [{ neat: true, trim: '#3d6fb6', hair: '#17130f', skin: '#d9a273', skin2: '#c98f62', top: '#f28c38', top2: '#e07b2a', jeans: '#3d6fb6', shoe: '#e9e5dc', small: true, wear: [] },
       { neat: false, trim: '#f4efe6', hair: '#17130f', skin: '#c68a5e', skin2: '#b27a50', top: '#7fb77e', top2: '#6ea56d', jeans: '#3a4766', shoe: '#f4efe6', small: true, wear: [] }],
  kf: [{ neat: true, trim: '#f4efe6', hair: '#2a1a12', skin: '#d9a273', skin2: '#c98f62', top: '#f48fb1', top2: '#e57fa1', jeans: '#f48fb1', shoe: '#f4efe6', small: true, wear: ['pigtails', 'skirt'] },
       { long: true, trim: '#ffd98a', hair: '#17130f', skin: '#c68a5e', skin2: '#b27a50', top: '#9cc3e6', top2: '#8ab4da', jeans: '#9cc3e6', shoe: '#f4efe6', small: true, wear: ['skirt'] }],
};
const tone = (hex, f) => { const n = parseInt(hex.slice(1), 16), c = v => Math.max(0, Math.min(255, Math.round(v * f))); return '#' + ((1 << 24) + (c(n >> 16) << 16) + (c((n >> 8) & 255) << 8) + c(n & 255)).toString(16).slice(1); };
// ---- clothes a line like "Riya wears a red saree" can ask for
const COLOURS = { dark: '#2b2f45', light: '#cfe0f5', red: '#d93a3a', 'light blue': '#9cc3e6', 'dark blue': '#27375f', 'light pink': '#f7c6d9', 'dark green': '#2f5f3e', violet: '#7d4bb5', lavender: '#c9b6f0', beige: '#e8d8b8', silver: '#c8ccd6', peach: '#f7b89a', magenta: '#c2185b', teal: '#2a8c8c', mehroon: '#8e2443', narangi: '#f28c38', jamuni: '#6a3d9a', aasmani: '#9cc3e6', laal: '#d93a3a', maroon: '#8e2443', pink: '#f48fb1', gulabi: '#f48fb1', orange: '#f28c38', yellow: '#f2d16b', peela: '#f2d16b', peeli: '#f2d16b', golden: '#e0b03a', gold: '#e0b03a', green: '#3f8f5a', hara: '#3f8f5a', hari: '#3f8f5a',
  blue: '#2f6fd6', neela: '#2f6fd6', neeli: '#2f6fd6', sky: '#9cc3e6', navy: '#27375f', purple: '#8e44ad', white: '#f6f3ec', safed: '#f6f3ec', cream: '#f3e7cd', black: '#23262f', kaala: '#23262f', kaali: '#23262f', grey: '#8a8f9c', gray: '#8a8f9c', brown: '#7a5137', khaki: '#b9a26a' };
const GARMENTS = { saree: ['saree', 'sari', 'saadi', 'saari', 'sadi', 'silk saree', 'banarasi'], suit: ['suit', 'salwar', 'salwar suit', 'kurti', 'churidar', 'salwar kameez', 'anarkali', 'punjabi suit', 'dupatta suit', 'kameez'], kurta: ['kurta', 'kurta pajama'], shirt: ['shirt'], tshirt: ['tshirt', 't-shirt', 't shirt', 'tee', 'top', 'polo', 'casuals', 'casual clothes', 'jeans'], hoodie: ['hoodie', 'sweatshirt', 'hooded'],
  sherwani: ['sherwani'], lehenga: ['lehenga', 'lehnga', 'ghagra'], coat: ['coat', 'white coat', 'apron'], uniform: ['uniform', 'vardi'], blazer: ['blazer', 'formal', 'formals', 'office clothes', 'business suit', 'coat pant', 'coat-pant', 'three piece'], dress: ['dress', 'frock', 'skirt', 'gown', 'western dress', 'party dress', 'one piece'], jacket: ['jacket', 'sweater', 'cardigan', 'woollen', 'woolen', 'jumper', 'swetar', 'winter clothes'], army: ['army uniform', 'army dress', 'fauji', 'military uniform', 'army', 'soldier uniform', 'commando'], chef: ['chef', 'chef coat', 'chef uniform', 'cook dress', 'khansama'], gradgown: ['graduation gown', 'convocation gown', 'graduation robe', 'convocation dress', 'degree gown'],
  pandit: ['dhoti'], waiter: ['waiter uniform'], bride: ['bridal', 'wedding dress', 'bridal dress'], groom: ['groom dress', 'wedding sherwani'],
  school: ['school uniform', 'school dress'], night: ['nightdress', 'nightsuit', 'night suit', 'pajamas', 'pyjamas', 'nighty'], burqa: ['burqa', 'burkha', 'abaya', 'hijab'],
  raincoat: ['raincoat', 'rain coat'], swim: ['swimsuit', 'swimming costume', 'swimwear', 'swim suit', 'swimming suit', 'swim shorts', 'swimming trunks', 'trunks', 'costume for swimming'], jersey: ['jersey', 'sports jersey', 'cricket jersey', 'football jersey', 'sports dress'] };
const FACE = ['moustache', 'beard', 'bun', 'pony', 'bald', 'pigtails'];
function dress(look, garment, colour) {
  const o = Object.assign({}, look), face = (look.wear || []).filter(w => FACE.includes(w)), put = (...w) => { o.wear = face.concat(w); };
  if (colour) { o.top = colour; o.top2 = tone(colour, .9); }
  const skirtToo = () => { o.jeans = o.top; };
  switch (garment) {
    case 'saree': put('saree'); skirtToo(); o.trim = '#f2c14e'; break;
    case 'suit': put('suit'); o.trim = '#f2c14e'; break;
    case 'kurta': put('kurta'); o.trim = tone(o.top, .85); break;
    case 'shirt': put('shirt'); o.hood = false; break;
    case 'tshirt': put(); o.hood = false; break;
    case 'hoodie': put(); o.hood = true; break;
    case 'jacket': put('jacket'); break;
    case 'sherwani': if (!colour) { o.top = '#f3e7cd'; o.top2 = '#e6d8b8'; } put('kurta', 'sherwani'); o.jeans = '#f6f3ec'; o.trim = '#e0b03a'; break;
    case 'lehenga': if (!colour) { o.top = '#d93a3a'; o.top2 = tone('#d93a3a', .9); } put('skirt', 'veil'); skirtToo(); o.trim = '#e0b03a'; break;
    case 'coat': put('shirt', 'coat'); break;
    case 'uniform': o.top = colour || '#b9a26a'; o.top2 = tone(o.top, .9); o.jeans = tone(o.top, .92); o.shoe = '#3a2a22'; put('shirt', 'belt'); o.hood = false; break;
    case 'blazer': put('shirt', 'blazer'); o.jeans = '#2b3350'; break;
    case 'dress': put('skirt'); skirtToo(); break;
    case 'pandit': o.top = colour || '#f28c38'; o.top2 = tone(o.top, .9); o.jeans = '#f6f3ec'; put('kurta', 'tilak'); break;
    case 'waiter': o.top = '#f6f3ec'; o.top2 = '#e9e5dc'; o.jeans = '#23262f'; o.shoe = '#23262f'; put('shirt', 'vest'); break;
    case 'bride': o.top = colour || '#d93a3a'; o.top2 = tone(o.top, .9); put('skirt', 'veil', 'bindi'); skirtToo(); o.trim = '#e0b03a'; break;
    case 'school': o.top = '#f6f3ec'; o.top2 = '#e9e5dc'; o.jeans = colour || '#27375f'; o.shoe = '#23262f'; o.hood = false; put('shirt', 'schooltie'); break;
    case 'night': o.top = colour || '#b7d3f0'; o.top2 = tone(o.top, .92); o.jeans = o.top; o.hood = false; put('nightdots'); break;
    case 'burqa': o.top = colour || '#23262f'; o.top2 = tone(o.top, 1.15); o.jeans = o.top; o.hood = false; put('skirt', 'burqa'); o.trim = tone(o.top, 1.3); break;
    case 'army': o.top = colour || '#4b5a32'; o.top2 = tone(o.top, .9); o.jeans = tone(o.top, .95); o.shoe = '#23262f'; o.hood = false; put('shirt', 'belt', 'camo'); break;
    case 'chef': o.top = colour || '#f6f3ec'; o.top2 = tone(o.top, .94); o.jeans = '#23262f'; o.hood = false; put('chefcoat', 'chefhat'); break;
    case 'gradgown': o.top = colour || '#23262f'; o.top2 = tone(o.top, .9); o.hood = false; put('gradgown', 'gradcap'); break;
    case 'swim': o.top = colour || '#2f6fd6'; o.top2 = o.skin; o.jeans = o.skin; o.shoe = o.skin; o.hood = false; o.trim = tone(o.top, .8); put('trunks'); break;
    case 'raincoat': o.top = colour || '#f2c14e'; o.top2 = tone(o.top, .92); o.hood = false; put('raincoat'); break;
    case 'jersey': o.top = colour || '#2f6fd6'; o.top2 = tone(o.top, .9); o.hood = false; put('jersey'); break;
    case 'driver': o.top = colour || '#b9a26a'; o.top2 = tone(o.top, .9); o.jeans = '#3a3a3a'; o.hood = false; put('shirt'); break;
    case 'shopkeeper': o.top = colour || '#f4efe6'; o.top2 = tone(o.top, .92); o.jeans = '#f4efe6'; o.hood = false; put('kurta', 'vest'); break;
    case 'farmer': o.top = colour || '#f6f3ec'; o.top2 = tone(o.top, .92); o.jeans = '#f6f3ec'; o.shoe = '#7a5137'; o.hood = false; put('kurta', 'safa', 'moustache'); o.trim = '#d93a3a'; break;
    case 'villain': o.top = colour || '#23262f'; o.top2 = tone(o.top, .9); o.jeans = '#1b1d28'; o.shoe = '#111'; o.hood = false; put('jacket', 'moustache', 'scar'); break;
    case 'king': o.top = colour || '#b8862a'; o.top2 = tone(o.top, .9); o.jeans = '#f6f3ec'; o.trim = '#f2c14e'; o.hood = false; put('kurta', 'sherwani', 'crownw', 'moustache'); break;
    case 'queen': o.top = colour || '#b82a3a'; o.top2 = tone(o.top, .9); o.jeans = o.top; o.trim = '#f2c14e'; o.hood = false; put('lehengaw', 'crownw'); break;
    case 'prince': o.top = colour || '#2f6fd6'; o.top2 = tone(o.top, .9); o.jeans = '#f6f3ec'; o.trim = '#f2c14e'; o.hood = false; put('kurta', 'sherwani', 'safa'); break;
    case 'princess': o.top = colour || '#f48fb1'; o.top2 = tone(o.top, .9); o.jeans = o.top; o.trim = '#f2c14e'; o.hood = false; put('lehengaw', 'tiaraw'); break;
    case 'sadhu': o.top = colour || '#e8762a'; o.top2 = tone(o.top, .92); o.jeans = o.top; o.shoe = o.skin; o.hood = false; put('kurta', 'beard', 'tilak'); break;
    case 'singer': o.top = colour || '#b45cff'; o.top2 = tone(o.top, .9); o.hood = false; put('jacket', 'sparkles'); break;
    case 'hero': o.top = colour || '#f6f3ec'; o.top2 = tone(o.top, .92); o.jeans = '#2b3a66'; o.shoe = '#3a2a22'; o.hood = false; o.neat = true; put('leather', 'quiff', 'stubble'); break;
    case 'handsome': o.top = colour || '#2f6fd6'; o.top2 = tone(o.top, .9); o.jeans = '#2b3350'; o.shoe = '#3a2a22'; o.hood = false; o.neat = true; put('shirt', 'quiff', 'stubble'); break;
    case 'heroine': o.top = colour || '#e0336e'; o.top2 = tone(o.top, .9); o.long = true; o.neat = false; o.trim = '#f2c14e'; put('saree', 'lashes', 'lipstick', 'jhumka', 'bindi', 'waves'); skirtToo(); break;
    case 'beauty': o.top = colour || '#8e44ad'; o.top2 = tone(o.top, .9); o.long = true; o.neat = false; o.trim = '#f2c14e'; put('skirt', 'lashes', 'lipstick', 'jhumka', 'waves'); skirtToo(); break;
    case 'model': o.top = colour || '#1d1d24'; o.top2 = tone(o.top, 1.2); o.long = true; o.neat = false; o.shoe = '#111'; put('skirt', 'lashes', 'lipstick', 'shades', 'waves'); skirtToo(); break;
    case 'beggar': o.top = colour || '#8d7b5f'; o.top2 = tone(o.top, .9); o.jeans = '#6e604b'; o.shoe = o.skin; o.hood = false; o.glasses = false; o.trim = tone(o.top, .8);
      if (o.long) { put('saree', 'tattered', 'dirt'); skirtToo(); } else { o.neat = false; put('tattered', 'messy', 'beard', 'dirt'); } break;
    case 'rich': o.top = colour || '#f6f3ec'; o.top2 = tone(o.top, .92); o.jeans = '#1d2233'; o.shoe = '#111'; o.hood = false; o.neat = true; put('shirt', 'blazer', 'chain', 'shades'); break;
    case 'goon': o.top = colour || '#23262f'; o.top2 = tone(o.top, .9); o.jeans = '#3a3a3a'; o.shoe = '#111'; o.hood = false; o.glasses = false; put('sleeveless', 'chain', 'scar', 'stubble', 'messy'); break;
    case 'labourer': o.top = colour || '#f6f3ec'; o.top2 = tone(o.top, .92); o.jeans = '#5a4a3a'; o.shoe = '#5a3d2b'; o.hood = false; o.glasses = false; put('sleeveless', 'gamchha', 'moustache'); break;
    case 'gym': o.top = colour || '#2b2b33'; o.top2 = tone(o.top, 1.15); o.jeans = '#3a3a44'; o.hood = false; o.glasses = false; o.neat = true; put('sleeveless', 'quiff'); break;
    case 'modern': o.top = colour || '#ff6f61'; o.top2 = tone(o.top, .9); o.jeans = '#2f4f8f'; o.hood = false; o.long = false; o.neat = true; put('pony'); break;
    case 'village': o.top = colour || '#f2994a'; o.top2 = tone(o.top, .9); o.jeans = '#c0392b'; o.hood = false; o.long = false; o.neat = true; o.trim = '#f2c14e'; put('skirt', 'pigtails', 'bindi'); break;
    case 'nerd': o.top = colour || '#cfe0f5'; o.top2 = tone(o.top, .92); o.glasses = true; o.neat = true; o.hood = false; put('shirt'); break;
    case 'groom': o.top = colour || '#f3e7cd'; o.top2 = tone(o.top, .92); o.jeans = '#f6f3ec'; put('kurta', 'sherwani', 'safa'); o.trim = '#e0b03a'; break;
    default: if (!colour) return look;
  }
  // the glamorous and the rough do not wear reading glasses (the nerd does)
  if (['hero', 'handsome', 'heroine', 'beauty', 'model', 'goon', 'labourer', 'gym', 'rich', 'beggar', 'village', 'modern'].includes(garment)) o.glasses = false;
  return o;
}
function lookFor(kind, i) { const g = kind.kid ? (kind.female ? 'kf' : 'km') : kind.elder ? (kind.female ? 'ef' : 'em') : kind.female ? 'f' : 'm', L = LOOKS[g];
  let o = Object.assign({ tote: false }, L[kind.grand ? L.length - 1 : i % L.length]); o.wear = (o.wear || []).slice();
  if (kind.role) o = dress(o, kind.role, null); return o; }
function readOutfit(w) { const s = ' ' + w.toLowerCase().replace(/[^a-z -]/g, '').replace(/\s+/g, ' ').trim() + ' '; let colour = null, garment = null, best = 0;
  let cl = 0; for (const c in COLOURS) if (c.length >= cl && s.includes(' ' + c + ' ')) { colour = COLOURS[c]; cl = c.length; }
  for (const k in GARMENTS) for (const x of GARMENTS[k]) if (x.length > best && s.includes(' ' + x + ' ')) { garment = k; best = x.length; }
  return colour || garment ? { garment, colour } : null; }
// things a person can hold or wear: looked up in the library by any of their words
// the thing can be anywhere in the words, so "Riya has a in her right hand chai" still finds the chai; the longest name wins
function readProp(w) { w = ' ' + w.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim() + ' '; if (/^ (nothing|none|nothing in (?:his|her) hands?) $/.test(w)) return 'nothing'; let hit = null, best = 0;
  const w1 = ' ' + w.trim().split(' ').map(singular).join(' ') + ' ';
  for (const k in THINGS) for (const x of THINGS[k].words) if (x.length > best && (w.includes(' ' + x + ' ') || w1.includes(' ' + x + ' '))) { hit = k; best = x.length; }
  if (!hit) { const all = []; for (const k in THINGS) for (const x of THINGS[k].words) all.push([x, k]);
    for (const x of w.trim().split(' ')) if (!/^(a|an|the|her|his|some|in|of|with|and|hand|right|left)$/.test(x)) { const h = nearest(x, all); if (h) { hit = h; break; } } }
  return hit; }
// words in the telling that mean someone has just arrived, or that point at the other person
const ARRIVE = /(?<!भूल )(आई|आया|आए|आ गई|आ गया|मिली|मिला|पहुँच|पहुंच|दिखी|दिखा)/, POINTS = /(^|[\s,])(वो|वह|उसने|उसकी|उसका|उसके|उसे|उससे)([\s,।.!?]|$)/;
// things the telling itself mentions: "नीली छतरी" puts an umbrella in her hand. A sentence that says the thing is missing
// ("छतरी घर पर भूल आया", "छतरी नहीं ख़रीदी") gives nobody anything.
const MISSING = /(भूल|नहीं|बिना|घर पर|छोड़|खो ग|टूट|ख़रीद|खरीद|चाहिए|माँग|मांग|होती|होता)/, HOLDING = /(हाथ में|हाथों में|लेकर|पकड़|थामे|लिए हुए)/;
// the page's own name, "Dil Ki Diary", is said at the end of many stories: it is not a diary in anyone's hand
function thingIn(dev) { for (const part of dev.replace(/दिल\s*की\s*डायरी/g, ' ').split(/[।.!?]/)) { if (MISSING.test(part)) continue; for (const k in THINGS) if (THINGS[k].seenRe && !THINGS[k].wear && !THINGS[k].ground && THINGS[k].seenRe.test(part)) return k; } return null; }

// ---------------- stage directions: plain lines like "Riya sits", "Aman is angry", "Riya walks out" ----------------
const FEELINGS = { heartbroken: ['heartbroken', 'heart broken', 'broken hearted', 'broken-hearted', 'brokenhearted', 'dil toota', 'shattered', 'devastated', 'crushed'], relieved: ['relieved', 'sukoon', 'raahat', 'at peace', 'calm and happy', 'free', 'light hearted'], determined: ['determined', 'serious', 'focused', 'ziddi', 'ready', 'firm', 'brave', 'bahadur'], happy: ['grateful', 'thankful', 'shukraguzar', 'hopeful', 'umeed se', 'happy', 'khush', 'glad', 'smiling', 'joyful', 'cheerful', 'delighted', 'pleased', 'overjoyed', 'very happy', 'so happy', 'elated', 'content', 'khush khush'], sad: ['lonely', 'akela', 'akeli', 'tanha', 'alone', 'sad', 'udaas', 'upset', 'dukhi', 'unhappy', 'depressed', 'low', 'gloomy', 'down', 'very sad', 'so sad', 'miserable', 'sorrowful', 'dukhi', 'emotional'], angry: ['angry', 'gussa', 'naraz', 'naraaz', 'furious', 'mad', 'annoyed', 'irritated', 'upset with', 'very angry', 'so angry', 'enraged', 'frustrated', 'gussa', 'gusse mein', 'krodhit', 'furious'], shy: ['shy', 'sharma', 'blushing', 'embarrassed', 'shy', 'embarrassed', 'blushing', 'sharmayi', 'sharmaya', 'sharmili', 'bashful', 'coy', 'awkward'],
  surprised: ['surprised', 'shocked', 'hairan', 'stunned', 'shocked', 'amazed', 'astonished', 'stunned', 'speechless', 'taken aback', 'hairaan', 'chaunk'], scared: ['scared', 'afraid', 'dara', 'dari', 'frightened', 'afraid', 'frightened', 'terrified', 'fearful', 'dara hua', 'dari hui', 'horrified', 'panicked'], crying: ['crying', 'ro raha', 'ro rahi', 'in tears', 'in tears', 'tearful', 'weeping', 'sobbing'], laughing: ['laughing', 'hans raha', 'hans rahi', 'giggling', 'chuckling', 'cracking up'],
  sleepy: ['sleepy', 'tired', 'thaka', 'thaki', 'drowsy', 'exhausted', 'yawning', 'neend mein'], bored: ['bored', 'bore', 'uninterested', 'dull'], proud: ['proud', 'confident', 'garv'], nervous: ['tension', 'tensed', 'stressed', 'worried sick', 'nervous', 'worried', 'pareshan', 'tense', 'anxious', 'tense', 'restless', 'uneasy', 'ghabraya', 'ghabrayi', 'dara sa'], love: ['in love', 'lovestruck', 'romantic', 'lovesick', 'smitten', 'pyaar mein'],
  jealous: ['jealous', 'jalta', 'jalti'], disgusted: ['disgusted', 'grossed out'], confused: ['confused', 'puzzled', 'lost'], hurt: ['hurt', 'heartbroken', 'broken'], excited: ['excited', 'thrilled'],
  guilty: ['guilty', 'ashamed', 'sorry'], sick: ['sick', 'ill', 'unwell', 'beemar', 'bimar'], normal: ['normal', 'calm', 'fine', 'okay', 'ok'] };
// how long each piece of acting takes on screen
const TAKES = { game: 2.8, in: 1.35, out: 1.35, sit: .8, stand: .8, kneel: .9, sleep: 1.2, dance: 2.2, wave: 1.4, jump: 1.1, nod: 1.1, shake: 1.2, clap: 1.5, laugh: 1.5, think: 1.7, point: 1.3, namaste: 1.5, hug: 2.2, give: 1.1, cry: 1.6, run: .85, eat: 2.4, drink: 2, cook: 2.4, type: 2.2, photo: 1.8, play: 2.4, throw: 1.1, pickup: 1.4, knock: 1.4, bell: 1.8, drive: 2.6, swim: 2.4, push: 1.1, kiss: 1.8, carry: 2.4, hips: 1.6, salute: 1.4, kite: 2.4, exercise: 2.4, spin: 1.8, toast: 1.6, blow: 1.6, lean: 2.2, pat: 1.6, highfive: 1.2, wipe: 1.8, shrug: 1.2, facepalm: 1.5, ears: 1.6, crossarms: 1.6, watch: 1.5, blowkiss: 1.4, cheer: 1.6, sweep: 2.4, write: 2.2, read: 2.2, sing: 2.4, pray: 2, slap: 1.2, fall: 1, feet: 2, handshake: 1.8, feed: 1.8 };
// "sits on the sofa": the seat named is the seat drawn under them
const SEATS = { bench: 'bench', sofa: 'sofa', couch: 'sofa', settee: 'sofa', chair: 'chair', kursi: 'chair', seat: 'chair', stool: 'stool', armchair: 'armchair', bed: 'bed', palang: 'bed', mattress: 'bed',
  steps: 'steps', stairs: 'steps', staircase: 'steps', seedhi: 'steps', seedhiyan: 'steps', wall: 'wall', parapet: 'wall', ledge: 'wall', chabutra: 'wall', railing: 'wall', charpai: 'charpai', khatiya: 'charpai', khaat: 'charpai', cot: 'charpai', rock: 'rock', stone: 'rock', pathar: 'rock', boulder: 'rock' };
function readDirection(s) { return withSeat(readDirection0(s), s); }
function withSeat(d, s) {
  if (!d || d.type !== 'pose' || d.pose !== 'sit' || d.seat) return d;
  const m = String(s).toLowerCase().match(/\b(?:on|in|par|pe)\s+(?:the\s+|a\s+|an\s+|his\s+|her\s+|their\s+)?([a-z]+)/) || String(s).toLowerCase().match(/\b([a-z]+)\s+(?:par|pe)\b/);
  if (m && /^(sand|grass|ground|floor|mat|carpet|beach|earth|zameen|dharti|rug|lawn)$/.test(m[1])) { d.pose = 'kneel'; return d; }   // on the ground itself: no seat at all
  if (m && SEATS[m[1]]) d.seat = SEATS[m[1]]; return d;
}
function readDirection0(s) {
  const m = s.match(/^([A-Za-z][A-Za-z.]{0,15})\s+([a-z][A-Za-z' -]*?)\.?$/); if (!m) return null;
  const who = m[1]; let r = m[2].toLowerCase().replace(/\s+/g, ' ').trim().replace(/\b(their|my|your|our|his)\b/g, 'her'), x;
  // "in her left hand", "with his right hand", "baayen haath mein": which hand
  let hand = null; const hm = r.match(/\s*\b(?:in|with|using|on|from)?\s*(?:her|his|the|a)?\s*\b(left|right|baayen|bayen|baayein|daayen|dayen|daayein|seedhe|ulte)\s+(?:hand|haath|hath|side)s?\b(?:\s+(?:mein|me|se))?/);
  if (hm) { hand = /^(left|baay|bay|ulte)/.test(hm[1]) ? 'left' : 'right'; r = (r.slice(0, hm.index) + ' ' + r.slice(hm.index + hm[0].length)).replace(/\s+/g, ' ').replace(/\s+(?:an?|the|some)$/, '').trim(); }
  const D = (type, extra) => Object.assign({ who, type }, hand ? { hand } : {}, extra || {});
  // ironing anything: "irons his shirt", "irons the clothes"
  if (/^(?:irons|presses)\b/.test(r)) return D('act', { act: 'cook', also: { type: 'hold', prop: 'iron' } });
  // taking a photo: a camera in hand (the phone for a selfie), never a framed picture
  if (/^(?:takes|clicks|snaps|takes a quick)\s+(?:a |the |some )?(?:photo|picture|pic|selfie|photos|pictures|pics|snap)(?: of \w+| with \w+)?$/.test(r)) return D('act', { act: 'photo', also: { type: 'hold', prop: /selfie/.test(r) ? 'phone' : 'camera' } });
  // a mobile game first: "plays a game on his phone" is gaming, not just holding a phone
  if (/^(?:plays|is playing|plays a|plays the)\s*(?:a |an |the |his |her )?(?:mobile |online |video |phone )?(?:game|games|pubg|bgmi|free ?fire|ludo|candy crush|battle ?royale|video ?game)s?(?: on (?:his|her|the) (?:phone|mobile))?(?: all night| at night| again)?$/.test(r) || /^(?:is gaming|games on (?:his|her) phone|plays on (?:his|her) (?:phone|mobile)|is on a game|grinds the game)$/.test(r)) return D('act', { act: 'game', also: { type: 'hold', prop: 'phone' } });
  if ((x = r.match(/^(?:holds hands with|holds\s+(\w+?)'s hand|takes\s+(\w+?)'s hand)\s*(\w+)?$/))) return D('pair', { to: x[1] || x[2] || x[3] });
  if ((x = r.match(/^(?:takes off|removes)\s+(?:the\s+|her\s+|his\s+)?(.+)$/))) { const p = readProp(x[1]); if (p) return D('drop', { prop: p }); if (readOutfit(x[1])) return D('bare'); return null; }
  // riding or driving something: they sit on it (or in it) and it goes where they go
  if ((x = r.match(/^(?:rides|is riding|rides on|drives|is driving|goes on|goes by|goes in|sits on|sits in|gets on|gets in|gets into|climbs on|climbs into|is on|is in|travels by|comes on|comes in|arrives on|arrives in|starts|parks|takes)\s+(?:an?\s+|the\s+|her\s+|his\s+|their\s+)?(.+?)(?:\s+(?:in|away|off|home|out))?$/))) { const p = readProp(x[1]); if (p && RIDE[p]) return D('hold', { prop: p, ride: true }); }
  if ((x = r.match(/^(?:gets off|gets out of|gets down from|gets off the|steps out of|climbs off|gets down)\s+(?:an?\s+|the\s+|her\s+|his\s+)?(.+)$/))) { const p = readProp(x[1]); if (p && RIDE[p]) return D('drop', { prop: p }); }
  if ((x = r.match(/^(?:has|holds|is holding|carries|is carrying|picks up|takes|catches|grabs|brings|rides|is riding|buys|gets|finds)\s+(?:an?\s+|the\s+|her\s+|his\s+|some\s+)?(.+)$/))) { const p = readProp(x[1]); if (p) return D('hold', { prop: p }); }
  // playing something: the thing is in the hand too, so the story shows what it says
  if ((x = r.match(/^plays\s+(?:the\s+|a\s+|her\s+|his\s+|some\s+)?(\w[\w ]*)$/))) { const SPORT = { cricket: 'bat', football: 'ball', volleyball: 'ball', basketball: 'ball', catch: 'ball', badminton: 'racket', tennis: 'racket', holi: 'colours' };
    const p = readProp(x[1]) || (SPORT[x[1]] && readProp(SPORT[x[1]])); if (p) { const t = THINGS[p]; return /^(guitar|flute|drum|dhol|violin|sitar|tabla|harmonium|veena|keyboard)/.test(p) ? D('act', { act: 'play', also: { type: 'hold', prop: p } }) : D('hold', { prop: p }); } }
  if ((x = r.match(/^rides$/))) { const p = readProp('scooter'); if (p) return D('hold', { prop: p }); }
  if ((x = r.match(/^(?:texts|messages|sends a message to|sends a text to|chats with|is texting|is chatting with)\s*(\w+)?$/))) return D('phone', { on: true, to: x[1] || null });
  if ((x = r.match(/^(?:kisses|kisses (\w+) on the (?:cheek|forehead|hand|head)|gives (\w+) a kiss|kisses (\w+)'s (?:cheek|forehead|hand))\s*(\w+)?$/))) return D('act', { act: 'kiss', to: x[1] || x[2] || x[3] || x[4] });
  if ((x = r.match(/^(?:carries|lifts|picks up|lifts up|carries (\w+) in (?:her|his) arms|picks (\w+) up|holds (\w+) in (?:her|his) arms)\s*(\w+)?$/))) return D('act', { act: 'carry', to: x[1] || x[2] || x[3] || x[4] });
  if (/^(stands with her hands on her hips|puts her hands on her hips|hands on hips|has her hands on her hips)$/.test(r)) return D('act', { act: 'hips' });
  if ((x = r.match(/^(?:pushes|shoves)\s+(\w+)(?: away)?$/))) return D('act', { act: 'push', to: x[1] });
  if ((x = r.match(/^(?:pulls|drags)\s+(\w+)(?: along| away| close| closer)?$/))) return D('pair', { to: x[1] });
  if (/^(knocks|knocks on the door|knocks at the door|knocks the door)$/.test(r)) return D('act', { act: 'knock' });
  if (/^(rings the bell|rings the doorbell|presses the bell|rings the temple bell|rings the ghanti|bajati hai ghanti|rings a bell)$/.test(r)) return D('act', { act: 'bell' });
  if (/^(opens the door|closes the door|shuts the door|opens the front door|opens the gate)$/.test(r)) { const p = readProp('door'); return D('act', { act: 'point', to: null, also: p ? { type: 'hold', prop: p } : undefined }); }
  if (/^(opens the door|closes the door|shuts the door|opens the window|closes the window|opens the gate|closes the gate|opens it|closes it|switches on the light|turns on the light|switches off the light|turns off the light|turns on the tv|switches on the tv)$/.test(r)) return D('act', { act: 'point', to: null });
  // more acting: hands to the head, the arms, a kiss through the air, a cheer, sweeping
  if (/^(salutes|gives a salute|salutes \w+)$/.test(r)) return D('act', { act: 'salute' });
  // the swing, holi, sindoor, mehendi, a kite, chores
  if (/^(swings|is swinging|swings on the jhoola|swings on the swing|sits on the jhoola|sits on the swing|jhoola jhoolti hai|jhoola jhoolta hai|rides the swing)$/.test(r)) return D('hold', { prop: 'jhoola', ride: true });
  if ((x = r.match(/^(?:plays holi|is playing holi|plays holi with|throws colour at|throws color at|throws colours at|sprays colour on|sprays color on)\s*(\w+)?$/))) return D('act', { act: 'throw', to: x[1] || null, also: { type: 'hold', prop: 'pichkari' } });
  if ((x = r.match(/^(?:puts colou?r on|applies colou?r on|applies colou?r to|puts gulal on|applies gulal to|applies gulal on|smears colou?r on|colou?rs)\s+(\w+)(?:'s face)?$/))) return D('act', { act: 'feed', to: x[1], also: { type: 'hold', prop: 'gulal' } });
  if ((x = r.match(/^(?:puts sindoor on|applies sindoor on|applies sindoor to|fills (\w+)'s maang|puts sindoor in (\w+)'s maang|does sindoor daan for)\s*(\w+)?$/))) return D('act', { act: 'feed', to: x[1] || x[2] || x[3], also: { type: 'hold', prop: 'sindoor' } });
  if ((x = r.match(/^(?:applies mehendi|puts mehendi|applies mehndi|puts mehndi|draws mehendi|does mehendi)(?: on (\w+)(?:'s hands?)?)?$/))) return D('act', { act: 'write', to: x[1] || null, also: { type: 'hold', prop: 'mehendicone' } });
  if (/^(flies a kite|is flying a kite|flies kite|flies the kite|patang udata hai|patang udati hai|flies a patang)$/.test(r)) return D('act', { act: 'kite', also: { type: 'hold', prop: readProp('kite') || 'kite' } });
  if (/^(irons|irons clothes|irons the clothes|irons his shirt|irons her clothes|presses clothes)$/.test(r)) return D('act', { act: 'cook', also: { type: 'hold', prop: 'iron' } });
  if (/^(rolls rotis|makes rotis|makes roti|rolls roti|bel rahi hai|makes chapati|makes chapatis)$/.test(r)) return D('act', { act: 'cook', also: { type: 'hold', prop: 'belan' } });
  if (/^(sews|stitches|is sewing|is stitching|sews clothes|does silai)$/.test(r)) return D('act', { act: 'type', also: { type: 'hold', prop: 'sewing' } });
  if (/^(does yoga|exercises|works out|is exercising|does exercise|does push ups|jogs|stretches her arms)$/.test(r)) return D('act', { act: 'exercise' });
  // a verb with a thing: the thing goes in the hand and the verb is acted ("Riya reads the letter", "Aman checks his phone", "Maa opens the gift")
  if ((x = r.match(/^(reads|is reading|writes|is writing|writes in|opens|unwraps|packs|counts|checks|scrolls|scrolls through|looks at|stares at|shows|holds up|wraps|cleans|polishes|waters|smells|plants|reads out)\s+(?:an?\s+|the\s+|her\s+|some\s+)?(.+)$/))) {
    const p = readProp(x[2]); if (p && p !== 'nothing') { const v = x[1], act = /writ/.test(v) ? 'write' : /pack/.test(v) ? 'pickup' : /show|holds up/.test(v) ? 'point' : /clean|polish|wrap/.test(v) ? 'cook' : /water|plant/.test(v) ? 'pickup' : /smell/.test(v) ? 'drink' : 'read';
      return D('act', { act, also: { type: 'hold', prop: p } }); } }
  if (/^(twirls|spins|spins around|twirls around|ghoomti hai|ghoomta hai|does a twirl)$/.test(r)) return D('act', { act: 'spin' });
  if ((x = r.match(/^(?:raises (?:her|a) (?:cup|glass)|toasts|says cheers|makes a toast|clinks (?:cups|glasses))(?: with (\w+))?$/))) { const p2 = x[1] && readProp(x[1]); return D('act', { act: 'toast', to: p2 ? null : x[1] || null, also: { type: 'hold', prop: p2 || readProp('cup') || 'cup' } }); }
  if (/^(blows out the candles|blows the candles|blows out candles|blows candles|makes a wish)$/.test(r)) return D('act', { act: 'blow', also: { type: 'hold', prop: readProp('cake') || 'cake' } });
  if ((x = r.match(/^(?:cries on|weeps on|sobs on)\s+(\w+?)(?:'s shoulder)?$/))) return D('act', { act: 'lean', to: x[1], also: { type: 'mood', mood: 'crying' } });
  if ((x = r.match(/^(?:holds|cups|touches)\s+(\w+?)'s (?:face|cheek|cheeks)$/))) return D('act', { act: 'wipe', to: x[1] });
  if (/^(whistles|is whistling|seeti bajata hai)$/.test(r)) return D('act', { act: 'sing' });
  if ((x = r.match(/^(?:runs to|runs towards|runs toward|rushes to|dashes to|runs up to)\s+(\w+)$/))) return D('move', { move: 'in', run: true, to: x[1] });
  if ((x = r.match(/^(?:walks up to|walks towards|walks toward|walks to|goes to|goes up to|comes to|comes up to|goes near|comes near)\s+(\w+)$/))) return D('move', { move: 'in', to: x[1] });
  // closeness: a head on the shoulder, a pat, a high five, wiping tears
  if ((x = r.match(/^(?:leans on|rests on|puts her head on|rests her head on|lays her head on|leans her head on)\s+(\w+?)(?:'s shoulder)?$/))) return D('act', { act: 'lean', to: x[1] });
  if ((x = r.match(/^(?:pats|pats (\w+) on the (?:back|head|shoulder)|pats (\w+)'s (?:back|head|shoulder))\s*(\w+)?$/))) return D('act', { act: 'pat', to: x[1] || x[2] || x[3] });
  if ((x = r.match(/^(?:high fives|gives (\w+) a high five|high-fives|does a high five with)\s*(\w+)?$/))) return D('act', { act: 'highfive', to: x[1] || x[2] });
  if ((x = r.match(/^wipes (\w+?)'s (?:tears|face|eyes)$/))) return D('act', { act: 'wipe', to: x[1] });
  // eating or drinking something named: the food or drink is in the hand too
  if ((x = r.match(/^(eats|is eating|drinks|is drinking|sips)\s+(?:an?\s+|the\s+|some\s+|her\s+)?(.+)$/))) { const p = readProp(x[2]); if (p && !/^(phone|umbrella|book|bag|handbag|laptop|car|scooter)$/.test(p)) return D('act', { act: /drink|sip/.test(x[1]) ? 'drink' : 'eat', also: { type: 'hold', prop: p } }); }
  if (/^(shrugs|shrugs her shoulders|says i don't know|says i dont know|doesn't know|doesnt know)$/.test(r)) return D('act', { act: 'shrug' });
  if (/^(facepalms|hits her forehead|slaps her forehead|holds her head|puts her hand on her forehead|holds her head in her hands)$/.test(r)) return D('act', { act: 'facepalm' });
  if (/^(covers her ears|closes her ears|blocks her ears|puts her hands on her ears)$/.test(r)) return D('act', { act: 'ears' });
  if (/^(crosses her arms|folds her arms|stands with her arms crossed|has her arms crossed)$/.test(r)) return D('act', { act: 'crossarms' });
  if (/^(checks the time|looks at her watch|checks her watch|looks at the watch|checks the watch)$/.test(r)) return D('act', { act: 'watch' });
  if ((x = r.match(/^(?:blows a kiss|gives a flying kiss|sends a flying kiss|throws a kiss|blows a kiss to|gives a flying kiss to|blows \w+ a kiss)\s*(\w+)?$/))) return D('act', { act: 'blowkiss', to: x[1] || null });
  if (/^(cheers|celebrates|raises both hands|raises her hands|throws her hands up|shouts with joy|does a happy dance|wins)$/.test(r)) return D('act', { act: 'cheer' });
  if (/^(sweeps|sweeps the floor|cleans|cleans the floor|cleans the room|cleans the house|does jhadu|mops the floor|tidies up)$/.test(r)) { const p = readProp('broom'); return D('act', { act: 'sweep', also: p ? { type: 'hold', prop: p } : undefined }); }
  if ((x = r.match(/^dances with\s+(\w+)$/))) return D('pose', { pose: 'dance', also: { type: 'pair', to: x[1] } });
  if ((x = r.match(/^(?:proposes|proposes to|proposes marriage to|goes down on one knee for|asks (\w+) to marry (?:her|him))\s*(\w+)?$/))) { const p = readProp('ring'); return D('pose', { pose: 'kneel', also: p ? { type: 'hold', prop: p } : undefined, to: x[1] || x[2] }); }
  if ((x = r.match(/^ties (?:a )?rakhi (?:on|to) (\w+)(?:'s)?(?: wrist| hand)?$/))) return D('act', { act: 'give', to: x[1], prop: readProp('rakhi') || 'gift' });
  if ((x = r.match(/^(?:garlands|puts a garland on|puts the garland on|puts a mala on|puts varmala on|does varmala with)\s+(\w+)$/))) return D('act', { act: 'give', to: x[1], prop: readProp('garland') || 'flower' });
  if (/^(cuts the cake|cuts a cake|cuts the birthday cake|cuts cake)$/.test(r)) return D('act', { act: 'cook', also: { type: 'hold', prop: readProp('cake') || 'gift' } });
  if ((x = r.match(/^(?:lights|lights up|lits|burns)\s+(?:the |a |some )?(.+)$/))) { const p = readProp(x[1]); if (p) return D('hold', { prop: p }); }
  if (/^(drives|is driving|drives the car|drives a car|drives her car|drives the auto|drives the bus|drives home|steers)$/.test(r)) return D('act', { act: 'drive' });
  if (/^(swims|is swimming|goes swimming|swims in the pool|swims in the river|swims in the sea)$/.test(r)) return D('act', { act: 'swim' });
  if ((x = r.match(/^(?:wears|is wearing|puts on)\s+(?:an?\s+|the\s+|her\s+|his\s+)?(.+)$/))) { if (/^(nothing|nothing special|normal clothes)$/.test(x[1])) return D('bare');
    const p = readProp(x[1]); if (p && p !== 'nothing' && THINGS[p].wear) return D('hold', { prop: p }); const o = readOutfit(x[1]); return o ? D('outfit', o) : null; }
  if (/^(sits|sits down|is sitting|takes a seat)$/.test(r)) return D('pose', { pose: 'sit' });
  if (/^(stands|stands up|gets up|is standing|wakes up|stops dancing|stops)$/.test(r)) return D('pose', { pose: 'stand' });
  if (/^(kneels|kneels down|goes down on one knee|sits on the floor|sits on the ground)$/.test(r)) return D('pose', { pose: 'kneel' });
  if (/^(sleeps|is sleeping|lies down|lies|falls asleep)$/.test(r)) return D('pose', { pose: 'sleep' });
  if (/^(dances|is dancing|starts dancing)$/.test(r)) return D('pose', { pose: 'dance' });
  if (/^(walks in|comes in|comes|enters|arrives|walks up)$/.test(r)) return D('move', { move: 'in' });
  if (/^(runs in|comes running|rushes in)$/.test(r)) return D('move', { move: 'in', run: true });
  if (/^(walks out|walks away|leaves|goes|goes away|exits)$/.test(r)) return D('move', { move: 'out' });
  if (/^(runs out|runs away|rushes out)$/.test(r)) return D('move', { move: 'out', run: true });
  if ((x = r.match(/^(?:is|looks|feels|gets|becomes|seems|appears|turns|goes)\s+(.+)$/))) { const f = x[1].replace(/^(?:very|so|really|a little|a bit|quite|too|extremely|super)\s+/, '');
    for (const k in FEELINGS) if (FEELINGS[k].includes(f) || FEELINGS[k].includes(x[1])) return D('mood', { mood: k }); }
  if (/^(smiles|is smiling)$/.test(r)) return D('mood', { mood: 'happy' });
  if (/^(cries|starts crying|weeps)$/.test(r)) return D('mood', { mood: 'crying' });
  if (/^(blushes)$/.test(r)) return D('mood', { mood: 'shy' });
  if (/^(waves|waves hello|waves goodbye|says bye)$/.test(r)) return D('act', { act: 'wave' });
  if (/^(jumps|jumps with joy)$/.test(r)) return D('act', { act: 'jump' });
  if (/^(nods|says yes)$/.test(r)) return D('act', { act: 'nod' });
  if (/^(shakes (?:his |her )?head|says no)$/.test(r)) return D('act', { act: 'shake' });
  if (/^(claps)$/.test(r)) return D('act', { act: 'clap' });
  if (/^(laughs)$/.test(r)) return D('act', { act: 'laugh' });
  if (/^(thinks|is thinking)$/.test(r)) return D('act', { act: 'think' });
  if (/^(folds (?:his |her )?hands|says namaste|namaste|greets|does namaste)$/.test(r)) return D('act', { act: 'namaste' });
  if ((x = r.match(/^points(?: at| to)?\s*(\w+)?$/))) return D('act', { act: 'point', to: x[1] || null });
  if ((x = r.match(/^hugs\s+(\w+)$/))) return D('act', { act: 'hug', to: x[1] });
  if ((x = r.match(/^(?:looks at|turns to|faces)\s+(?:the\s+)?(\w+)$/))) return D('face', { to: x[1] });
  if (/^(turns away|looks away|turns back)$/.test(r)) return D('face', { to: 'away' });
  if (/^(eats|is eating|eats food|has food|has lunch|has dinner|has breakfast)$/.test(r)) return D('act', { act: 'eat' });
  if (/^(types|is typing|types on (?:the |a |her |his )?laptop|works on (?:the |a |her |his )?laptop|uses (?:the |a |her |his )?laptop)$/.test(r)) return D('act', { act: 'type' });
  if (/^(takes a photo|takes a picture|takes a selfie|clicks a photo|clicks a picture|takes photos|clicks photos)(?: of \w+)?$/.test(r)) return D('act', { act: 'photo' });
  if (/^(plays|plays the guitar|plays guitar|plays music|plays the flute|plays a song|strums the guitar|plays the drum)$/.test(r)) return D('act', { act: 'play' });
  if ((x = r.match(/^throws(?: (?:the |a |her |his )?\w+)?(?: at (\w+))?$/))) return D('act', { act: 'throw', to: x[1] || null });
  if (/^(picks something up|bends down|picks it up|picks up something)$/.test(r)) return D('act', { act: 'pickup' });
  if (/^(drinks|is drinking|sips|drinks water|drinks chai|drinks tea|drinks coffee)$/.test(r)) return D('act', { act: 'drink' });
  if (/^(cooks|is cooking|makes food|stirs)$/.test(r)) return D('act', { act: 'cook' });
  if (/^(writes|is writing|writes a letter|takes notes|writes the exam|writes in (?:her|the) diary|does homework|studies)$/.test(r)) return D('act', { act: 'write', also: { type: 'hold', prop: /letter/.test(r) ? 'letter' : /diary/.test(r) ? 'diary' : 'pen' } });   // never writing in the air
  if (/^(reads|is reading)$/.test(r)) return D('act', { act: 'read' });
  if (/^(sings|is singing|hums)$/.test(r)) return D('act', { act: 'sing' });
  if (/^(prays|is praying|closes (?:his |her )?eyes and prays)$/.test(r)) return D('act', { act: 'pray' });
  if (/^(falls|falls down|faints|trips)$/.test(r)) return D('pose', { pose: 'fall' });
  if ((x = r.match(/^slaps\s+(\w+)$/))) return D('act', { act: 'slap', to: x[1] });
  if ((x = r.match(/^touches\s+(\w+?)(?:'s)?\s+feet$/))) return D('act', { act: 'feet', to: x[1] });
  if (/^touches feet$/.test(r)) return D('act', { act: 'feet', to: null });
  if ((x = r.match(/^shakes hands with\s+(\w+)$/))) return D('act', { act: 'handshake', to: x[1] });
  if ((x = r.match(/^feeds\s+(\w+)$/))) return D('act', { act: 'feed', to: x[1] });
  if (/^(lets go|lets go of (?:his|her) hand|lets go of \w+'s hand)$/.test(r)) return D('unpair');
  if ((x = r.match(/^(?:calls|phones|is calling)\s+(\w+)$/)) || /^(talks on the phone|is on the phone|takes a call|picks up the phone|answers the phone|makes a call)$/.test(r)) return D('phone', { on: true, to: x ? x[1] : null });
  if (/^(puts the phone down|hangs up|ends the call|cuts the call)$/.test(r)) return D('phone', { on: false });
  if ((x = r.match(/^gives\s+(\w+)\s+(?:an?\s+|the\s+|her\s+|his\s+|some\s+)?(.+)$/))) { const p = readProp(x[2]); return p && p !== 'nothing' ? D('act', { act: 'give', to: x[1], prop: p }) : null; }
  if ((x = r.match(/^gives\s+(?:an?\s+|the\s+|her\s+|his\s+|some\s+)?(.+?)\s+to\s+(\w+)$/))) { const p = readProp(x[1]); return p && p !== 'nothing' ? D('act', { act: 'give', to: x[2], prop: p }) : null; }
  return null;
}
// "Riya sat down slowly", "Aman is walking in", "Riya giggled": put into the plain present form the reader knows
const IRREGULAR = { sat: 'sit', stood: 'stand', came: 'come', went: 'go', ran: 'run', gave: 'give', took: 'take', held: 'hold', wore: 'wear', fell: 'fall', ate: 'eat', drank: 'drink', sang: 'sing', wrote: 'write',
  thought: 'think', slept: 'sleep', knelt: 'kneel', left: 'leave', shook: 'shake', fed: 'feed', got: 'get', became: 'become', felt: 'feel', hung: 'hang', made: 'make', lay: 'lie', woke: 'wake', began: 'start', had: 'have',
  was: 'is', were: 'is', are: 'is', am: 'is', rose: 'rise', put: 'put', let: 'let', read: 'read', hit: 'hit', spoke: 'speak', said: 'say', told: 'tell', saw: 'see', met: 'meet', brought: 'bring', bought: 'buy' };
const BASES = ['walk', 'run', 'come', 'go', 'leave', 'enter', 'arrive', 'exit', 'sit', 'stand', 'get', 'kneel', 'sleep', 'lie', 'fall', 'faint', 'trip', 'dance', 'wave', 'jump', 'nod', 'shake', 'clap', 'laugh', 'think', 'fold', 'pray',
  'point', 'hug', 'look', 'turn', 'face', 'give', 'eat', 'drink', 'cook', 'write', 'read', 'sing', 'hum', 'slap', 'touch', 'feed', 'hold', 'take', 'let', 'call', 'talk', 'hang', 'put', 'pick', 'answer', 'make', 'wear', 'carry',
  'smile', 'cry', 'weep', 'sob', 'blush', 'rush', 'step', 'start', 'stop', 'wake', 'greet', 'become', 'feel', 'have', 'rise', 'giggle', 'chuckle', 'grin', 'embrace', 'hit', 'stare', 'glance', 'appear', 'disappear', 'bow',
  'propose', 'phone', 'ring', 'nap', 'begin', 'keep', 'burst', 'sip', 'stir', 'hold', 'cuddle', 'show', 'turn', 'end', 'cut', 'pick', 'move', 'kiss', 'twirl', 'spin', 'toast', 'whistle', 'scroll', 'unwrap', 'pack', 'count', 'polish', 'smell', 'plant', 'water', 'cup', 'salute', 'shrug', 'facepalm', 'cross', 'check', 'blow', 'celebrate', 'cheer', 'sweep', 'clean', 'mop', 'tidy', 'tie', 'garland', 'light', 'win', 'knock', 'drive', 'swim', 'push', 'pull', 'text', 'message', 'ride', 'catch', 'grab', 'bring', 'kick', 'throw', 'play', 'wink', 'sigh', 'yawn', 'scream', 'shout', 'yell', 'whisper', 'roll', 'hide', 'cover', 'lower', 'wait', 'remember', 'miss', 'wonder', 'climb', 'frown', 'glare', 'gasp', 'shiver', 'tremble', 'panic', 'agree', 'refuse', 'applaud', 'open', 'close', 'shut', 'switch', 'lift', 'buy', 'find', 'type', 'click', 'chat', 'send', 'steer', 'toss', 'drag', 'shove', 'stretch', 'rub', 'wipe', 'gaze', 'daydream', 'murmur', 'raise', 'shriek', 'scowl', 'beam', 'press', 'say', 'lose', 'hang', 'disagree', 'wipe'];
const third = v => v === 'is' || v === 'has' ? v : /(ch|sh|x|o|ss)$/.test(v) ? v + 'es' : /[^aeiou]y$/.test(v) ? v.slice(0, -1) + 'ies' : v + 's';
function baseOf(w) {
  if (IRREGULAR[w]) return IRREGULAR[w];
  if (BASES.includes(w)) return w;
  const tries = [];
  if (/ying$/.test(w)) tries.push(w.slice(0, -4) + 'ie', w.slice(0, -3)); if (/ing$/.test(w)) { const b = w.slice(0, -3); tries.push(b, b + 'e', b.slice(0, -1)); }
  if (/ied$/.test(w)) tries.push(w.slice(0, -3) + 'y'); if (/ed$/.test(w)) { const b = w.slice(0, -2); tries.push(b, b + 'e', w.slice(0, -1), b.slice(0, -1)); }
  if (/ies$/.test(w)) tries.push(w.slice(0, -3) + 'y'); if (/es$/.test(w)) tries.push(w.slice(0, -2)); if (/s$/.test(w)) tries.push(w.slice(0, -1));
  return tries.find(t => BASES.includes(t)) || null;
}
const ADVERBS = /\b(slowly|quickly|fast|suddenly|softly|gently|tightly|happily|sadly|angrily|shyly|quietly|loudly|finally|again|also|then|just|still|silently|immediately|nervously|lovingly|warmly|excitedly|calmly|very|really|so|too|a little|a bit|back|down|up again|for a moment|for a while|once more|with a smile|with joy)\b/g;
const SAME = [[/^(steps in|walks inside|comes inside|goes inside|appears|shows up|turns up|enters the room|comes into the room|walks into the room|comes home|returns|comes back|walks over|comes over|joins)$/, 'walks in'],
  [/^(steps out|goes out|goes outside|walks off|disappears|leaves the room|walks out of the room|goes home|goes away|runs off|storms out|walks away from \w+)$/, 'walks out'],
  [/^(giggles|chuckles|bursts out laughing|bursts into laughter|cracks up|smiles and laughs)$/, 'laughs'], [/^(weeps|sobs|bursts into tears|breaks down|starts crying|tears up)$/, 'cries'],
  [/^(lies down|lies on the bed|lies on the floor|goes to sleep|naps|takes a nap|dozes off|falls asleep)$/, 'sleeps'], [/^(rises|gets up from the chair|gets up from the sofa|stands still)$/, 'stands'],
  [/^(grins|beams|smiles happily)$/, 'smiles'], [/^(bows|bows down|joins (?:his|her) hands)$/, 'folds her hands'], [/^(goes down on one knee)$/, 'kneels'],
  [/^(nods (?:her|his) head|nods yes|nods in agreement|agrees|nods along)$/, 'nods'], [/^(claps (?:her|his) hands|applauds|claps for \w+|claps happily)$/, 'claps'],
  [/^(waves (?:her|his) hands?|raises (?:her|his) hands?|waves (?:at|to) \w+|waves (?:her|his) hands? (?:at|to) \w+|waves bye|says goodbye|says hello|says hi|greets \w+ with a wave)$/, 'waves'],
  [/^(shakes (?:her|his) head no|refuses|says no to \w+|disagrees)$/, 'says no'], [/^(winks|winks at \w+|grins at \w+|beams at \w+)$/, 'smiles'],
  [/^(sighs|sighs sadly|lowers (?:her|his) head|bows (?:her|his) head|puts (?:her|his) head down|puts (?:her|his) head|hangs (?:her|his) head|looks down|stares at the floor|looks at the ground)$/, 'is sad'],
  [/^(hides (?:her|his) face|covers (?:her|his) face|looks down shyly|smiles shyly|turns red|goes red)$/, 'is shy'], [/^(covers (?:her|his) face and cries|cries into (?:her|his) hands|wipes (?:her|his) tears|has tears in (?:her|his) eyes|is in tears)$/, 'cries'],
  [/^(rolls (?:her|his) eyes|frowns|glares|glares at \w+|scowls|shouts|yells|shouts at \w+|yells at \w+|screams at \w+|loses (?:her|his) temper|gets angry)$/, 'is angry'],
  [/^(screams|shrieks|gasps|jumps in fear|shivers|trembles|panics)$/, 'is scared'], [/^(yawns|stretches|rubs (?:her|his) eyes)$/, 'is sleepy'],
  [/^(waits|is waiting|waits for \w+|remembers|remembers \w+|misses \w+|wonders|looks around|looks out of the window|looks outside|gazes out of the window|stares out of the window|looks at the sky|looks at the moon|daydreams|thinks about \w+)$/, 'thinks'],
  [/^(whispers|whispers to \w+|speaks softly|murmurs)$/, 'is shy'], [/^(climbs the stairs|climbs up|goes upstairs|goes downstairs|comes downstairs|comes upstairs|climbs the steps|walks up the stairs)$/, 'walks in'],
  [/^(kicks the ball|kicks it|tosses the ball|throws it)$/, 'throws the ball'], [/^(takes a selfie with \w+|clicks a selfie|takes a pic|takes pictures)$/, 'takes a photo'],
  [/^(sips|sips tea|sips chai|has tea|has chai|has coffee|drinks water)$/, 'drinks'], [/^(has (?:his|her)? ?food|has (?:his|her)? ?meal|eats (?:his|her)? ?food|is having food)$/, 'eats'], [/^(stirs|makes chai|makes tea|is cooking)$/, 'cooks']];
const SAME_TO = [[/^(?:embraces|cuddles)\s+(\w+)$/, 'hugs $1'], [/^(?:hits|smacks)\s+(\w+)$/, 'slaps $1'], [/^(?:rings)\s+(\w+)$/, 'calls $1'], [/^(?:stares at|glances at|looks towards|looks toward|watches|sees|smiles at)\s+(\w+)$/, 'looks at $1'],
  [/^(?:dances with)\s+(\w+)$/, 'dances'], [/^(?:walks up to|walks towards|walks toward|goes to|comes to|runs to)\s+(\w+)$/, 'walks in']];
function readDirectionLoose(s) { return withSeat(readDirectionLoose0(s), s); }
function readDirectionLoose0(s) {
  const d0 = readDirection(s); if (d0) return d0;
  const m = s.match(/^([A-Za-z][A-Za-z.]{0,15})\s+(.+?)\.?$/); if (!m) return null;
  const who = m[1]; let r = ' ' + m[2].toLowerCase().replace(/[,!]/g, ' ') + ' ';
  // "is walking", "was sitting", "starts to dance", "keeps smiling": the plain verb
  r = r.replace(/ (?:is|was|are|were|am|keeps|kept|starts|started|begins|began|continues|continued) (?:to )?(\w+)/, (x, v) => { const b = baseOf(v); return b ? ' ' + b : x; });
  r = r.replace(ADVERBS, ' ').replace(/\s+/g, ' ').trim();
  const words = r.split(' '); const b = baseOf(words[0]); if (b) words[0] = third(b); r = words.join(' ');
  const tries = [r, r.replace(/\s+(?:on|in|into|at|near|by|from|onto|inside|outside|beside|next to|in front of|behind|under|across)\s+(?:the|a|an|her|his|their|my|our)?\s*[\w ]+$/, '')];
  for (const t of tries) { for (const [re, to] of SAME) if (re.test(t)) { const d = readDirection(who + ' ' + to); if (d) return d; }
    for (const [re, to] of SAME_TO) if (re.test(t)) { const d = readDirection(who + ' ' + t.replace(re, to)); if (d) return d; }
    const d = readDirection(who + ' ' + t); if (d) return d; }
  return null;
}
// weather and other things in the air, written inside the [place] tag
const AIR = { snow: ['snow', 'snowing', 'barf', 'बर्फ़'], fog: ['fog', 'mist', 'dhund', 'kohra', 'धुंध'], fireworks: ['fireworks', 'diwali', 'patakhe', 'दिवाली'], petals: ['petals'], leaves: ['leaves', 'windy', 'wind', 'autumn', 'patjhad'],
  hearts: ['hearts', 'romantic'], confetti: ['confetti', 'party'], crowd: ['crowd', 'crowded', 'busy', 'bheed', 'भीड़'], storm: ['storm', 'thunder', 'lightning', 'toofan', 'तूफ़ान'],
  fire: ['fire', 'aag', 'burning', 'flames', 'on fire', 'blaze', 'आग'], flood: ['flood', 'baadh', 'flooded', 'flooding', 'waterlogged', 'pani bhar gaya', 'बाढ़'], flashback: ['flashback', 'memory', 'past', 'purani yaad', 'black and white'], dream: ['dream', 'sapna', 'khwab', 'imagination', 'सपना'] };
MOODS.evening.push('sunrise', 'dawn', 'golden hour'); words2(AIR, MORE_AIR); Object.assign(MOODS, AIR);
Object.assign(MOODS, AIR);
// the drawing engine's version: raise it when films would come out looking better, so finished films offer to be made again
const ENGINE = '2026.12.18b-classic';
// on the move: the world slides past behind whoever rides (it happens by itself when everyone in sight rides)
MOODS.travel = ['travel', 'travelling', 'traveling', 'journey', 'on the way', 'safar', 'road trip', 'on the road', 'raaste mein', 'rastey mein'];

// ---------------- reading the text ----------------
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
function moodOf(dev) {
  const m = { laugh: /\[laugh/i.test(dev), excl: /!/.test(dev), ask: /\?/.test(dev), soft: /\.\.\.|…/.test(dev) };
  m.sad = /(भूल|रो |रोन|रोई|रोया|उदास|अकेल|दर्द|आँसू|आंसू|टूट|खो |खो गय|चुप|अधूर|दूर चल|अलविदा|मना कर)/.test(dev);
  m.warm = /(प्यार|दिल|मुस्कु|मुस्कान|हँस|हंस|ख़ुश|खुश|पसंद|शादी|साथ|मोहब्बत|इश्क़)/.test(dev) || m.laugh;
  // "ab hum saath nahi reh sakte": a warm word with a no in front of it is not warm at all
  if (m.warm && !m.laugh && /(नहीं|नही|मत |कभी नहीं|ख़त्म|खत्म|छोड़|अलविदा)/.test(dev)) m.warm = false;
  return m;
}
function estimate(dev) {
  const letters = (dev.match(/[ऄ-हक़-य़]/g) || []).length + (dev.match(/[A-Za-z]+/g) || []).join('').length * .5;
  const stops = (dev.match(/[,।.!?…]/g) || []).length;
  return Math.max(.9, letters / 10.5 + stops * .2 + (/\[laugh/i.test(dev) ? .9 : 0));
}
function parseStory(text) {
  const story = { title: '', scenes: [], cast: [], notes: [], castList: [], castRow: -1, castEnd: -1, castInline: true, titleRow: -1 };
  let cur = null, castOpen = false; const seen = {}, ALIAS = []; CASTKIND = {};   // ALIAS: two-word names ("Ramu Kaka") and the one word they are known by
  const meet = raw => { const kd = nameKind(raw), nm = raw[0].toUpperCase() + raw.slice(1); if (!seen[kd.key]) { seen[kd.key] = nm; story.cast.push(nm); } const who = seen[kd.key]; if (cur) { cur.met = cur.met || []; cur.met = cur.met.filter(n => n !== who).concat(who); } return who; };
  const lines = text.replace(/\r/g, '').split('\n');
  const begin = (row, auto) => { cur = { set: 'room', mood: [], tag: '', row, lines: [], dirs: [], script: [], known: false, auto: !!auto }; story.scenes.push(cur); };
  lines.forEach((raw, row) => {
    const s = raw.trim(); if (!s) return;
    if (s[0] === '#') { if (!story.title) { story.title = s.replace(/^#+\s*/, ''); story.titleRow = row; } return; }
    // the cast, before the first scene: who each person is
    const addCast = item => { const m = item.match(CAST_ITEM); if (!m) return false; const name = m[1].replace(/\.$/, ''), type = (m[2] || m[3] || m[4] || '').trim();
      const nm = meet(name.split(' ')[0] === name ? name : name.replace(/\s+/g, '')); const k = nameKind(nm).key; if (type) CASTKIND[k] = kindFromType(type, nm);
      if (/\s/.test(name)) ALIAS.push([name.trim().split(/\s+/).join('\\s+'), nm]);
      story.castList.push({ name: nm, type, row }); story.castEnd = row; return true; };
    if (!story.scenes.length) { const ch = s.match(CAST_HEAD);
      if (ch) { story.castRow = row; story.castEnd = row; castOpen = true; story.castInline = !!(ch[1] && ch[1].trim()); if (ch[1]) splitCast(ch[1]).forEach(addCast); return; }
      if (castOpen && !/[:：]\s*\S/.test(s.replace(/\([^)]*\)/g, '')) && s.split(/[,;]/).every(x => CAST_ITEM.test(x.trim()) || !x.trim())) { if (splitCast(s).every(addCast)) { story.castInline = false; return; } } }
    castOpen = false;
    // "Ramu Kaka hugs Gauri", "Ramu Kaka: …": a two-word name is read as the one word it is known by (in directions everywhere, in speech at the start)
    const sA = ALIAS.reduce((x, [re, a]) => x.replace(new RegExp('\\b' + re + '\\b', 'gi'), a), s), sS = ALIAS.reduce((x, [re, a]) => x.replace(new RegExp('^' + re + '(?=\\s*[:(：]|\\s+(?:texts|messages)\\b)', 'i'), a), s);
    const tag = s.match(/^\[([^\]]+)\]\s*$/);
    if (tag && !/^(laugh|sigh|surprise|question|confirm|dissat)/i.test(tag[1])) {
      const r = readTag(tag[1]); begin(row, false);
      cur.set = r.set || (story.scenes.length > 1 ? story.scenes[story.scenes.length - 2].set : 'room'); cur.mood = r.mood; cur.tag = tag[1]; cur.known = !!r.set; return;
    }
    if (!cur) begin(row, true);
    // a card between moments: == 3 saal baad ==
    const card = s.match(/^(?:={2,}|-{3,})\s*(.+?)\s*(?:={2,}|-{3,})$/);
    if (card) { cur.script.push({ kind: 'card', text: card[1], row }); cur.dirs.push({ row, card: card[1] }); return; }
    // a journey on a map: "Journey: Delhi to Jaipur, 800 km" or "Safar: Pune se Goa"
    const jy = s.match(/^(?:journey|safar|travel|trip|route|map)\s*[:：]\s*(.+)$/i);
    if (jy) { const body = jy[1], km = (body.match(/([\d,.]+)\s*(?:km|kms|kilometre|kilometres|kilometer|kilometers|kilomitar)\b/i) || [])[1] || null;
      const ends = body.replace(/,?\s*[\d,.]+\s*(?:km|kms|kilometre|kilometres|kilometer|kilometers|kilomitar)\b.*$/i, '').split(/\s+(?:to|se|→|->|till|tak)\s+|\s*(?:→|->)\s*/i).map(x => x.trim()).filter(Boolean);
      const j = { from: ends.length > 1 ? ends[0] : (ends[0] && !km ? ends[0] : ''), to: ends.length > 1 ? ends[ends.length - 1] : '', km: km ? km.replace(/,/g, '') : null };
      cur.script.push({ kind: 'journey', journey: j, row }); cur.dirs.push({ row, journey: j }); return; }
    // the camera, when the writer wants a particular shot: "Close up on Riya", "Wide shot", "Two shot"
    const cam = sA.match(/^(?:camera:?\s*)?(close[- ]?up|close|zoom)\s+(?:on|to)\s+([A-Za-z]+)\.?$/i) || s.match(/^(?:camera:?\s*)?(wide shot|wide|long shot|two shot|both|slow motion|slow mo|slowmo|in slow motion|split screen|split)\.?$/i);
    if (cam) { const d = { type: 'cam', shot: /slow/i.test(cam[1]) ? 'slow' : /split/i.test(cam[1]) ? 'split' : /wide|long/i.test(cam[1]) ? 'wide' : /two|both/i.test(cam[1]) ? 'two' : 'close', to: cam[2] || null, who: null, row };
      cur.script.push({ kind: 'dir', dir: d, row }); cur.dirs.push(d); return; }
    // a stage direction, in plain English: only when every word of it is understood
    if (/^[\x20-\x7E]+$/.test(sA)) {
      function addDir(d) { d.who = meet(d.who);
        // "hugs him", "looks at her": the other person most recently in the scene
        if (d.to && /^(him|her|them|everyone)$/i.test(d.to)) { const others = (cur.met || []).filter(n => n !== d.who); d.to = others.length ? others[others.length - 1] : null; } d.row = row; cur.script.push({ kind: 'dir', dir: d, row }); cur.dirs.push(d);
        if (d.also) { const e = Object.assign({ who: d.who, row }, d.also); delete d.also; cur.script.push({ kind: 'dir', dir: e, row }); cur.dirs.push(e); } }
      // two people at once: "Riya and Aman walk in", "Aman and Riya hold hands", "Riya and Aman are happy"
      const two = sA.match(/^([A-Za-z][A-Za-z.]{0,15})\s+and\s+([A-Za-z][A-Za-z.]{0,15})\s+(.+?)\.?$/);
      if (two) { const both = [], rest = two[3].toLowerCase().trim();
        if (/^(hold hands|are holding hands|hold each other's hands)$/.test(rest)) both.push({ who: two[1], type: 'pair', to: two[2] });
        else if (/^(hug|hug each other)$/.test(rest)) both.push({ who: two[1], type: 'act', act: 'hug', to: two[2] });
        else if (/^(shake hands)$/.test(rest)) both.push({ who: two[1], type: 'act', act: 'handshake', to: two[2] });
        else { const one = rest.replace(/^(?:are|were)\b/, 'is').replace(/^walk(?:ed)? together$/, 'walk in').replace(/^(\w+)/, v => /^(is|has)$/.test(v) ? v : third(baseOf(v) || v));
          for (const nm of [two[1], two[2]]) { const d = readDirectionLoose(nm + ' ' + one); if (d) both.push(Object.assign(d, d.type === 'move' ? { together: true } : {})); } }
        if (both.length) { both.forEach(addDir); return; } }
      const d = readDirectionLoose(sA);
      if (d) { addDir(d); return; } }
    // a text message, shown on a phone screen: "Riya (text): कहाँ हो?" or "Riya texts: ..."
    // ...or inside a mobile game's chat, over the game itself: "Sana (game): Tum achha khelte ho!"
    let msg = false; const tx = sS.match(/^([A-Za-z\u0900-\u097F][A-Za-z\u0900-\u097F.]{0,15})\s*(?:\((text|message|msg|sms|chat|game|game chat|in game|in-game|gaming)\)|\s+(?:texts|messages))\s*[:：]\s*(\S.*)$/i);
    if (tx) { msg = /^(game|game chat|in game|in-game|gaming)$/i.test(tx[2] || '') ? 'game' : true; tx.splice(2, 1); }
    let who = null, body = s;
    const sp = tx ? [s, tx[1], tx[2]] : sS.match(/^([A-Za-zऀ-ॿ][A-Za-zऀ-ॿ.]{0,15})\s*[:：]\s*(\S.*)$/);
    if (sp) { who = sp[1]; body = sp[2]; }
    let rom = null; const bar = body.indexOf('|');
    if (bar > 0) { rom = body.slice(bar + 1).trim(); body = body.slice(0, bar).trim(); }
    const say = body.replace(/^["“]|["”]$/g, '').trim();
    if (!say) return;
    if (who && /^(narrator|नैरेटर)$/i.test(who)) who = null;
    if (who) who = meet(who);
    // Hindi typed in English letters is turned into Hindi letters for the voice; the caption keeps what was typed
    const voiceText = !DEV.test(say) && /[a-z]/i.test(say) && typeof Story.toDevanagari === 'function' && Story.hinglish !== false ? Story.toDevanagari(say) : say;
    // sounds in square brackets ([laughter], [sigh]) are for the voice only: the caption never shows them
    const shown = say.replace(/\s*\[[^\]]*\]\s*/g, ' ').trim() || say;
    const line = { who, dev: voiceText, typed: say, rom: rom || (DEV.test(shown) ? translit(shown) : shown), h: hash(voiceText), row, mood: moodOf(voiceText), msg };
    cur.lines.push(line); cur.script.push({ kind: 'line', line, row });
  });
  story.scenes = story.scenes.filter(sc => sc.script.length);
  return story;
}

// ---------------- the film plan ----------------
// cast: { name: { voice, look } }, narrator: { voice, as }, durs: { "<voice>:<hash>": seconds }, format: 'long' | 'short'
function buildFilm(story, opt) {
  opt = opt || {}; const durs = opt.durs || {}, cfg = opt.cast || {}, nar = opt.narrator || {};
  const counts = {}, people = {};
  story.cast.forEach(name => { const kd = kindOf(name), g = kd.kid ? (kd.female ? 'kf' : 'km') : kd.elder ? (kd.female ? 'ef' : 'em') : kd.female ? 'f' : 'm';
    const i = (cfg[name] && cfg[name].look != null) ? cfg[name].look : (counts[g] = (counts[g] || 0) + 1) - 1;
    let look = kd.animal ? { animal: kd.animal, jeans: '#000', shoe: '#000' } : lookFor(kd, i); if (kd.baby) look = Object.assign({}, look, { baby: true, small: true }); if (kd.bx || kd.by) look = Object.assign({}, look, { bx: kd.bx || 1, by: kd.by || 1 }); if (kd.animal) {} else if (kd.outfit && kd.outfit.garment) look = dress(look, kd.outfit.garment, kd.outfit.colour); else if (kd.outfit && kd.outfit.colour) { look = Object.assign({}, look, { top: kd.outfit.colour, top2: tone(kd.outfit.colour, .9) }); }
    people[name] = { name, kind: kd, look, lookIndex: i, voice: (cfg[name] && cfg[name].voice) || null }; });
  // twins look the same: "twin of Riya" copies Riya, and two people marked twins share the first one's look
  story.cast.forEach(name => { const kd = people[name].kind; if (!kd.twin) return; const of = typeof kd.twin === 'string' ? story.cast.find(n => n.toLowerCase() === kd.twin) : story.cast.find(n => n !== name && people[n].kind.twin === true && people[n].kind.female === kd.female);
    if (of && of !== name && story.cast.indexOf(of) < story.cast.indexOf(name) || (of && typeof kd.twin === 'string')) people[name].look = people[of].look; });
  const find = raw => raw ? story.cast.find(n => n.toLowerCase() === String(raw).toLowerCase()) || null : null;
  // the storyteller is one of the cast when the story is told by "main"
  let hero = nar.as && people[nar.as] ? nar.as : null;
  const human = n => !people[n].kind.animal;
  if (!hero) hero = story.cast.find(n => human(n) && !people[n].kind.female && !people[n].kind.elder && !people[n].kind.kid && !people[n].kind.role) || story.cast.find(n => human(n) && !people[n].kind.female && !people[n].kind.elder && !people[n].kind.kid) || story.cast.find(human) || story.cast[0] || null;
  const short = opt.format === 'short';
  const film = { title: story.title || 'Untitled', format: short ? 'short' : 'long', scenes: [], people, hero, narratorVoice: nar.voice || (hero && people[hero].voice) || null, lines: [] };
  let t = story.title ? 2.8 : .4; film.titleEnd = story.title ? 2.6 : 0;
  const outfit = {}, worn = {}, callWith = {};       // clothes and worn things stay on from scene to scene
  const named = (l, n) => new RegExp('(^|[^A-Za-zऀ-ॿ])' + n + '([^A-Za-zऀ-ॿ]|$)', 'i').test(l.dev);
  story.scenes.forEach((sc, si, all) => { const nx = all[si + 1]; if (!nx || !sc.script.some(e => e.kind !== 'card' && e.kind !== 'journey')) return;
    while (sc.script.length && (sc.script[sc.script.length - 1].kind === 'card' || sc.script[sc.script.length - 1].kind === 'journey')) nx.script.unshift(sc.script.pop()); });
  story.scenes.forEach((sc, si) => {
    const s0 = t; t += .55;
    const here = []; const add = n => { if (n && people[n] && !here.includes(n)) here.push(n); };
    // someone who only sends text messages in a scene is somewhere else: their words come on the phone, they do not walk in
    const there = new Set(); sc.script.forEach(e => { if (e.kind === 'line' && e.line.who && !e.line.msg) there.add(e.line.who); if (e.kind === 'dir') { there.add(e.dir.who); there.add(find(e.dir.to)); } });
    const away = new Set(sc.lines.filter(l => l.msg && l.who && !there.has(l.who)).map(l => l.who));
    sc.script.forEach(e => { if (e.kind === 'line') { if (!away.has(e.line.who)) add(e.line.who); } else if (e.kind === 'dir' && e.dir.type !== 'cam' && e.dir.type !== 'phone') { add(e.dir.who); add(find(e.dir.to)); } else if (e.kind === 'dir') add(e.dir.who); });
    sc.lines.forEach(l => { if (!l.who) story.cast.forEach(n => { if (named(l, n) && !away.has(n)) add(n); }); });
    // the storyteller is a voice: on screen only in a scene they are part of, or one with nobody else in it (never just for telling)
    if (hero) { const j = here.indexOf(hero); if (j >= 0) { here.splice(j, 1); here.unshift(hero); } else if (!here.length) here.unshift(hero); }
    const P = PLACES[sc.set] || {};
    const out = { i: si, set: sc.set, mood: sc.mood, tag: sc.tag, row: sc.row, s0, here: here.slice(0, 7), lines: [], dirs: [], looks: {}, seat: P.seat || 'chair', pic: P.pic || null };
    let beat = null;
    sc.script.forEach(e => {
      if (e.kind === 'line') { const l = e.line, voice = l.who ? (people[l.who] && people[l.who].voice) : film.narratorVoice, key = (voice || 'none') + ':' + l.h, d = durs[key];
        const a = t, b = t + (d || estimate(l.dev));
        const line = { who: l.who, dev: l.dev, rom: l.rom, a, b, key, voice, voiced: !!d, mood: l.mood, row: l.row, scene: si, n: film.lines.length, msg: !!l.msg, game: l.msg === 'game' };
        if (l.msg && l.who) out.dirs.push({ who: l.who, type: 'hold', prop: 'phone', at: out.lines.length, texting: true });
        out.lines.push(line); film.lines.push(line); t = b + (l.who ? .3 : .38) + (l.mood.soft ? .25 : 0); beat = null; }
      else if (e.kind === 'card') { out.lines.push({ beat: true, card: e.text, who: null, rom: '', a: t, b: t + 2.3, voiced: true, mood: {}, row: e.row, scene: si }); t += 2.5; beat = null; }
      else if (e.kind === 'journey') { // the vehicle on the map: whatever someone rides next in the story, or rode last
        const rides = sc2 => (sc2.dirs || []).filter(d => d.ride && d.prop && d.prop !== 'jhoola').map(d => d.prop);
        const ride = story.scenes.slice(si).map(rides).flat()[0] || story.scenes.slice(0, si).map(rides).flat().pop() || null;
        out.lines.push({ beat: true, journey: Object.assign({ ride }, e.journey), who: null, rom: '', a: t, b: t + 3.6, voiced: true, mood: {}, row: e.row, scene: si }); t += 3.8; beat = null; }
      else { const d = Object.assign({}, e.dir); if (d.to && d.to !== 'away' && d.to !== 'camera') d.to = find(d.to) || d.to;
        if (d.type === 'phone' && d.on) out.dirs.push({ who: d.who, type: 'hold', prop: 'phone', at: out.lines.length });
        if (d.type === 'phone' && !d.on) out.dirs.push({ who: d.who, type: 'hold', prop: 'nothing', at: out.lines.length });
        // the person called picks up too, and puts the phone down when the call ends
        if (d.type === 'phone' && d.on && d.to && people[d.to]) { callWith[d.who] = d.to; out.dirs.push({ who: d.to, type: 'hold', prop: 'phone', at: out.lines.length }, { who: d.to, type: 'phone', on: true, to: d.who, at: out.lines.length }); }
        if (d.type === 'phone' && !d.on && callWith[d.who]) { const o2 = callWith[d.who]; delete callWith[d.who]; out.dirs.push({ who: o2, type: 'hold', prop: 'nothing', at: out.lines.length }, { who: o2, type: 'phone', on: false, at: out.lines.length }); }
        const timed = d.type === 'pose' || d.type === 'move' || d.type === 'act' || (d.type === 'hold' && d.ride) || (d.type === 'drop' && RIDE[d.prop]);
        // each direction line is its own moment; the two halves of "Riya and Aman ..." share one line, so they happen together
        if (timed) { if (!beat || beat.row !== e.row) { beat = { beat: true, who: null, rom: '', a: t, b: t, voiced: true, mood: {}, row: e.row, scene: si }; out.lines.push(beat); }
          d.at = out.lines.indexOf(beat); const slow = out.dirs.some(q => q.type === 'cam' && q.shot === 'slow' && q.at === d.at) ? 2.4 : 1;
          const dur = slow * (d.type === 'move' ? (d.run ? (d.to ? 1.3 : TAKES.run) : TAKES[d.move]) : d.type === 'hold' ? 1.8 : d.type === 'drop' ? 1 : TAKES[d.pose || d.act] || 1.2);
          beat.b = Math.max(beat.b, beat.a + dur); t = beat.b + .2;
          if (d.act === 'give') { out.dirs.push({ who: d.who, type: 'hold', prop: d.prop, at: Math.max(0, d.at - 1), soft: true }); out.dirs.push({ who: d.who, type: 'hold', prop: 'nothing', at: d.at + 1 }); if (people[d.to]) out.dirs.push({ who: d.to, type: 'hold', prop: d.prop, at: d.at + 1 }); } }
        // what comes with an action ("flies a kite" brings the kite) belongs to that action's moment, not the next one
        else d.at = beat && beat.row === e.row && out.lines.includes(beat) ? out.lines.indexOf(beat) : out.lines.length;
        out.dirs.push(d); }
    });
    out.dirs.forEach(d => { d.at = Math.min(d.at, Math.max(0, out.lines.length - 1)); });
    // clothes: from the scene that asks for them, onwards
    out.dirs.forEach(d => { if (d.type === 'outfit') outfit[d.who] = { garment: d.garment || (outfit[d.who] || {}).garment, colour: d.colour || null };
      if (d.type === 'bare') { delete outfit[d.who]; worn[d.who] = {}; }
      if (d.type === 'hold' && d.prop && THINGS[d.prop] && THINGS[d.prop].wear) (worn[d.who] = worn[d.who] || {})[d.prop] = 1;
      if (d.type === 'drop' && worn[d.who]) delete worn[d.who][d.prop]; });
    out.here.forEach(n => { if (outfit[n]) out.looks[n] = dress(people[n].look, outfit[n].garment, outfit[n].colour);
      for (const k in worn[n] || {}) if (!out.dirs.some(d => d.who === n && d.prop === k)) out.dirs.push({ who: n, type: 'hold', prop: k, at: 0, carried: true }); });
    // who walks in by themselves, and what the telling puts in someone's hands
    const directed = n => out.dirs.some(d => d.who === n && (d.type === 'move' || d.type === 'pose'));
    let pending = out.here.filter(n => n !== hero && !directed(n));
    out.lines.forEach((l, j) => { if (l.beat) return; if (l.who) { pending = pending.filter(n => n !== l.who); return; }
      let n = pending.find(x => named(l, x)); if (!n && (ARRIVE.test(l.dev) || POINTS.test(l.dev))) n = pending[0];
      const first = !out.lines.slice(0, j).some(x => !x.beat);
      if (n) { if (!first || ARRIVE.test(l.dev)) out.dirs.push({ who: n, type: 'move', move: 'in', at: j, auto: true }); pending = pending.filter(x => x !== n); }
      const thing = thingIn(l.dev); if (!thing) return;
      const comer = n && out.dirs.some(d => d.auto && d.who === n && d.at === j) ? n : null;
      const other = comer || (POINTS.test(l.dev) || ARRIVE.test(l.dev) ? out.here.find(x => x !== hero && !out.dirs.some(d => d.who === x && d.type === 'move' && d.move === 'in' && d.at > j)) : null);
      const who = other || (HOLDING.test(l.dev) && /(मैं|मैंने|मेरे)/.test(l.dev) ? hero : null);
      if (who && !out.dirs.some(d => d.who === who && d.type === 'hold' && !d.carried)) out.dirs.push({ who, type: 'hold', prop: thing, at: j, guessed: true }); });
    out.dirs.forEach(d => { if (d.type === 'hold' && d.prop && THINGS[d.prop] && THINGS[d.prop].pic) d.pic = THINGS[d.prop].pic; });
    out.holds = out.dirs;      // the older name, still read by the studio page
    t += .35; out.s1 = t; film.scenes.push(out);
  });
  film.endStart = t; film.DURATION = t + (film.scenes.length ? (short ? 3 : 6) : 0);
  return film;
}

G.Story = { ENGINE, RIDE, parseStory, buildFilm, translit, estimate, hash, nameKind, kindOf, kindFromType, typeWordOf, TYPES, lookFor, dress, LOOKS, MOODS, AIR, FEELINGS, COLOURS, GARMENTS, TAKES, place, thing, places: PLACES, things: THINGS };
})(typeof window !== 'undefined' ? window : globalThis);
