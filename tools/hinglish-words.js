// The hand list for the Hinglish converter: common words with the spelling Hindi uses, and the English words Hindi speakers say.
// These win over anything learned from the scripts. Several spellings of one word are listed, because people type them all.
const W = {};
const add = (dev, ...roms) => roms.forEach(r => { W[r] = dev; });
// ---- small words
add('मैं', 'main', 'mai', 'mein_i'); add('में', 'mein', 'me', 'mei', 'mai_in'); add('है', 'hai', 'he', 'h'); add('हैं', 'hain', 'hai_n', 'hein'); add('हूँ', 'hoon', 'hu', 'hun', 'hoo', 'hu_n');
add('हो', 'ho'); add('था', 'tha'); add('थी', 'thi'); add('थे', 'the'); add('थीं', 'thin'); add('तो', 'to', 'toh'); add('भी', 'bhi', 'bhee'); add('ही', 'hi', 'hee');
add('नहीं', 'nahi', 'nahin', 'nai', 'nhi', 'nahee', 'nehi'); add('ना', 'na'); add('न', 'n'); add('हाँ', 'haan', 'han', 'ha', 'haa'); add('जी', 'ji', 'jee'); add('क्या', 'kya', 'kyaa', 'kiya_q');
add('क्यों', 'kyun', 'kyu', 'kyon', 'kyoon'); add('कैसे', 'kaise', 'kese', 'kaisey', 'kasei'); add('कैसा', 'kaisa', 'kesa'); add('कैसी', 'kaisi', 'kesi'); add('कब', 'kab'); add('कहाँ', 'kahan', 'kahaan');
add('यहाँ', 'yahan', 'yaha', 'yahaan'); add('वहाँ', 'wahan', 'waha', 'vahan', 'wahaan'); add('कौन', 'kaun', 'kon', 'koun'); add('कितना', 'kitna'); add('कितनी', 'kitni'); add('कितने', 'kitne');
add('और', 'aur', 'or', 'aor'); add('पर', 'par', 'pe'); add('पे', 'pey'); add('से', 'se', 'say'); add('को', 'ko'); add('का', 'ka'); add('की', 'ki', 'kee'); add('के', 'ke', 'kay'); add('कि', 'ki_that');
add('ने', 'ne'); add('तक', 'tak'); add('लिए', 'liye', 'liya_for', 'lie'); add('साथ', 'saath', 'sath'); add('बिना', 'bina'); add('बाद', 'baad', 'bad'); add('पहले', 'pehle', 'pahle', 'pehley');
add('अब', 'ab'); add('जब', 'jab'); add('तब', 'tab'); add('सब', 'sab'); add('कभी', 'kabhi', 'kabhee'); add('अभी', 'abhi', 'abhee'); add('फिर', 'phir', 'fir'); add('बस', 'bas'); add('सिर्फ़', 'sirf');
add('बहुत', 'bahut', 'bohot', 'bhot', 'bahot', 'bohat'); add('थोड़ा', 'thoda', 'thora'); add('थोड़ी', 'thodi', 'thori'); add('ज़्यादा', 'zyada', 'jyada', 'zyaada', 'jada'); add('कम', 'kam');
add('कुछ', 'kuch', 'kuchh', 'kuchch'); add('कोई', 'koi'); add('एक', 'ek'); add('दो', 'do'); add('तीन', 'teen'); add('चार', 'char', 'chaar'); add('पाँच', 'paanch', 'panch'); add('दस', 'das'); add('सौ', 'sau');
add('हर', 'har'); add('सारा', 'saara', 'sara'); add('सारी', 'saari', 'sari'); add('सारे', 'saare', 'sare'); add('पूरा', 'poora', 'pura'); add('पूरी', 'poori', 'puri'); add('अपना', 'apna'); add('अपनी', 'apni'); add('अपने', 'apne');
add('वो', 'wo', 'woh', 'vo', 'voh'); add('ये', 'ye', 'yeh', 'yah'); add('यह', 'yah_'); add('इस', 'is'); add('उस', 'us'); add('इसे', 'ise'); add('उसे', 'use', 'usey'); add('इसका', 'iska'); add('उसका', 'uska'); add('उसकी', 'uski');
add('उसके', 'uske'); add('इसकी', 'iski'); add('इसके', 'iske'); add('उसने', 'usne'); add('इसने', 'isne'); add('उन्होंने', 'unhone', 'unhonne'); add('उन्हें', 'unhe', 'unhein'); add('उनका', 'unka'); add('उनकी', 'unki'); add('उनके', 'unke');
add('मुझे', 'mujhe', 'mujhey', 'muje'); add('मुझसे', 'mujhse'); add('मेरा', 'mera'); add('मेरी', 'meri'); add('मेरे', 'mere'); add('मैंने', 'maine', 'mene', 'meine'); add('हम', 'hum', 'ham'); add('हमें', 'hume', 'humein', 'hamein');
add('हमारा', 'hamara', 'humara'); add('हमारी', 'hamari', 'humari'); add('हमारे', 'hamare', 'humare'); add('तुम', 'tum'); add('तुम्हें', 'tumhe', 'tumhein'); add('तुम्हारा', 'tumhara'); add('तुम्हारी', 'tumhari'); add('तुम्हारे', 'tumhare');
add('तू', 'tu', 'too'); add('तुझे', 'tujhe'); add('तेरा', 'tera'); add('तेरी', 'teri'); add('तेरे', 'tere'); add('आप', 'aap', 'ap'); add('आपका', 'aapka'); add('आपकी', 'aapki'); add('आपके', 'aapke'); add('आपको', 'aapko');
add('दोनों', 'dono', 'donon', 'dono_n'); add('सच', 'sach'); add('झूठ', 'jhooth', 'jhoot'); add('अच्छा', 'achha', 'accha', 'acha', 'achchha'); add('अच्छी', 'achhi', 'acchi', 'achi'); add('अच्छे', 'achhe', 'acche', 'ache');
add('बुरा', 'bura'); add('बड़ा', 'bada', 'bara'); add('बड़ी', 'badi', 'bari'); add('बड़े', 'bade', 'bare'); add('छोटा', 'chhota', 'chota'); add('छोटी', 'chhoti', 'choti'); add('छोटे', 'chhote', 'chote');
add('नया', 'naya'); add('नई', 'nayi', 'nai_new'); add('नए', 'naye'); add('पुराना', 'purana'); add('पुरानी', 'purani'); add('सुंदर', 'sundar'); add('प्यारा', 'pyaara', 'pyara'); add('प्यारी', 'pyaari', 'pyari');
add('ठीक', 'theek', 'thik', 'thick_'); add('सही', 'sahi'); add('ग़लत', 'galat', 'ghalat'); add('ज़रूर', 'zaroor', 'jarur', 'zarur'); add('शायद', 'shayad'); add('बिल्कुल', 'bilkul'); add('सचमुच', 'sachmuch');
add('जल्दी', 'jaldi'); add('धीरे', 'dheere', 'dhire'); add('आज', 'aaj', 'aj'); add('कल', 'kal'); add('परसों', 'parson', 'parso'); add('रोज़', 'roz', 'roj'); add('हमेशा', 'hamesha', 'humesha'); add('अचानक', 'achanak');
add('सुबह', 'subah', 'subha'); add('शाम', 'shaam', 'sham'); add('रात', 'raat', 'rat'); add('दिन', 'din'); add('साल', 'saal', 'sal'); add('महीने', 'mahine'); add('हफ़्ते', 'hafte'); add('घंटे', 'ghante'); add('पल', 'pal'); add('वक़्त', 'waqt', 'vakt', 'waqat');
add('यार', 'yaar', 'yar'); add('अरे', 'arey', 'are', 'arre'); add('वाह', 'waah', 'wah', 'vah'); add('हाय', 'haye', 'hay'); add('उफ़', 'uff', 'uf'); add('चलो', 'chalo'); add('सुनो', 'suno'); add('देखो', 'dekho'); add('बोलो', 'bolo');
add('ख़राब', 'kharab', 'kharaab'); add('ख़याल', 'khayal', 'khayaal', 'khyal'); add('ख़त', 'khat'); add('ख़बर', 'khabar'); add('ख़ास', 'khaas', 'khas'); add('ख़त्म', 'khatam', 'khatm'); add('ज़रा', 'zara', 'jara');
add('दूर', 'door', 'dur'); add('सिर', 'sir_head'); add('जाएँगे', 'jayenge', 'jaayenge', 'jaenge'); add('जाएगा', 'jayega', 'jaayega'); add('जाएगी', 'jayegi', 'jaayegi'); add('रुपये', 'rupaye', 'rupye', 'rupees');
add('चुपचाप', 'chupchaap', 'chupchap'); add('खड़ा', 'khada', 'khara'); add('खड़ी', 'khadi', 'khari'); add('खड़े', 'khade', 'khare'); add('घड़ी', 'ghadi'); add('घंटी', 'ghanti'); add('छुट्टी', 'chhutti', 'chutti'); add('चिट्ठी', 'chitthi');
add('मुस्कुराकर', 'muskurakar'); add('मुस्कुराई', 'muskurayi', 'muskurai'); add('मुस्कुराया', 'muskuraya'); add('समझाते', 'samjhate'); add('सुनाओ', 'sunao'); add('बहाना', 'bahana'); add('दुपट्टा', 'dupatta'); add('पच्चीस', 'pachees', 'pachis');
add('पढ़', 'padh'); add('खाया', 'khaya'); add('उठाई', 'uthayi', 'uthai'); add('निचोड़ा', 'nichoda'); add('पकड़', 'pakad'); add('पकड़ा', 'pakda'); add('पकड़ी', 'pakdi'); add('लिफ़ाफ़े', 'lifafe'); add('लिफ़ाफ़ा', 'lifafa');
add('तुमसे', 'tumse'); add('हमसे', 'humse', 'hamse'); add('उससे', 'usse'); add('किससे', 'kisse_from'); add('जिससे', 'jisse'); add('सँभाल', 'sambhal', 'sambhaal'); add('संभालो', 'sambhalo');
add('आऊँगा', 'aaunga', 'aunga'); add('आऊँगी', 'aaungi', 'aungi'); add('जाऊँगा', 'jaunga', 'jaaunga'); add('जाऊँगी', 'jaungi', 'jaaungi'); add('रुपए', 'rupaye_'); add('ग्यारह', 'gyarah', 'gyaarah');
add('बारह', 'barah', 'baarah'); add('बीस', 'bees'); add('पच्चीस', 'pachchees'); add('तीस', 'tees'); add('बत्तीस', 'battees', 'batees'); add('छत्तीस', 'chhattees', 'chhatis'); add('चालीस', 'chaalees', 'chalis'); add('पचास', 'pachaas', 'pachas');
add('साठ', 'saath_60'); add('सत्तर', 'sattar'); add('अस्सी', 'assi'); add('नब्बे', 'nabbe'); add('हज़ार', 'hazaar', 'hazar'); add('लाख', 'laakh', 'lakh'); add('छः', 'chhah', 'chhe'); add('सात', 'saat'); add('आठ', 'aath'); add('नौ', 'nau');
add('छोड़', 'chhod', 'chhor'); add('पेड़', 'ped'); add('धड़क', 'dhadak'); add('अदरक', 'adrak'); add('टपरी', 'tapri'); add('कटिंग', 'cutting'); add('अलमारी', 'almari', 'almaari'); add('पहचाना', 'pehchana', 'pahchana');
add('हिलाया', 'hilaya'); add('चुराया', 'churaya'); add('इमली', 'imli'); add('कुंडली', 'kundli'); add('ट्यूशन', 'tuition'); add('गुज़रता', 'guzarta'); add('बूझकर', 'boojhkar', 'boojh kar', 'bujhkar');
// ---- people and things
add('मम्मी', 'mummy', 'mummi', 'mumma', 'mom'); add('पापा', 'papa', 'paapa', 'dad'); add('माँ', 'maa', 'ma', 'maan'); add('दादी', 'dadi', 'daadi'); add('दादा', 'dada', 'daada'); add('नानी', 'nani', 'naani'); add('नाना', 'nana', 'naana');
add('भैया', 'bhaiya', 'bhaiyya'); add('भाई', 'bhai'); add('दीदी', 'didi', 'deedee'); add('बहन', 'behen', 'bahan'); add('बेटा', 'beta'); add('बेटी', 'beti'); add('दोस्त', 'dost'); add('लड़का', 'ladka', 'larka'); add('लड़की', 'ladki', 'larki');
add('लड़के', 'ladke'); add('लड़कियाँ', 'ladkiyan', 'ladkiyaan'); add('आदमी', 'aadmi'); add('औरत', 'aurat'); add('लोग', 'log'); add('अंकल', 'uncle'); add('आंटी', 'aunty', 'auntie', 'anti'); add('पति', 'pati'); add('पत्नी', 'patni');
add('दिल', 'dil'); add('प्यार', 'pyaar', 'pyar'); add('मोहब्बत', 'mohabbat', 'muhabbat'); add('इश्क़', 'ishq'); add('याद', 'yaad', 'yad'); add('ख़्वाब', 'khwab', 'khwaab'); add('सपना', 'sapna'); add('ज़िंदगी', 'zindagi', 'jindagi');
add('दुनिया', 'duniya'); add('घर', 'ghar'); add('कमरा', 'kamra'); add('दरवाज़ा', 'darwaza', 'darwaja'); add('छत', 'chhat', 'chat_roof'); add('गली', 'gali'); add('शहर', 'sheher', 'shahar'); add('गाँव', 'gaon', 'gaanv');
add('बारिश', 'baarish', 'barish'); add('छतरी', 'chhatri', 'chatri'); add('चाय', 'chai', 'chaay'); add('पानी', 'paani', 'pani'); add('खाना', 'khana', 'khaana'); add('शादी', 'shaadi', 'shadi'); add('रिश्ता', 'rishta'); add('रिश्ते', 'rishte');
add('बात', 'baat', 'bat_talk'); add('बातें', 'baatein', 'baaten'); add('नाम', 'naam', 'nam'); add('काम', 'kaam', 'kam_work'); add('पैसे', 'paise'); add('किताब', 'kitaab', 'kitab'); add('किताबें', 'kitabein', 'kitaabein', 'kitaben');
add('आँखें', 'aankhein', 'ankhen'); add('हाथ', 'haath', 'hath'); add('चेहरा', 'chehra'); add('मुस्कान', 'muskaan', 'muskan'); add('आँसू', 'aansu', 'ansu'); add('ख़ुशी', 'khushi'); add('ग़म', 'gham'); add('डर', 'dar', 'darr');
add('ख़ुश', 'khush'); add('उदास', 'udaas', 'udas'); add('नाराज़', 'naraaz', 'naraz'); add('गुस्सा', 'gussa'); add('परेशान', 'pareshan'); add('अकेला', 'akela'); add('अकेली', 'akeli'); add('अजीब', 'ajeeb', 'ajib'); add('अनजान', 'anjaan', 'anjan');
add('मुलाक़ात', 'mulaqat', 'mulakat'); add('इंतज़ार', 'intezaar', 'intzaar', 'intezar'); add('कहानी', 'kahani', 'kahaani'); add('सफ़ेद', 'safed', 'safaid'); add('कुर्ता', 'kurta'); add('कुर्ते', 'kurte'); add('साड़ी', 'saree', 'saadi_dress');
add('लाल', 'laal', 'lal'); add('नीला', 'neela', 'nila'); add('नीली', 'neeli', 'nili'); add('पीला', 'peela', 'pila'); add('हरा', 'hara'); add('काला', 'kaala', 'kala'); add('गुलाबी', 'gulabi');
// ---- doing words (the forms people use most)
const verb = (stemDev, stemRom, ...alts) => { const forms = [['ना', 'na'], ['ने', 'ne'], ['नी', 'ni'], ['ता', 'ta'], ['ती', 'ti'], ['ते', 'te'], ['ा', 'a'], ['ी', 'i'], ['े', 'e'], ['ो', 'o'], ['ूँगा', 'unga'], ['ूँगी', 'ungi'], ['ेंगे', 'enge'], ['ेगा', 'ega'], ['ेगी', 'egi'], ['कर', 'kar'], ['िए', 'iye'], ['ो', 'o']];
  for (const r of [stemRom, ...alts]) for (const [d, e] of forms) { const k = r + e; if (!W[k]) W[k] = stemDev + d; } };
