// Different ways of writing the same scene, and what each must turn into. Used by tools/coverage.js and runnable alone:
//   node tools/synonym-tests.js        (prints every miss)
const PLACES = [['house', 'room'], ['my house', 'room'], ['flat', 'room'], ['apartment', 'room'], ['bungalow', 'room'], ['ghar', 'room'], ['makaan', 'room'], ['घर', 'room'], ['living room', 'room'], ['houses', 'room'],
  ['university', 'college'], ['campus', 'college'], ['eatery', 'restaurant'], ['diner', 'restaurant'], ['restraunt', 'restaurant'], ['resturant', 'restaurant'], ['road', 'street'], ['sadak', 'street'], ['colony', 'street'],
  ['ocean', 'beach'], ['sea beach', 'beach'], ['samundar', 'beach'], ['hill station', 'mountains'], ['valley', 'mountains'], ['pond', 'lakeside'], ['riverside', 'ghat'], ['banaras', 'ghat'], ['shrine', 'temple'], ['mandir', 'temple'],
  ['railway station', 'platform'], ['station', 'platform'], ['sabzi mandi', 'market'], ['chai wala', 'teastall'], ['tapri', 'teastall'], ['highway', 'highway'], ['highway dhaba', 'dhaba'], ['flower garden', 'garden'], ['stadium', 'cricket'], ['shopping mall', 'square'],
  ['amusement park', 'mela'], ['jungle', 'forest'], ['sand dunes', 'desert'], ['shimla', 'snowtown'], ['hosptial', 'hospital'], ['hospital', 'hospital'], ['clinic', 'hospital'], ['libary', 'library'], ['kitchn', 'kitchen'],
  ['rasoi', 'kitchen'], ['balconey', 'balcony'], ['verandah', 'balcony'], ['roof', 'terrace'], ['chhat', 'terrace'], ['bus station', 'busstop'], ['coffee house', 'cafe'], ['canteen', 'cafe'], ['office', 'office'], ['workplace', 'office'],
  ['meeting room', 'meetingroom'], ['class', 'classroom'], ['coaching', 'classroom'], ['exam hall', 'examhall'], ['bedroom', 'bedroom'], ['hostel', 'hostel'], ['pg', 'hostel'], ['movie theatre', 'cinema'], ['theatre', 'cinema'],
  ['thana', 'police'], ['jail', 'jail'], ['hawalat', 'jail'], ['basement', 'parking'], ['gufa', 'cave'], ['kabristan', 'graveyard'], ['angan', 'aangan'], ['elevator', 'lift'], ['hallway', 'corridor'], ['disco', 'club'], ['nav', 'boat'], ['gas station', 'petrolpump'], ['tapu', 'island'], ['pahadi rasta', 'hillroad'], ['karkhana', 'factory'], ['laboratory', 'lab'], ['mechanic shop', 'garage'], ['atm', 'bank'], ['flight', 'airport'], ['hotel', 'hotel'], ['birthday party', 'party'], ['sangeet', 'wedding'], ['shaadi', 'wedding'], ['train', 'train'], ['inside the bus', 'bus'],
  ['village', 'village'], ['gaon', 'village'], ['farm', 'fields'], ['park', 'park'], ['bridge', 'bridge'], ['gym', 'gym'], ['super market', 'supermarket'], ['grocery store', 'supermarket'], ['clothes shop', 'clothshop'],
  ['dukaan', 'clothshop'], ['wedding lawn', 'weddinglawn'], ['fair', 'mela'], ['fort', 'fort'], ['mahal', 'palace'], ['halwai', 'sweetshop'], ['golgappa', 'chaatstall'], ['haldi', 'mehendi'], ['patri', 'railtrack'], ['hill top', 'viewpoint'], ['kids room', 'nursery'], ['cake shop', 'bakery'], ['dak ghar', 'postoffice'], ['chai bagan', 'teagarden'], ['phoolwala', 'flowershop'], ['school', 'school']];
const LIGHT = [['afternoon', 'day'], ['noon', 'day'], ['dusk', 'evening'], ['sunset', 'evening'], ['midnight', 'night'], ['late night', 'night'], ['monsoon', 'rain'], ['rainy', 'rain'], ['snowfall', 'snow'], ['foggy', 'fog'],
  ['stormy', 'storm'], ['childhood', 'flashback'], ['dreaming', 'dream']];
