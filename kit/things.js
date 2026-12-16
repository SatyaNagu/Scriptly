// Scriptly: the first things a person can hold. Each one registers itself with the library.
// A thing is drawn around (0,0), the hand that holds it, in the rig's own units (a person is about 800 tall).
(function () {
Story.thing({ key: 'umbrella', name: 'Umbrella', words: ['umbrella', 'chhatri', 'chatri'], seen: 'छतरी|छाता|छाते', arm: 20, scale: 1,
  make: g => { const u = makeUmbrella(g); u.querySelectorAll('path')[1].setAttribute('fill', '#2f6fd6'); return {}; } });
Story.thing({ key: 'cup', name: 'Chai', words: ['chai', 'tea', 'cup', 'coffee'], seen: 'चाय|कॉफ़ी|कॉफी', arm: 48, tick: (o, t) => o.steam.forEach((e, i) => { const ph = t * 1.4 + i * 2; e.setAttribute('d', `M${-8 + i * 16},-66 q${8 * Math.sin(ph)},-14 0,-28 q${-8 * Math.sin(ph)},-12 0,-26`); e.setAttribute('opacity', .35 + .2 * Math.sin(ph * .7)); }),
  make: g => { el('path', { d: 'M-20,-58 h40 l-6,62 h-28z', fill: '#f4efe6', stroke: '#b9b2a4', 'stroke-width': 3 }, g); el('path', { d: 'M-17,-46 h34 l-4,40 h-26z', fill: '#b8733a' }, g);
      return { steam: [0, 1].map(() => el('path', { fill: 'none', stroke: '#fff', 'stroke-width': 5, 'stroke-linecap': 'round' }, g)) }; } });
Story.thing({ key: 'phone', name: 'Phone', words: ['phone', 'mobile'], seen: 'फ़ोन|फोन|मोबाइल', arm: 62,
  make: g => { el('rect', { x: -22, y: -78, width: 44, height: 84, rx: 9, fill: '#1c1c24' }, g); el('rect', { x: -17, y: -71, width: 34, height: 66, rx: 4, fill: '#9cc3e6' }, g); return {}; } });
Story.thing({ key: 'book', name: 'Book', words: ['book', 'books', 'notes', 'kitaab', 'kitab'], seen: 'किताब|नोट्स', arm: 40,
  make: g => { el('rect', { x: -44, y: -66, width: 88, height: 70, rx: 6, fill: '#e2574c' }, g); el('rect', { x: -38, y: -60, width: 76, height: 10, fill: '#f4efe6' }, g); el('path', { d: 'M-20,-36 h44 M-20,-22 h30', stroke: '#ffd98a', 'stroke-width': 6, 'stroke-linecap': 'round' }, g); return {}; } });
Story.thing({ key: 'newspaper', name: 'Newspaper', words: ['newspaper', 'paper', 'akhbaar', 'akhbar'], seen: 'अख़बार|अखबार', arm: 46,
  make: g => { el('path', { d: 'M-70,-96 L0,-104 L70,-96 L70,6 L0,-2 L-70,6Z', fill: '#f4f1e6', stroke: '#b9b2a4', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g); el('path', { d: 'M0,-104 V-2', stroke: '#b9b2a4', 'stroke-width': 3 }, g);
      el('rect', { x: -60, y: -86, width: 50, height: 12, fill: '#2a2e40' }, g); el('rect', { x: 12, y: -84, width: 48, height: 30, fill: '#9aa3b5' }, g);
      for (let i = 0; i < 5; i++) { el('path', { d: `M-60,${-62 + i * 12} h50`, stroke: '#8a8f9c', 'stroke-width': 4 }, g); if (i > 1) el('path', { d: `M12,${-62 + i * 12} h48`, stroke: '#8a8f9c', 'stroke-width': 4 }, g); } return {}; } });
Story.thing({ key: 'flower', name: 'Flower', words: ['flower', 'rose', 'phool'], seen: 'फूल|गुलाब', arm: 52,
  make: g => { el('path', { d: 'M0,10 V-110', stroke: '#3f8f5a', 'stroke-width': 8, 'stroke-linecap': 'round' }, g); el('path', { d: 'M0,-50 q30,-20 40,6 q-26,10 -40,-6z M0,-70 q-30,-18 -40,8 q26,8 40,-8z', fill: '#4f9a63' }, g);
      for (const [x, y, r, c] of [[0, -130, 30, '#e2334f'], [-14, -138, 16, '#f0566e'], [12, -122, 14, '#c9253f']]) el('circle', { cx: x, cy: y, r, fill: c }, g); return {}; } });
Story.thing({ key: 'gift', name: 'Gift', words: ['gift', 'tohfa', 'present'], seen: 'गिफ़्ट|गिफ्ट|तोहफ़ा|तोहफा', arm: 44,
  make: g => { el('rect', { x: -44, y: -70, width: 88, height: 74, rx: 8, fill: '#8e44ad' }, g); el('rect', { x: -8, y: -70, width: 16, height: 74, fill: '#ffd98a' }, g); el('rect', { x: -44, y: -44, width: 88, height: 14, fill: '#ffd98a' }, g);
      el('path', { d: 'M0,-70 q-34,-40 -40,-8 q20,14 40,8 q34,-40 40,-8 q-20,14 -40,8z', fill: '#ffd98a' }, g); return {}; } });
})();