verb('कर', 'kar'); verb('देख', 'dekh'); verb('बोल', 'bol'); verb('सुन', 'sun'); verb('सोच', 'soch'); verb('चल', 'chal'); verb('बैठ', 'baith', 'beth'); verb('उठ', 'uth'); verb('भाग', 'bhaag', 'bhag');
verb('मिल', 'mil'); verb('पढ़', 'padh', 'parh'); verb('लिख', 'likh'); verb('खेल', 'khel'); verb('रख', 'rakh'); verb('समझ', 'samajh', 'samjh'); verb('पूछ', 'poochh', 'puchh', 'pooch'); verb('बता', 'bata');
verb('हँस', 'hans'); verb('रो', 'ro'); verb('डर', 'dar'); verb('लौट', 'laut'); verb('पहुँच', 'pahunch', 'pohonch'); verb('मान', 'maan'); verb('जान', 'jaan'); verb('भूल', 'bhool', 'bhul'); verb('पहन', 'pehen', 'pahan');
verb('बन', 'ban'); verb('बना', 'bana'); verb('रुक', 'ruk'); verb('छोड़', 'chhod', 'chod'); verb('ख़रीद', 'kharid', 'khareed'); verb('भेज', 'bhej'); verb('माँग', 'maang', 'mang'); verb('लग', 'lag'); verb('शुरू कर', 'shuru kar');
add('रहा', 'raha', 'rha'); add('रही', 'rahi', 'rhi'); add('रहे', 'rahe', 'rhe'); add('गया', 'gaya', 'gya'); add('गई', 'gayi', 'gai', 'gyi'); add('गए', 'gaye', 'gae', 'gye'); add('आया', 'aaya', 'aya'); add('आई', 'aayi', 'ayi', 'aai');
add('आए', 'aaye', 'aye', 'aae'); add('आ', 'aa', 'a'); add('जा', 'ja', 'jaa'); add('जाना', 'jana', 'jaana'); add('जाने', 'jane', 'jaane'); add('जाता', 'jata', 'jaata'); add('जाती', 'jati', 'jaati'); add('जाते', 'jate', 'jaate'); add('जाओ', 'jao', 'jaao');
add('आना', 'aana', 'ana'); add('आने', 'aane'); add('आता', 'aata', 'ata'); add('आती', 'aati'); add('आते', 'aate'); add('आओ', 'aao', 'aoo', 'ao'); add('आइए', 'aaiye', 'aiye'); add('दे', 'de'); add('देना', 'dena'); add('देता', 'deta'); add('देती', 'deti');
add('दिया', 'diya'); add('दी', 'di'); add('दिए', 'diye'); add('दो', 'do_give'); add('ले', 'le'); add('लेना', 'lena'); add('लिया', 'liya'); add('ली', 'li'); add('लिए', 'liye'); add('लो', 'lo'); add('किया', 'kiya'); add('की', 'ki'); add('किए', 'kiye');
add('हुआ', 'hua', 'huwa'); add('हुई', 'hui', 'huyi'); add('हुए', 'hue', 'huye'); add('होगा', 'hoga'); add('होगी', 'hogi'); add('होंगे', 'honge'); add('होना', 'hona'); add('होता', 'hota'); add('होती', 'hoti'); add('होते', 'hote');
add('सकता', 'sakta'); add('सकती', 'sakti'); add('सकते', 'sakte'); add('चाहिए', 'chahiye', 'chaahiye', 'chahie'); add('चाहता', 'chahta'); add('चाहती', 'chahti'); add('पता', 'pata'); add('लगा', 'laga'); add('लगी', 'lagi'); add('लगता', 'lagta');
add('कहा', 'kaha', 'kahaa'); add('कहूँ', 'kahoon', 'kahu', 'kahun'); add('कहना', 'kehna', 'kahna'); add('कहती', 'kehti', 'kahti'); add('कहता', 'kehta', 'kahta'); add('बोला', 'bola'); add('बोली', 'boli'); add('सोचा', 'socha');
// ---- English words Hindi speakers use, written the Hindi way
const EN = { phone: 'फ़ोन', mobile: 'मोबाइल', call: 'कॉल', calls: 'कॉल्स', message: 'मैसेज', messages: 'मैसेज', text: 'टेक्स्ट', college: 'कॉलेज', school: 'स्कूल', office: 'ऑफ़िस', canteen: 'कैंटीन', cafe: 'कैफ़े', coffee: 'कॉफ़ी',
  sorry: 'सॉरी', thanks: 'थैंक्स', thank: 'थैंक', you: 'यू', please: 'प्लीज़', ok: 'ओके', okay: 'ओके', hello: 'हेलो', bye: 'बाय', time: 'टाइम', late: 'लेट', party: 'पार्टी', bus: 'बस', stop: 'स्टॉप', train: 'ट्रेन',
  station: 'स्टेशन', ticket: 'टिकट', seat: 'सीट', class: 'क्लास', notes: 'नोट्स', exam: 'एग्ज़ाम', result: 'रिज़ल्ट', job: 'जॉब', interview: 'इंटरव्यू', boss: 'बॉस', salary: 'सैलरी', shopping: 'शॉपिंग', mall: 'मॉल',
  movie: 'मूवी', film: 'फ़िल्म', selfie: 'सेल्फ़ी', photo: 'फ़ोटो', video: 'वीडियो', gift: 'गिफ़्ट', surprise: 'सरप्राइज़', birthday: 'बर्थडे', ring: 'रिंग', propose: 'प्रपोज़', love: 'लव', story: 'स्टोरी', tension: 'टेंशन',
  problem: 'प्रॉब्लम', plan: 'प्लान', deal: 'डील', table: 'टेबल', room: 'रूम', kitchen: 'किचन', terrace: 'टेरेस', doctor: 'डॉक्टर', police: 'पुलिस', hospital: 'हॉस्पिटल', crossword: 'क्रॉसवर्ड', page: 'पेज', news: 'न्यूज़',
  laptop: 'लैपटॉप', computer: 'कंप्यूटर', internet: 'इंटरनेट', online: 'ऑनलाइन', chat: 'चैट', status: 'स्टेटस', block: 'ब्लॉक', reply: 'रिप्लाई', number: 'नंबर', date: 'डेट', dinner: 'डिनर', lunch: 'लंच', breakfast: 'ब्रेकफ़ास्ट',
  cake: 'केक', chocolate: 'चॉकलेट', ice: 'आइस', cream: 'क्रीम', car: 'कार', bike: 'बाइक', scooty: 'स्कूटी', auto: 'ऑटो', metro: 'मेट्रो', flight: 'फ़्लाइट', airport: 'एयरपोर्ट', hotel: 'होटल', dress: 'ड्रेस', shirt: 'शर्ट',
  jeans: 'जींस', friend: 'फ़्रेंड', friends: 'फ़्रेंड्स', best: 'बेस्ट', girlfriend: 'गर्लफ़्रेंड', boyfriend: 'बॉयफ़्रेंड', crush: 'क्रश', sir: 'सर', madam: 'मैडम', minute: 'मिनट', minutes: 'मिनट', second: 'सेकंड',
  special: 'स्पेशल', same: 'सेम', next: 'नेक्स्ट', point: 'पॉइंट', cup: 'कप', tray: 'ट्रे', toy: 'टॉय', guest: 'गस्ट', sofa: 'सोफ़ा', tv: 'टीवी', remote: 'रिमोट', record: 'रिकॉर्ड', maggi: 'मैगी', biodata: 'बायोडाटा',
  committee: 'कमेटी', mission: 'मिशन', cooking: 'कुकिंग', expert: 'एक्सपर्ट', rejection: 'रिजेक्शन', planning: 'प्लानिंग', honeymoon: 'हनीमून', family: 'फ़ैमिली', marriage: 'मैरिज', cute: 'क्यूट', smart: 'स्मार्ट',
  handsome: 'हैंडसम', sweet: 'स'+'्वीट', miss: 'मिस', feel: 'फ़ील', mood: 'मूड', life: 'लाइफ़', help: 'हेल्प', idea: 'आइडिया', sure: 'श्योर', yes: 'यस', no: 'नो', wow: 'वाउ', sorryy: 'सॉरी', bro: 'ब्रो',
  dude: 'ड्यूड', serious: 'सीरियस', normal: 'नॉर्मल', hero: 'हीरो', heroine: 'हीरोइन', book: 'बुक', pen: 'पेन', bag: 'बैग', bottle: 'बॉटल', glass: 'ग्लास', ladies: 'लेडीज़', gents: 'जेंट्स', match: 'मैच', cricket: 'क्रिकेट',
  team: 'टीम', practice: 'प्रैक्टिस', lecture: 'लेक्चर', library: 'लाइब्रेरी', hostel: 'हॉस्टल', bench: 'बेंच', park: 'पार्क', road: 'रोड', market: 'मार्केट', shop: 'शॉप', light: 'लाइट', bulb: 'बल्ब', fan: 'फ़ैन',
  window: 'विंडो', bed: 'बेड', blanket: 'ब्लैंकेट', umbrella: 'अम्ब्रेला', rain: 'रेन', weather: 'वेदर', song: 'सॉन्ग', music: 'म्यूज़िक', dance: 'डांस', game: 'गेम', chance: 'चांस', last: 'लास्ट', first: 'फ़र्स्ट', diary: 'डायरी', platform: 'प्लेटफ़ॉर्म', drive: 'ड्राइव', excuse: 'एक्सक्यूज़', mumbai: 'मुंबई', delhi: 'दिल्ली',
  coach: 'कोच', driver: 'ड्राइवर', nurse: 'नर्स', medicine: 'मेडिसिन', report: 'रिपोर्ट', file: 'फ़ाइल', meeting: 'मीटिंग', project: 'प्रोजेक्ट', manager: 'मैनेजर', company: 'कंपनी', love_: 'लव', letter: 'लेटर',
  sms: 'एसएमएस', whatsapp: 'व्हाट्सऐप', instagram: 'इंस्टाग्राम', facebook: 'फ़ेसबुक', post: 'पोस्ट', like: 'लाइक', share: 'शेयर', comment: 'कमेंट', channel: 'चैनल', subscribe: 'सब्सक्राइब', youtube: 'यूट्यूब',
  rose: 'रोज़', flowers: 'फ़्लावर्स', chocolates: 'चॉकलेट्स', teddy: 'टेडी', valentine: 'वैलेंटाइन', proposal: 'प्रपोज़ल', engagement: 'इंगेजमेंट', wedding: 'वेडिंग', reception: 'रिसेप्शन', card: 'कार्ड', sorry_: 'सॉरी' };
Object.assign(W, EN);
// ---- names that the sound rules would get wrong
Object.assign(W, { riya: 'रिया', aman: 'अमन', satya: 'सत्या', prem: 'प्रेम', prema: 'प्रेमा', rahul: 'राहुल', meera: 'मीरा', arjun: 'अर्जुन', kabir: 'कबीर', ishita: 'इशिता', bunty: 'बंटी', priya: 'प्रिया',
  pooja: 'पूजा', neha: 'नेहा', anaya: 'अनाया', rohan: 'रोहन', karan: 'करण', simran: 'सिमरन', raj: 'राज', rani: 'रानी', dev: 'देव', aditya: 'आदित्य', sneha: 'स्नेहा', rounie: 'राउनी' });
// the keys with "_" are only a way to write two meanings of one spelling here; they are never typed
for (const k of Object.keys(W)) if (k.includes('_')) delete W[k];
module.exports = W;