const DIRS = [['Riya sat down', 'pose:sit'], ['Riya is sitting on the sofa', 'pose:sit'], ['Riya sits on the bench', 'pose:sit'], ['Aman stood up', 'pose:stand'], ['Aman gets up', 'pose:stand'], ['Riya rises', 'pose:stand'],
  ['Aman walked in slowly', 'move:in'], ['Riya came in', 'move:in'], ['Riya enters the room', 'move:in'], ['Aman comes back', 'move:in'], ['Riya appears', 'move:in'], ['Aman left', 'move:out'], ['Aman leaves the room', 'move:out'],
  ['Riya walked away', 'move:out'], ['Riya ran out', 'move:out'], ['Riya giggled', 'act:laugh'], ['Riya laughed', 'act:laugh'], ['Riya burst into tears', 'mood:crying'], ['Riya was crying', 'mood:crying'], ['Riya cried', 'mood:crying'],
  ['Aman lay down', 'pose:sleep'], ['Aman fell asleep', 'pose:sleep'], ['Riya is dancing happily', 'pose:dance'], ['Riya danced', 'pose:dance'], ['Aman hugged Riya tightly', 'act:hug'], ['Aman embraced Riya', 'act:hug'],
  ['Riya smiled', 'mood:happy'], ['Riya smiles at Aman', 'face'], ['Riya stares at Aman', 'face'], ['Aman looked happy', 'mood:happy'], ['Riya felt shy', 'mood:shy'], ['Aman is very angry', 'mood:angry'], ['Aman got angry', 'mood:angry'],
  ['Riya is upset', 'mood:sad'], ['Riya is joyful', 'mood:happy'], ['Aman was shocked', 'mood:surprised'], ['Riya is terrified', 'mood:scared'], ['Aman is annoyed', 'mood:angry'], ['Riya is embarrassed', 'mood:shy'],
  ['Aman is holding a red rose', 'hold:flower'], ['Riya picked up the phone', 'hold:phone'], ['Riya has a mug', 'hold:cup'], ['Aman holds a smartphone', 'hold:phone'], ['Riya has some roses', 'hold:flower'],
  ['Aman carries an umbrela', 'hold:umbrella'], ['Riya has her mobile', 'hold:phone'], ['Riya is wearing a pink saari', 'outfit'], ['Riya wore a red salwar kameez', 'outfit'], ['Aman wears a light blue shirt', 'outfit'],
  ['Riya waved', 'act:wave'], ['Aman nodded', 'act:nod'], ['Riya is praying', 'act:pray'], ['Aman ate', 'act:eat'], ['Riya sips chai', 'act:drink'], ['Aman drank water', 'act:drink'], ['Riya hit Aman', 'act:slap'],
  ['Aman proposed', 'pose:kneel'], ['Riya bowed', 'act:namaste'], ['Aman called Riya', 'phone'], ['Riya hung up', 'phone'], ['Aman fell', 'pose:fall'], ['Riya jumped', 'act:jump'], ['Riya is thinking', 'act:think'],
  ['Aman and Riya walked in', 'move:in'], ['Riya and Aman are sitting', 'pose:sit'], ['Riya held hands with Aman', 'pair'], ['Aman gave Riya a gift', 'act:give']];
function run(S) {
  const res = [];
  for (const [w, want] of PLACES) { const sc = S.parseStory('[' + w + ']\nRiya: हाँ।').scenes[0]; res.push(['place', w, want, sc && sc.known ? sc.set : 'none']); }
  for (const [w, want] of LIGHT) { const sc = S.parseStory('[park, ' + w + ']\nRiya: हाँ।').scenes[0]; res.push(['light', w, want, sc.mood.includes(want) ? want : sc.mood.join('+') || 'none']); }
  for (const [line, want] of DIRS) { const sc = S.parseStory('[park]\n' + line + '\nRiya: हाँ।\nAman: हाँ।').scenes[0], d = sc.dirs[0];
    const got = !d ? 'none' : d.type === 'pose' ? 'pose:' + d.pose : d.type === 'move' ? 'move:' + d.move : d.type === 'act' ? 'act:' + d.act : d.type === 'mood' ? 'mood:' + d.mood : d.type === 'hold' ? 'hold:' + d.prop : d.type;
    res.push(['direction', line, want, got]); }
  return res.map(([kind, w, want, got]) => ({ kind, w, want, got, ok: got === want }));
}
module.exports = { run };
if (require.main === module) {
  globalThis.window = globalThis; globalThis.el = () => ({}); globalThis.picPlace = () => ({});
  const path = require('path'); for (const f of ['story.js', 'sets.js', 'things.js', 'places-indoor.js', 'places-outdoor.js', 'places-more.js', 'places-extra.js', 'places-plus.js', 'things-more.js', 'things-extra.js', 'things-plus.js', 'things-home.js', 'things-animals.js']) { try { require(path.join(__dirname, '..', 'kit', f)); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; } }
  const r = run(globalThis.Story), ok = r.filter(x => x.ok).length;
  console.log(`${ok} of ${r.length} different ways of saying it are understood (${Math.round(ok / r.length * 100)}%)`);
  r.filter(x => !x.ok).forEach(x => console.log(`  ${x.kind}: "${x.w}" -> ${x.got} (want ${x.want})`));
}
