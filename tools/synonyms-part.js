// ---------------- other ways of saying the same thing ----------------
// Every place and thing gets these extra words when it registers, whichever library file it comes from.
const PLACE_SYN = {
  terrace: ['chhath', 'chat', 'roof top', 'rooftop terrace', 'top floor', 'upar chhat', 'chhat pe', 'chhat par', 'terrace garden', 'छत पर'],
  busstop: ['bus station', 'bus shelter', 'bus depot', 'bus adda', 'bus ka stop', 'bus stand pe', 'stop', 'बस स्टैंड', 'बस अड्डा'],
  cafe: ['café', 'coffee house', 'coffee bar', 'coffee place', 'cafeteria', 'canteen mein', 'college canteen', 'office canteen', 'tea house', 'bakery', 'cake shop', 'starbucks', 'ccd', 'cafe coffee day', 'कैफे', 'कॉफ़ी हाउस'],
  room: ['house', 'home', 'my house', 'his house', 'her house', 'their house', 'flat', 'apartment', 'apartment flat', 'bungalow', 'bangla', 'kothi', 'haveli', 'makaan', 'makan', 'ghar pe', 'ghar par', 'ghar mein', 'living area', 'lounge',
    'sitting room', 'baithak', 'front room', 'family room', 'hall room', 'residence', 'mansion', 'मकान', 'घर पर', 'घर में', 'बैठक', 'हवेली', 'कोठी', 'फ़्लैट'],
  kitchen: ['rasoighar', 'rasoi ghar', 'cooking area', 'pantry', 'kitchen mein', 'रसोईघर', 'रसोई में'],
  street: ['road', 'sadak', 'raasta', 'rasta', 'lane', 'galli', 'gully', 'alley', 'colony', 'mohalla', 'neighbourhood', 'neighborhood', 'footpath', 'sidewalk', 'shops', 'shopping street', 'main road', 'chowraha', 'crossing',
    'सड़क पर', 'रास्ता', 'मोहल्ला', 'कॉलोनी', 'चौराहा'],
  college: ['university', 'uni', 'campus', 'college campus', 'varsity', 'institute', 'iit', 'engineering college', 'college corridor', 'hallway', 'vishwavidyalaya', 'विश्वविद्यालय', 'कैंपस', 'यूनिवर्सिटी'],
  park: ['public park', 'city park', 'udyan', 'company bagh', 'lawn garden', 'park bench', 'picnic spot', 'picnic', 'उद्यान'],
  bedroom: ['bed', 'sleeping room', 'master bedroom', 'my room', 'apna kamra', 'kamra', 'room mein', 'shayankaksh'],
  dining: ['dining hall', 'dinner', 'breakfast table', 'lunch table', 'khana khane', 'खाना'],
  office: ['work', 'corporate office', 'workstation', 'desk', 'it company', 'cubicle', 'conference room', 'meeting room', 'boardroom', 'board room', 'interview', 'interview room', 'naukri', 'job', 'मीटिंग रूम', 'काम'],
  classroom: ['school class', 'lecture hall', 'lecture room', 'tuition', 'tuition class', 'coaching', 'coaching class', 'coaching centre', 'exam hall', 'exam', 'examination hall', 'pariksha', 'परीक्षा', 'कोचिंग', 'ट्यूशन'],
  library: ['book shop', 'bookshop', 'bookstore', 'book store', 'study room', 'kitabon ki dukaan', 'किताबों की दुकान'],
  hospital: ['dispensary', 'doctor ka clinic', 'doctors clinic', 'medical', 'icu', 'emergency', 'operation theatre', 'nursing', 'dawakhana', 'दवाखाना'],
  restaurant: ['restaurent', 'restraunt', 'restorant', 'diner', 'eatery', 'hotel restaurant', 'food court', 'buffet', 'candle light dinner', 'dinner restaurant', 'bhojanalaya', 'भोजनालय'],
  clothshop: ['shop', 'store', 'dukaan', 'dukan', 'garment store', 'saree shop', 'tailor', 'darzi', 'trial room', 'दुकान', 'दर्ज़ी'],
  supermarket: ['grocery shop', 'kirana shop', 'kirane ki dukaan', 'general store', 'shopping mall store', 'big bazaar', 'dmart', 'd mart', 'reliance fresh'],
  wedding: ['shaadi hall', 'wedding venue', 'wedding stage', 'sangeet', 'mehendi', 'mehndi', 'haldi', 'pheras', 'phere', 'saat phere', 'engagement', 'sagai', 'ring ceremony', 'roka', 'संगीत', 'मेहंदी', 'हल्दी', 'सगाई', 'फेरे'],
  train: ['train ke andar', 'inside train', 'train compartment', 'compartment', 'railway coach', 'sleeper coach', 'ac coach', 'local train', 'train journey', 'train ka safar', 'ट्रेन में'],
  bus: ['inside the bus', 'in the bus', 'bus ride', 'bus journey', 'school bus', 'college bus', 'volvo'],
  hostel: ['hostel room', 'paying guest', 'rented room', 'kiraye ka kamra', 'room mate', 'roommate'],
  gym: ['fitness', 'exercise', 'workout room', 'kasrat'],
  cinema: ['movies', 'movie', 'film', 'picture', 'pvr', 'inox', 'film dekhne', 'फ़िल्म', 'पिक्चर'],
  police: ['police thana', 'kotwali', 'prison', 'jail mein', 'हवालात', 'कोतवाली'],
  bank: ['bank branch', 'cash counter', 'atm machine', 'bank ki line'],
  airport: ['flight', 'plane', 'aeroplane', 'airplane', 'check in', 'boarding', 'departure lounge', 'hawaijahaz', 'hawai jahaz', 'हवाई जहाज़', 'फ़्लाइट'],
  hotel: ['hotel room', 'room service', 'guest house', 'dharamshala', 'lodge room', 'motel', 'inn', 'धर्मशाला'],
  party: ['birthday celebration', 'anniversary', 'anniversary party', 'farewell', 'farewell party', 'welcome party', 'kitty party', 'get together', 'celebration party', 'new year party', 'surprise party', 'सालगिरह'],
  balcony: ['verandah', 'veranda', 'varanda', 'baramda', 'baramada', 'gallery', 'window side', 'बरामदा'],
  beach: ['ocean', 'sea beach', 'coast', 'shore', 'sand', 'goa', 'juhu', 'marine drive', 'sagar', 'सागर', 'तट'],
  mountains: ['mountain top', 'hill top', 'hilltop', 'valley', 'ghati', 'trek', 'trekking', 'parvat', 'पर्वत', 'घाटी'],
  lakeside: ['pond', 'lake side', 'lake shore', 'boat ride', 'sarovar', 'सरोवर'],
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
  desert: ['sand dunes', 'camel', 'oont', 'jaisalmer', 'jaipur', 'palace', 'mahal', 'durg', 'महल', 'दुर्ग'],
  snowtown: ['snow', 'snowy hills', 'hill station town', 'kashmir', 'gulmarg', 'darjeeling', 'nainital', 'मनाली में', 'कश्मीर'],
};
const THING_SYN = {
  umbrella: ['chhata', 'chhaata', 'chata', 'brolly', 'छाता'],
  cup: ['mug', 'kulhad', 'kullad', 'cutting chai', 'cup of tea', 'cup of chai', 'cup of coffee', 'tea cup', 'teacup', 'coffee mug', 'chai ka cup', 'chai ka glass', 'pyala', 'pyaala'],
  phone: ['cellphone', 'cell phone', 'smartphone', 'smart phone', 'iphone', 'mobile phone', 'handphone', 'fone', 'phone call'],
  book: ['novel', 'textbook', 'story book', 'storybook', 'copy', 'kitaabein', 'kitabein', 'pustak'],
  newspaper: ['news paper', 'akhbar', 'times of india', 'daily paper', 'magazine'],
  flower: ['flowers', 'red rose', 'roses', 'gulab', 'lily', 'tulip', 'sunflower', 'marigold', 'genda', 'phool', 'phul'],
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
function nearest(w, list) { if (w.length < 4) return null; const max = w.length >= 8 ? 2 : 1; let best = null, bd = max + 1;
  for (const [x, key] of list) { if (x.includes(' ') || Math.abs(x.length - w.length) > max) continue; const d = editDistance(w, x, max); if (d < bd) { bd = d; best = key; } }
  return best; }
