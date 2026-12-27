/* Brew Guide: bean-first recipes for the Fellow Aiden, pour over and espresso.
   Pick the coffee first (origin, process, roast), then your gear. The page returns
   a recipe and a grind setting for your grinder.

   AFFILIATE LINKS: paste approved links into LINKS below, keyed by product id.
   If a product has no link there and AMAZON_TAG is set, it falls back to an
   Amazon search link with your tag. With neither, it links to a plain Amazon search. */

const AMAZON_TAG = "nickbrewguide-20";
const LINKS = {
  // "fellow-aiden": "https://fellow.pxf.io/....",   // from Impact
  // "baratza-encore-esp": "https://baratza.pxf.io/....",
  // "trade": "https://drinktrade.pxf.io/....",
};

/* ---------------- coffee data ---------------- */
const FAMILIES = {
  floral:  { name: "Floral and tea-like", eg: "jasmine, bergamot, black tea, lemongrass" },
  citrus:  { name: "Bright citrus", eg: "lemon, lime, grapefruit, green apple" },
  stone:   { name: "Stone fruit and sweet acidity", eg: "peach, apricot, cherry, plum" },
  berry:   { name: "Berry, wine and fermented", eg: "blueberry, strawberry, wine, tropical" },
  choc:    { name: "Chocolate, nut and caramel", eg: "milk chocolate, almond, toffee, brown sugar" },
  heavy:   { name: "Heavy body and syrup", eg: "molasses, dark chocolate, fig, cedar" },
  roasty:  { name: "Roasty and dark", eg: "smoke, tobacco, bittersweet, roasted nut" },
};

/* Tasting notes as they appear on bags, mapped to a flavor family. */
const NOTE_WORDS = {
  floral: ["jasmine","bergamot","black tea","green tea","tea","earl grey","lemongrass","rose","hibiscus","lavender","orange blossom","honeysuckle","chamomile","elderflower","floral","lemon verbena","white tea","oolong","violet","lilac","coffee blossom","herbal","ginger"],
  citrus: ["lemon","lime","grapefruit","orange","mandarin","tangerine","clementine","green apple","apple","citrus","yuzu","kumquat","blood orange","pear","grape","white grape","lemonade","key lime","meyer lemon","currant","red currant","black currant","rhubarb"],
  stone: ["peach","apricot","nectarine","cherry","plum","red apple","stone fruit","melon","honeydew","cantaloupe","fig","date","persimmon","quince","honey","cane sugar","panela","sugar cane","sweet"],
  berry: ["blueberry","strawberry","raspberry","blackberry","cranberry","berry","wine","red wine","winey","boozy","rum","whiskey","tropical","mango","pineapple","passion fruit","passionfruit","papaya","guava","lychee","banana","coconut","kiwi","watermelon","dragon fruit","jam","fermented","cinnamon","pomegranate","acai","grape soda","bubblegum"],
  choc: ["chocolate","milk chocolate","cocoa","cacao","almond","hazelnut","walnut","pecan","peanut","nut","nutty","caramel","toffee","brown sugar","turbinado sugar","demerara sugar","turbinado","demerara","muscovado","maple","butterscotch","vanilla","marzipan","nougat","graham cracker","biscuit","praline","fudge","dulce de leche","malt","brioche","sugar"],
  heavy: ["molasses","dark chocolate","baker's chocolate","fig jam","cedar","earthy","earth","spice","clove","nutmeg","tobacco leaf","leather","licorice","black pepper","pepper","syrup","syrupy","date syrup","raisin","prune","dried fruit","cardamom","mushroom","forest floor"],
  roasty: ["smoke","smoky","tobacco","bittersweet","roasted nut","dark roast","charred","toast","toasty","burnt sugar","espresso","bold","roasty"],
};
const NOTE_INDEX = Object.entries(NOTE_WORDS).flatMap(([f, ws]) => ws.map(w => [w, f])).sort((a, b) => b[0].length - a[0].length);
/* Match free-typed bag notes to families, in the order they appear. */
function matchNotes(text) {
  let t = " " + String(text || "").toLowerCase().replace(/[^a-z' ]+/g, " ").replace(/\s+/g, " ") + " ";
  const hits = [];
  for (const [w, f] of NOTE_INDEX) {
    const re = new RegExp(" " + w.replace(/[-/\\^$*+?.()|[\]{}]/g, "\\$&") + "s? ");
    const m = t.match(re);
    if (m) { hits.push({ w, f, at: m.index }); t = t.slice(0, m.index) + " " + "_".repeat(m[0].length - 2) + " " + t.slice(m.index + m[0].length); }
  }
  hits.sort((a, b) => a.at - b.at);
  const left = t.replace(/_+/g, " ").split(" ").filter(x => x.length > 2 && !["and","with","the","notes","note","of","like","hints","hint","finish","sweet"].includes(x));
  return { hits, left };
}

const ORIGINS = {
  ethiopia:   { name: "Ethiopia", regions: ["Yirgacheffe","Gedeb","Kochere","Sidama","Bensa","Guji","West Arsi","Limu","Jimma","Kaffa","Bench Sheko","Harrar"], washed: "floral", procs: ["washed","natural","honey","anaerobic"] },
  kenya:      { name: "Kenya", regions: ["Nyeri","Kirinyaga","Embu","Murang'a","Kiambu","Meru","Machakos"], washed: "citrus", procs: ["washed","natural"] },
  colombia:   { name: "Colombia", regions: ["Huila","Nariño","Cauca","Tolima","Antioquia","Santander","Quindío","Risaralda","Caldas","Valle del Cauca"], washed: "stone", procs: ["washed","natural","honey","anaerobic"] },
  brazil:     { name: "Brazil", regions: ["Cerrado Mineiro","Sul de Minas","Mogiana","Matas de Minas","Chapada Diamantina","Espírito Santo"], washed: "choc", natural: "choc", procs: ["natural","pulped natural","washed"] },
  guatemala:  { name: "Guatemala", regions: ["Antigua","Huehuetenango","Atitlán","Acatenango","Cobán","Fraijanes","Nuevo Oriente"], washed: "choc", procs: ["washed","natural","honey"] },
  costarica:  { name: "Costa Rica", regions: ["Tarrazú","West Valley","Central Valley","Tres Ríos","Brunca","Orosi"], washed: "stone", procs: ["washed","honey","natural","anaerobic"] },
  panama:     { name: "Panama", regions: ["Boquete","Volcán"], washed: "stone", procs: ["washed","natural","honey","anaerobic"] },
  honduras:   { name: "Honduras", regions: ["Marcala","Santa Bárbara","Copán","Comayagua","Ocotepeque","Opalaca","El Paraíso"], washed: "choc", procs: ["washed","natural","honey"] },
  elsalvador: { name: "El Salvador", regions: ["Santa Ana","Apaneca","Chalatenango","Alotepec-Metapán"], washed: "choc", procs: ["washed","natural","honey"] },
  nicaragua:  { name: "Nicaragua", regions: ["Jinotega","Nueva Segovia"], washed: "choc", procs: ["washed","natural","honey"] },
  mexico:     { name: "Mexico", regions: ["Chiapas","Oaxaca","Veracruz","Puebla"], washed: "choc", procs: ["washed","natural"] },
  peru:       { name: "Peru", regions: ["Cajamarca","Cusco","Amazonas","San Martín","Junín","Puno"], washed: "choc", procs: ["washed","natural"] },
  bolivia:    { name: "Bolivia", regions: ["Caranavi","Samaipata"], washed: "stone", procs: ["washed","natural"] },
  ecuador:    { name: "Ecuador", regions: ["Loja","Pichincha"], washed: "stone", procs: ["washed","natural","honey"] },
  rwanda:     { name: "Rwanda", regions: ["Nyamasheke","Huye","Gakenke","Rutsiro","Nyaruguru"], washed: "stone", procs: ["washed","natural"] },
  burundi:    { name: "Burundi", regions: ["Kayanza","Ngozi","Kirundo","Mwaro","Muramvya"], washed: "stone", procs: ["washed","natural"] },
  tanzania:   { name: "Tanzania", regions: ["Kilimanjaro","Mbeya"], washed: "citrus", procs: ["washed","natural"] },
  uganda:     { name: "Uganda", regions: ["Mt. Elgon","Rwenzori"], washed: "choc", procs: ["washed","natural"] },
  sumatra:    { name: "Indonesia (Sumatra)", regions: ["Aceh Gayo","Lintong"], washed: "heavy", procs: ["wet-hulled","washed","natural"] },
  png:        { name: "Papua New Guinea", regions: ["Eastern Highlands","Western Highlands"], washed: "choc", procs: ["washed","natural"] },
  yemen:      { name: "Yemen", regions: ["Haraz","Bani Matar"], washed: "berry", natural: "berry", procs: ["natural","washed"] },
  india:      { name: "India", regions: ["Chikmagalur","Coorg"], washed: "heavy", procs: ["washed","natural","monsooned"] },
  blend:      { name: "Blend or espresso blend", regions: [], washed: "choc", natural: "choc", procs: ["blend"] },
};

const VARIETALS = {
  "": "Not sure / not listed",
  heirloom: "Ethiopian heirloom (landrace)",
  gesha: "Gesha (Geisha)",
  sl28: "SL28 / SL34",
  ruiru: "Ruiru 11 / Batian",
  sl14: "SL14 / Bugisu",
  pinkbourbon: "Pink Bourbon",
  sidra: "Sidra",
  castillo: "Castillo / Colombia",
  caturra: "Caturra",
  catuai: "Catuai",
  bourbon: "Bourbon (red or yellow)",
  typica: "Typica",
  mundonovo: "Mundo Novo",
  pacas: "Pacas",
  pacamara: "Pacamara",
  villasarchi: "Villa Sarchi",
  parainema: "Parainema",
  maragogype: "Maragogype",
  tabi: "Tabi",
  kent: "Kent",
  s795: "S795",
  ateng: "Ateng / Tim Tim",
  arusha: "Arusha",
  yemenia: "Yemenia (Udaini, Jaadi)",
  jarc: "JARC selections (74110, 74112, 74158)",
  landrace: "Kurume, Wolisho or Dega (local landraces)",
  wushwush: "Wush Wush",
  k7: "K7",
  catimor: "Catimor, Sarchimor or Marsellesa",
  java: "Java",
  laurina: "Laurina (Bourbon Pointu)",
  eugenioides: "Eugenioides",
  chiroso: "Chiroso",
  jackson: "Jackson or Mibirizi",
  lempira: "Lempira or IHCAFE 90",
  arara: "Arara, Topázio or Catucaí",
  yellowbourbon: "Yellow Bourbon",
  orangebourbon: "Orange or Pink Bourbon",
};

/* Varietals you'll actually see on bags from each origin. */
const ORIGIN_VARS = {
  ethiopia: ["heirloom","jarc","landrace","wushwush","gesha"],
  kenya: ["sl28","ruiru","k7"],
  colombia: ["castillo","caturra","pinkbourbon","gesha","typica","tabi","sidra","chiroso","wushwush","java","laurina","eugenioides"],
  brazil: ["catuai","mundonovo","bourbon","yellowbourbon","arara","catimor"],
  guatemala: ["bourbon","caturra","catuai","typica","pacamara","gesha","catimor"],
  costarica: ["caturra","catuai","villasarchi","gesha","catimor","laurina"],
  panama: ["gesha","catuai","caturra","typica","pacamara","laurina","eugenioides"],
  honduras: ["catuai","caturra","parainema","bourbon","pacas","gesha","lempira","catimor"],
  elsalvador: ["bourbon","pacas","pacamara","gesha","orangebourbon"],
  nicaragua: ["caturra","catuai","maragogype","pacamara","gesha","java","catimor"],
  mexico: ["typica","bourbon","caturra","catuai","catimor","gesha"],
  peru: ["typica","caturra","bourbon","gesha","catimor","pacamara"],
  bolivia: ["caturra","typica","gesha","java"],
  ecuador: ["typica","sidra","caturra","gesha","catimor"],
  rwanda: ["bourbon","jackson"],
  burundi: ["bourbon","jackson"],
  tanzania: ["bourbon","kent","sl28"],
  uganda: ["sl14","sl28"],
  sumatra: ["ateng","typica","catimor"],
  png: ["typica","bourbon","arusha"],
  yemen: ["yemenia"],
  india: ["s795","kent"],
  blend: [],
};

const PROC_NAME = { washed: "Washed", natural: "Natural", honey: "Honey", anaerobic: "Anaerobic or experimental",
  "pulped natural": "Pulped natural", "wet-hulled": "Wet-hulled", monsooned: "Monsooned", blend: "Blend" };

const ROASTS = { ultralight: "Very light", light: "Light", medium: "Medium", mediumdark: "Medium dark", dark: "Dark" };
const AGES = { fresh: "0 to 7 days off roast", peak: "8 to 21 days", mid: "22 to 35 days", old: "35+ days" };

/* Pick the flavor family the recipe builds toward. */
function familyFor(s) {
  const o = ORIGINS[s.origin] || ORIGINS.blend;
  let fam;
  let why;
  if (s.notes && s.notes.length) { fam = s.notes[0]; why = `You picked ${FAMILIES[fam].name.toLowerCase()} notes from the bag.`; }
  else if (["gesha","wushwush","laurina","eugenioides"].includes(s.varietal)) { fam = "floral"; why = "Gesha is known for florals, so the recipe protects them."; }
  else if ((s.varietal === "sl28" || s.varietal === "ruiru") && s.process === "washed") { fam = "citrus"; why = "Washed SL28 lots and their Kenyan descendants tend toward bright, juicy acidity."; }
  else if (s.process === "natural" || s.process === "anaerobic") { fam = o.natural || "berry"; why = `${PROC_NAME[s.process]} coffees from ${o.name} usually lean ${FAMILIES[fam].name.toLowerCase()}.`; }
  else if (s.process === "honey" || s.process === "pulped natural") { fam = o.washed === "choc" || o.washed === "heavy" ? "choc" : "stone"; why = `${PROC_NAME[s.process]} coffees keep more sweetness, so the recipe builds for a full, sweet middle.`; }
  else if (s.process === "wet-hulled" || s.process === "monsooned") { fam = "heavy"; why = `${PROC_NAME[s.process]} coffees are low acid and heavy, so the recipe builds for body.`; }
  else { fam = o.washed; why = `Washed coffees from ${o.name} usually taste ${FAMILIES[fam].name.toLowerCase()}.`; }

  if (s.roast === "dark") { if (fam !== "roasty") why += " Dark roast takes over, so the recipe keeps the bitter tail out."; fam = "roasty"; }
  else if (s.roast === "mediumdark" && ["floral","citrus","stone","berry"].includes(fam)) { fam = "choc"; why += " At medium dark, the fruit fades and chocolate and caramel lead."; }
  return { fam, why };
}

/* ---------------- grinders ----------------
   Starting settings for a MEDIUM roast. Sources: manufacturer manuals and guides
   (Baratza, Fellow, OXO, Breville, Comandante, Timemore, Niche). Lighter roasts move
   finer and darker roasts move coarser by roastStep. micro is the smallest useful move. */
const GRINDERS = {
  "fellow-ode-2": { name: "Fellow Ode Gen 2", unit: "setting", min: 1, max: 11, step: 1/3, roastStep: 2/3, micro: 1/3,
    base: { aidenSingle: 4 + 1/3, aidenBatch: 7, v60: 5, kalita: 5 + 1/3, chemex: 6 + 2/3, espresso: null , aeropress: 3 + 1/3, frenchpress: 9},
    fmt: "ode", note: "The dial has 11 numbers with two notches between each. Fellow says the Ode is not for espresso.", buy: "fellow-ode-2" },
  "fellow-opus-2": { name: "Fellow Opus 2 (Gen 2)", unit: "setting", min: 0, max: 10, step: 0.1, roastStep: { espresso: 0.25, other: 0.5 }, micro: 0.1,
    base: { aidenSingle: 5, aidenBatch: 7, v60: 6, kalita: 6.5, chemex: 7.5, espresso: 1.2 , aeropress: 4, frenchpress: 8.5},
    fmt: "dec", note: "Stepless dial from 0 (fine) to 10 (coarse). Fellow's own recipes run about 4 to 6 for Aiden single serve, 6 to 10 for batch, 5.5 to 7 for pour over and 0.8 to 1.5 for espresso.", buy: "fellow-opus-2" },
  "fellow-opus": { name: "Fellow Opus (original)", unit: "setting", min: 1, max: 11, step: 0.25, roastStep: 0.5, micro: 0.25,
    base: { aidenSingle: 4.75, aidenBatch: 6, v60: 4.5, kalita: 4.75, chemex: 5.5, espresso: 1.5 , aeropress: 3.5, frenchpress: 8},
    fmt: "dec", note: "Outer ring sets the number. Use the inner ring for fine espresso steps. Fellow suggests the higher end of a range for darker roasts.", buy: "fellow-opus" },
  "baratza-encore": { name: "Baratza Encore", unit: "setting", min: 0, max: 40, step: 1, roastStep: 2, micro: 1,
    base: { aidenSingle: 16, aidenBatch: 18, v60: 15, kalita: 16, chemex: 20, espresso: 8 , aeropress: 12, frenchpress: 28},
    espressoNote: "Baratza lists 8 as an espresso start, but the Encore can only make real espresso with a pressurized basket.",
    pressurizedOnly: true, fmt: "int", note: "40 settings. Baratza's own starting points: V60 15, drip 18, Chemex 20, French press 28.", buy: "baratza-encore" },
  "baratza-encore-esp": { name: "Baratza Encore ESP", unit: "setting", min: 1, max: 40, step: 1, roastStep: { espresso: 2, other: 1 }, micro: 1,
    base: { aidenSingle: 26, aidenBatch: 28, v60: 25, kalita: 26, chemex: 30, espresso: 15 , aeropress: 22, frenchpress: 34},
    fmt: "int", note: "Settings 1 to 20 are small espresso steps. Settings 21 to 40 are big filter steps, so move one at a time.", buy: "baratza-encore-esp" },
  "baratza-virtuoso": { name: "Baratza Virtuoso+", unit: "setting", min: 0, max: 40, step: 1, roastStep: 2, micro: 1,
    base: { aidenSingle: 16, aidenBatch: 18, v60: 15, kalita: 16, chemex: 20, espresso: 8 , aeropress: 12, frenchpress: 28},
    espressoNote: "Baratza lists 8 as an espresso start, but the Virtuoso+ is a filter grinder. Use a pressurized basket.",
    pressurizedOnly: true, fmt: "int", note: "Same starting points as the Encore: V60 15, drip 18, Chemex 20.", buy: "baratza-virtuoso" },
  "baratza-vario-steel": { name: "Baratza Vario W+ / Forte BG (steel burrs)", unit: "setting", min: 12, max: 140, step: 1, roastStep: { espresso: 2, other: 4 }, micro: 2,
    base: { aidenSingle: 68, aidenBatch: 92, v60: 72, kalita: 78, chemex: 96, espresso: 28, aeropress: 48, frenchpress: 120 },
    fmt: "vario", note: "Read it as macro number plus micro letter, so 5M means macro 5, micro M. Baratza's steel burr chart: espresso 1Q, AeroPress 3M, V60 5M, drip 6M, Chemex 7M, French press 9M. About 12 micro letters equal one macro step. Steel burrs may need a finer calibration for espresso. Baratza's Forte manual lists numbers about one macro higher (V60 at 6M), so on a Forte BG, start one macro coarser than shown.", buy: "baratza-vario-w-plus" },
  "baratza-vario-ceramic": { name: "Baratza Vario+ / Forte AP (ceramic burrs)", unit: "setting", min: 12, max: 140, step: 1, roastStep: { espresso: 2, other: 4 }, micro: 2,
    base: { aidenSingle: 80, aidenBatch: 102, v60: 84, kalita: 90, chemex: 120, espresso: 40, aeropress: 60, frenchpress: 132 },
    fmt: "vario", note: "Read it as macro number plus micro letter, so 6M means macro 6, micro M. Baratza's ceramic burr chart: espresso 2Q, AeroPress 4M, V60 6M, drip 7M, Chemex 9M, French press 10M. About 12 micro letters equal one macro step. Ceramic burrs are Baratza's pick for espresso. Use the micro lever for espresso and the macro lever for big moves. The Forte AP manual is close to this chart, but puts espresso at 2K and Chemex at 8M.", buy: "baratza-vario-plus" },
  "oxo-8717000": { name: "OXO Brew Conical Burr (8717000)", unit: "setting", min: 1, max: 15, step: 0.5, roastStep: 1, micro: 0.5,
    base: { aidenSingle: 10, aidenBatch: 11, v60: 9, kalita: 9.5, chemex: 10, espresso: null , aeropress: 6.5, frenchpress: 14},
    fmt: "oxo", note: "15 numbers with micro positions between them. Twist the hopper for micro moves. OXO's manual puts pour over and drip at 6 to 10.", buy: "oxo-8717000" },
  "breville-sgp": { name: "Breville Smart Grinder Pro", unit: "setting", min: 1, max: 60, step: 1, roastStep: { espresso: 2, other: 3 }, micro: 1,
    base: { aidenSingle: 38, aidenBatch: 42, v60: 38, kalita: 40, chemex: 44, espresso: 12 , aeropress: 28, frenchpress: 54},
    pressurized: 30, fmt: "int", note: "60 settings. Breville groups them as espresso 1 to 30, drip 31 to 48, French press 55 to 60.", buy: "breville-sgp" },
  "comandante-c40": { name: "Comandante C40 MK4", unit: "clicks", min: 0, max: 40, step: 1, roastStep: 2, micro: 1,
    base: { aidenSingle: 24, aidenBatch: 26, v60: 24, kalita: 25, chemex: 28, espresso: 11 , aeropress: 18, frenchpress: 32},
    fmt: "clicks", note: "Count clicks from fully closed. About 30 microns per click.", buy: "comandante-c40" },
  "timemore-c2": { name: "Timemore Chestnut C2", unit: "clicks", min: 0, max: 36, step: 1, roastStep: 1, micro: 1,
    base: { aidenSingle: 18, aidenBatch: 20, v60: 18, kalita: 19, chemex: 21, espresso: null , aeropress: 14, frenchpress: 26},
    fmt: "clicks", note: "Count clicks from fully closed. Timemore's manual puts pour over at 18 to 24 clicks. The steps are too coarse for real espresso.", buy: "timemore-c2" },
  "timemore-078s": { name: "Timemore Sculptor 078S", unit: "setting", min: 0, max: 18, step: 0.25, roastStep: { espresso: 0.5, other: 1 }, micro: 0.25,
    base: { aidenSingle: 10.5, aidenBatch: 11.5, v60: 10, kalita: 10.5, chemex: 12, espresso: 2.5 , aeropress: 7, frenchpress: 15},
    fmt: "dec", note: "Stepless dial. Timemore's manual puts espresso at 1 to 4, pour over at 8 to 13 and French press at 14 and up. For espresso, higher RPM runs the shot faster and lower RPM slows it down.", buy: "timemore-078s" },
  "timemore-078": { name: "Timemore Sculptor 078", unit: "setting", min: 0, max: 18, step: 0.5, roastStep: { espresso: 0.5, other: 1 }, micro: 0.5,
    base: { aidenSingle: 7.5, aidenBatch: 9.5, v60: 8, kalita: 8.5, chemex: 9.5, espresso: null, aeropress: 6, frenchpress: 12 },
    fmt: "dec", note: "Stepped dial with half steps. The 078 has filter burrs and can't grind for espresso (that's the 078S). Most owners brew pour over between about 6 and 9. For a brighter cup, try a faster RPM before moving the grind.", buy: "timemore-078" },
  "fiorenzato-pietro-m": { name: "Fiorenzato Pietro (M-Modal burrs)", unit: "setting", min: 0, max: 10, step: 0.1, roastStep: { espresso: 0.2, other: 0.3 }, micro: 0.1,
    base: { aidenSingle: 6.3, aidenBatch: 7.5, v60: 6.5, kalita: 7, chemex: 7.8, espresso: null, aeropress: 5, frenchpress: 9.5 },
    fmt: "kultra", note: "Read it as number.click, so 6.5 means 6 plus 5 clicks. Each click is about 15 microns. These assume the M-Modal (Pro Brew) burrs, which are built for filter, not espresso. New burrs grind a bit finer and dustier until they season, so start a click or two coarser at first.", buy: "fiorenzato-pietro" },
  "femobook-a2": { name: "Femobook A2", unit: "clicks", min: 0, max: 120, step: 1, roastStep: { espresso: 2, other: 4 }, micro: 2,
    base: { aidenSingle: 56, aidenBatch: 66, v60: 58, kalita: 62, chemex: 70, espresso: null, aeropress: 45, frenchpress: 88 },
    fmt: "clicks", note: "Count clicks from zero (burrs just touching) on the dial under the burr. 40 clicks is one full turn. Femobook doesn't publish a chart, so these come from owner reports: pour over around 50 to 80 and AeroPress around 40 to 50. Reviewers call it a pour over grinder, not an espresso grinder.", buy: "femobook-a2" },
  "kingrinder-k6": { name: "KINGrinder K6", unit: "clicks", min: 0, max: 240, step: 1, roastStep: { espresso: 2, other: 5 }, micro: 2,
    base: { aidenSingle: 88, aidenBatch: 100, v60: 90, kalita: 95, chemex: 105, espresso: 40, aeropress: 65, frenchpress: 125 },
    fmt: "clicks", note: "Count clicks from zero on the outside dial (turn it until it stops at 0). 60 clicks is one full turn, about 16 microns per click. KINGrinder's own chart: espresso 40, Moka pot and AeroPress 60 to 70, pour over 100, French press 120.", buy: "kingrinder-k6" },
  "1zpresso-k-ultra": { name: "1Zpresso K-Ultra", unit: "setting", min: 0, max: 15, step: 0.1, roastStep: { espresso: 0.2, other: 0.4 }, micro: 0.1,
    base: { aidenSingle: 7.8, aidenBatch: 8.6, v60: 7.5, kalita: 8, chemex: 8.8, espresso: 2.6 , aeropress: 5.5, frenchpress: 10.5},
    fmt: "kultra", note: "Read it as number.click on the outer dial, so 7.5 means the dot on 7 plus 5 clicks. Each click is 20 microns. Common starting points are about 2.5 for espresso and 7 to 9.5 for pour over.", buy: "1zpresso-k-ultra" },
  "timemore-s5-pro": { name: "Timemore Chestnut S5 Pro", unit: "setting", min: 0, max: 9, step: 0.1, roastStep: { espresso: 0.2, other: 0.3 }, micro: 0.1,
    base: { aidenSingle: 5.8, aidenBatch: 6.8, v60: 6, kalita: 6.3, chemex: 7, espresso: 1.2, aeropress: 4.5, frenchpress: 8.5 },
    fmt: "kultra", note: "Read it as number.click on the outside dial, so 6.2 means the dot on 6 plus 2 clicks. 90 clicks a full turn, about 15 microns each. Timemore's chart: espresso 0 to 2, Moka pot 1 to 3, pour over 5 to 8, French press 8 to 9.", buy: "timemore-s5-pro" },
  "1zpresso-q2": { name: "1Zpresso Q2", unit: "clicks", min: 0, max: 120, step: 1, roastStep: { espresso: 1, other: 3 }, micro: 1,
    base: { aidenSingle: 64, aidenBatch: 78, v60: 66, kalita: 72, chemex: 84, espresso: null, aeropress: 48, frenchpress: 96 },
    fmt: "clicks", note: "Count clicks from zero on the dial under the burr. 30 clicks is one full turn (3 clicks per number), so 66 clicks is 2 turns plus 2 numbers. 1Zpresso's Q chart: AeroPress 1.2 to 2 turns, pour over 1.8 to 3.2, French press 2.6 to 3.8. It isn't made for espresso.", buy: "1zpresso-q2" },
  "1zpresso-zp6": { name: "1Zpresso ZP6 Special", unit: "setting", min: 0, max: 9, step: 0.1, roastStep: { espresso: 0.2, other: 0.3 }, micro: 0.1,
    base: { aidenSingle: 4.6, aidenBatch: 5.8, v60: 4.8, kalita: 5.1, chemex: 5.6, espresso: null, aeropress: 3.8, frenchpress: 7 },
    fmt: "kultra", note: "Read it as number.click on the outside dial, so 4.8 means the dot on 4 plus 8 clicks. Ten clicks per number. 1Zpresso built the ZP6 for pour over, not espresso. Readers report most pour overs land between 4.5 and 5, and the 2023 World Brewers Cup winner used 5.2.", buy: "1zpresso-zp6" },
  "weber-eg1": { name: "Weber Workshops EG-1", unit: "numbers past burr lock", min: 0, max: 28, step: 0.2, roastStep: { espresso: 0.5, other: 1 }, micro: 0.2,
    base: { aidenSingle: 11, aidenBatch: 13, v60: 10.5, kalita: 11.5, chemex: 13, espresso: 5.5 , aeropress: 8, frenchpress: 18},
    fmt: "eg1", note: "The EG-1 has no fixed zero, so count from burr lock: close the burrs until they just touch, note that number, then add the setting shown. Each tick is 5 microns. Settings assume the CORE burrs. With ULTRA burrs, start a couple of numbers coarser for filter.", buy: "weber-eg1" },
  "niche-zero": { name: "Niche Zero", unit: "setting", min: 0, max: 50, step: 1, roastStep: { espresso: 2, other: 4 }, micro: 1,
    base: { aidenSingle: 45, aidenBatch: 50, v60: 45, kalita: 47, chemex: 50, espresso: 15 , aeropress: 32, frenchpress: 50},
    fmt: "int", note: "Stepless dial. Niche suggests about 15 for espresso and 35 to 50 for V60. Units vary, so treat these as a start.", buy: "niche-zero" },
  "breville-barista-express": { name: "Breville Barista Express (built-in grinder)", unit: "setting", min: 1, max: 16, step: 1, roastStep: { espresso: 1, other: 1 }, micro: 1, espressoOnly: true,
    base: { espresso: 5 },
    fmt: "int", note: "Grind size dial on the side, 1 (fine) to 16. Breville suggests starting at 5. If you run out of range, the inner burr can be moved too (see Breville's manual).", buy: "breville-barista-express" },
  "breville-barista-pro": { name: "Breville Barista Pro (built-in grinder)", unit: "setting", min: 1, max: 30, step: 1, roastStep: { espresso: 2, other: 2 }, micro: 1, espressoOnly: true,
    base: { espresso: 15 },
    fmt: "int", note: "Grind setting 1 (fine) to 30 on the screen. Breville suggests starting around 15. Move one or two numbers at a time.", buy: "breville-barista-pro" },
  "blade": { name: "Blade grinder or pre-ground", unit: "", blade: true, base: {}, buy: null },
};

function roastSteps(g, method) { const r = g.roastStep; return typeof r === "number" ? r : (method === "espresso" ? r.espresso : r.other); }
const ROAST_OFFSET = { ultralight: -1.5, light: -1, medium: 0, mediumdark: 1, dark: 2 };
/* Fellow's Drops barely move the Aiden grind with roast or flavor: on an Ode Gen 2 single serve
   they average ~4.5 light, ~4.2 medium, ~4.8 medium dark, ~5 dark. So the Aiden uses smaller shifts. */
const AIDEN_ROAST = { ultralight: 0, light: 0, medium: 0, mediumdark: 0.5, dark: 1 };
const AIDEN_FAMILY_GRIND = { heavy: 1, roasty: 1 };
const FAMILY_GRIND = { floral: -1, citrus: -1, stone: 0, berry: 1, choc: 0, heavy: 1, roasty: 1 };

function fmtSetting(g, v) {
  const r = Math.round(v * 1000) / 1000;
  if (g.fmt === "ode") { const whole = Math.floor(r + 1e-6); const n = Math.round((r - whole) * 3); return n === 0 ? `${whole}` : `${whole}, ${n} notch${n > 1 ? "es" : ""} coarser`; }
  if (g.fmt === "oxo") { const whole = Math.floor(r + 1e-6); return r - whole > 0.25 ? `${whole}, one micro coarser` : `${whole}`; }
  if (g.fmt === "dec") return `${r}`;
  if (g.fmt === "eg1") return `${(Math.round(r * 5) / 5).toFixed(1)} numbers past burr lock`;
  if (g.fmt === "kultra") { const v = Math.round(r * 10) / 10; return v >= 10 ? `1 full turn, then ${(v - 10).toFixed(1)}` : v.toFixed(1); }
  if (g.fmt === "clicks") return `${Math.round(r)} clicks`;
  if (g.fmt === "vario") { const n = Math.round(r); const mac = Math.min(10, Math.max(1, Math.round(n / 12) - 1)); const L = Math.min(25, Math.max(0, n - mac * 12)); return `${mac}${String.fromCharCode(65 + L)}`; }
  return `${Math.round(r)}`;
}
function microWord(g) { return g.fmt === "oxo" ? "one micro step" : g.fmt === "vario" ? "two micro letters" : g.fmt === "ode" ? "one notch" : g.unit === "clicks" ? "one click" : g.fmt === "dec" ? `${g.micro} on the dial` : "one setting"; }

/* Grind for a method. Returns {text, value, note} or {none:true,...}. */
function grindFor(gid, method, s, fam, extraMicro = 0) {
  const g = GRINDERS[gid];
  if (!g) return { none: true, text: "Pick a grinder" };
  if (g.blade) return { blade: true, text: method === "espresso" ? "A blade grinder can't make espresso." : "Medium, like coarse sand",
    note: "Blade grinders chop beans unevenly, so the cup mixes sour and bitter. A burr grinder is the biggest upgrade you can make." };
  const b = g.base[method];
  if (b == null) return { none: true, text: method === "espresso" ? "This grinder isn't built for espresso." : "This grinder is built into an espresso machine, so it only grinds for espresso.", note: g.note };
  let v = b;
  if (method === "espresso" && s.basket === "pressurized" && g.pressurized) v = g.pressurized;
  const aiden = method.startsWith("aiden");
  v += (aiden ? AIDEN_ROAST : ROAST_OFFSET)[s.roast] * roastSteps(g, method);
  if (method !== "espresso") v += ((aiden ? AIDEN_FAMILY_GRIND : FAMILY_GRIND)[fam] || 0) * g.micro;
  if (method === "espresso" && s.age === "fresh") v += g.micro; // very fresh coffee runs fast and gassy
  if (method === "espresso" && s.age === "old") v -= g.micro;
  if (s.decaf === "yes" && !aiden) v -= g.micro; // decaf extracts fast, so grind a touch finer (Fellow's Aiden decaf profiles don't)
  v += extraMicro * g.micro;
  v = Math.min(g.max, Math.max(g.min, Math.round(v / g.step) * g.step));
  let note = g.note;
  if (method === "espresso" && g.espressoNote) note = g.espressoNote;
  return { text: fmtSetting(g, v), value: v, note, warn: method === "espresso" && g.pressurizedOnly && s.basket !== "pressurized" };
}

const F = t => `${t}°F`;
const C = t => `${Math.round((t - 32) * 5 / 9)}°C`;
const temp = t => `${F(t)} (${C(t)})`;
const g1 = n => Math.round(n * 10) / 10;

/* ---------------- Fellow Aiden ---------------- */
/* Calibrated against 200 Fellow Drops "Fellow's Take" posts (Nov 2026). Fellow runs light washed
   coffees around 200-205F, fermented and experimental lots cooler (~195F), medium roasts ~203F,
   and dark roasts with a very hot bloom and cool pulses (~185F). Pulse temps step down. */
const AIDEN = {
  floral: { t: 202, r: 16.5, bR: 2.5, bS: 35, bT: +3, p: 4, gap: 23, fall: 4 },
  citrus: { t: 203, r: 16.5, bR: 2, bS: 40, bT: +3, p: 3, gap: 28, fall: 6 },
  stone:  { t: 203, r: 16, bR: 2.5, bS: 40, bT: +2, p: 3, gap: 28, fall: 3 },
  berry:  { t: 197, r: 16, bR: 3, bS: 45, bT: +3, p: 2, gap: 28, fall: 2 },
  choc:   { t: 204, r: 15.5, bR: 2.5, bS: 35, bT: +1, p: 3, gap: 23, fall: 2 },
  heavy:  { t: 203, r: 15.5, bR: 2, bS: 30, bT: +2, p: 2, gap: 28, fall: 0 },
  roasty: { t: 188, r: 16, bR: 2, bS: 30, bT: +20, p: 2, gap: 23, fall: 0 },
};
function aidenRecipe(s) {
  const { fam, why } = familyFor(s);
  const a = { ...AIDEN[fam] }, why2 = [];
  if ((s.roast === "light" || s.roast === "ultralight") && (fam === "choc" || fam === "heavy")) { a.t += 2; why2.push(["Temperature", "Plus 2°F because a light roast is dense and slow to give up sweetness."]); }
  if (s.roast === "ultralight") { a.t += 6; why2.push(["Temperature", "Plus 6°F for a very light, Nordic-style roast. These beans are dense and hard to extract. Fellow brews Drops from roasters like SEY and Hex at 210°F."]); }
  if (s.roast === "mediumdark" && fam !== "roasty") { a.t -= 2; why2.push(["Temperature", "Minus 2°F to keep a medium dark roast from drying out."]); }
  if (s.age === "fresh") { a.bR = 3; a.bS = 45; why2.push(["Bloom", "1:3 for 45 seconds. Coffee this fresh is full of gas that blocks water."]); }
  if (s.age === "mid") why2.push(["Temperature", "If it tastes flat, add 2°F next time. Coffee at 3 to 5 weeks has lost some aromatics."]);
  if (s.age === "old") { a.bS = 25; a.r = Math.max(15, a.r - 0.5); why2.push(["Ratio", "Tightened 0.5 to win back body on older coffee."]); }
  const cap = t => Math.min(210, Math.max(176, t)); // the Aiden's temperature range tops out at 210F
  // Dial-in: each tasting note changes one thing, in the order a barista would try it.
  const tweaks = [];
  let grindAdj = 0, sourN = 0, bitterN = 0;
  (s.tw ? s.tw.split(",") : []).filter(k => TWEAKS[k]).forEach((k, i) => {
    let did;
    const hotter = () => { if (a.t >= 210) { grindAdj -= 1; return "one grind step finer (already at the Aiden's 210°F max)"; } const n = Math.min(210, a.t + 3); const d = n - a.t; a.t = n; return `${d}°F hotter`; };
    if (k === "sour") { sourN++; if (sourN % 2) { grindAdj -= 1; did = "one grind step finer"; } else did = hotter(); }
    if (k === "bitter") { bitterN++; if (bitterN % 2) { grindAdj += 1; did = "one grind step coarser"; } else { a.t -= 3; did = "3°F cooler"; } }
    if (k === "thin") { a.r = Math.max(14.5, a.r - 0.5); did = `ratio tightened to 1:${a.r}`; }
    if (k === "hollow") { a.bS = Math.min(90, a.bS + 10); did = `bloom stretched to ${a.bS} seconds`; }
    if (k === "dry") { if (a.p > 1) { a.p -= 1; did = `one less pulse (${a.p})`; } else { grindAdj += 1; did = "one grind step coarser"; } }
    if (k === "flat") did = hotter();
    tweaks.push({ cup: i + 1, k, label: TWEAKS[k][0], did });
  });
  a.t = cap(a.t);
  const batch = s.size === "batch";
  const g = grindFor(s.grinder, batch ? "aidenBatch" : "aidenSingle", s, fam, grindAdj);
  const bloomT = cap(a.t + (a.bT || 0));
  const singleT = Array.from({ length: a.p }, (_, i) => cap(a.t - (a.p > 1 ? Math.round(a.fall * i / (a.p - 1)) : 0)));
  const batchT = a.t;
  const all = [bloomT, batchT, ...singleT];
  const mixed = all.some(x => x !== all[0]);
  const sections = [
    { title: "Profile", rows: [
      ["Temperature", mixed ? "Mixed (set per pulse below)" : temp(a.t)],
      ["Coffee-to-Water Ratio", `1:${a.r}`],
      ["Cold Brew", "Off"],
    ] },
    { title: "Bloom", rows: [
      ["Bloom", "On"],
      ["Bloom Ratio", `1:${a.bR}`],
      ["Bloom Time", `${a.bS}s`],
      ["Bloom Temperature", temp(bloomT)],
    ] },
    { title: `Single Serve Pulses${batch ? "" : " (what you'll brew)"}`, rows: [
      ["Number of Pulses", `${a.p}`],
      ["Time between pulses", `${a.gap}s`],
      ...singleT.map((x, i) => [`Pulse ${i + 1} temperature`, temp(x)]),
    ] },
    { title: `Batch Pulses${batch ? " (what you'll brew)" : ""}`, rows: [
      ["Number of Pulses", "1"],
      ["Time between pulses", `${a.gap}s`],
      ["Pulse 1 temperature", temp(batchT)],
    ] },
    { title: "Brewer and grinder", rows: [
      ["Basket", batch ? "Flat bottom, shower head on the three blue dots" : "Cone, shower head on the one green dot"],
      ["Grind", g.text],
    ] },
  ];
  if (a.fall) why2.push(["Pulse temps", `Step down from ${singleT[0]}°F to ${singleT[singleT.length - 1]}°F. Cooler late pulses keep the finish clean, the way Fellow builds its Drops profiles.`]);
  if (bloomT > a.t) why2.push(["Bloom temp", `${bloomT - a.t}°F hotter than the pulses to open the coffee up early.`]);
  if (s.decaf === "yes") why2.push(["Decaf", "Same grind as regular. Fellow's own Aiden decaf profiles don't grind finer, so neither does this."]);
  const rows = sections.flatMap(x => x.rows);
  const name = shortName(s, fam);
  return { fam, why, why2: famWhy(fam, "aiden").concat(why2), rows, sections, grind: g, name,
    taste: tasteChecks(fam), fixes: AIDEN_FIXES, tweaks, method: "aiden",
    tl: { bloomT, bloomS: a.bS, gap: a.gap, pulses: batch ? [batchT] : singleT } };
}
function famWhy(fam, m) {
  const t = {
    floral: [["Temperature", "Hot bloom to open it up, then pulses that cool as they go so the florals stay delicate."], ["Pulses", "More, shorter pulses for clarity."]],
    citrus: [["Ratio", "A little open so the acidity reads clean, not sharp."], ["Temperature", "Pulses step down hard so the acidity stays juicy, not sharp."]],
    stone:  [["Everything", "Close to defaults. Stone fruit coffees need a full, even extraction to taste sweet instead of tart."]],
    berry:  [["Temperature", "Cooler so fermented fruit doesn't turn boozy."], ["Bloom", "Long and wet to settle a coffee that's often full of gas."], ["Grind", "One step coarser and fewer pulses so the fruit stays distinct instead of muddy."]],
    choc:   [["Everything", "Close to defaults. Chocolate and caramel sit in the middle of the extraction."]],
    heavy:  [["Ratio", "Tighter for body."], ["Grind", "One step coarser, with longer gaps between pulses for contact time."]],
    roasty: [["Temperature", "A very hot bloom to wake up the grounds, then much cooler pulses to keep ash and bitterness out. Fellow brews its dark roast Drops this way."], ["Grind", "Coarser so the bitter compounds stay in the grounds."]],
  }[fam] || [];
  if (m === "espresso") return [];
  if (m === "aiden") return t.filter(x => x[0] !== "Grind" || fam === "heavy" || fam === "roasty");
  return t;
}
function tasteChecks(fam) {
  const t = {
    floral: ["Smell it before you sip. The florals should be there in the aroma.", "Look for a tea-like, light body. That's right for this coffee.", "Taste it hot and again as it cools. Florals read best warm, sweetness shows up cooler."],
    citrus: ["The acidity should be juicy, not sour. Juicy makes your mouth water in a good way.", "Check for sweetness under the brightness as it cools."],
    stone:  ["It should taste sweet first, then fruity. If it's tart before sweet, it's under-extracted.", "Taste again as it cools. The fruit should get rounder, not sharper."],
    berry:  ["The fruit should be clear, like you can name it. If it's a vague sweet blur, there's too much agitation.", "A little winey is fine. Boozy or vinegar is too far."],
    choc:   ["Look for a sweet, round middle and a clean finish.", "If it finishes dry or astringent, it went too far."],
    heavy:  ["Body should feel thick and syrupy, not muddy.", "The finish should be sweet. Bitterness that lingers means too much extraction."],
    roasty: ["It should be bittersweet, like dark chocolate, not ashy.", "If it tastes like smoke or char, drop the temperature next time."],
  };
  return t[fam];
}
/* Dial-in buttons for pour over, press and espresso: [label, what it usually means]. */
const DIAL = {
  pour: {
    sour:   ["Sour or sharp", "Under-extracted. First a finer grind, then hotter water if it's still sour."],
    bitter: ["Bitter or harsh", "Over-extracted. First a coarser grind, then cooler water if it's still bitter."],
    slow:   ["Drained slow", "The bed is choking. Two steps coarser."],
    fast:   ["Drained fast", "Water is running past the coffee. Two steps finer."],
    thin:   ["Thin or watery", "Not enough coffee for the water. Tighten the ratio."],
    flat:   ["Flat or dull", "Needs more energy. A bit more heat."],
  },
  press: {
    sour:   ["Sour or sharp", "Under-extracted. First a finer grind, then a longer steep."],
    bitter: ["Bitter or harsh", "Over-extracted. First a coarser grind, then a shorter steep."],
    thin:   ["Thin or watery", "Not enough coffee for the water. Tighten the ratio."],
    muddy:  ["Muddy or silty", "Too many fines in the cup. One step coarser, and press or pour gently."],
    flat:   ["Flat or dull", "Needs more energy. A bit more heat."],
  },
  espresso: {
    fast:   ["Ran fast, sour", "Water found an easy path. One step finer."],
    slow:   ["Ran slow, bitter", "The puck is choking. One step coarser."],
    sour:   ["On time but sour", "Under-extracted. Pull a longer shot."],
    bitter: ["On time but bitter", "Over-extracted. Pull a shorter shot."],
    thin:   ["Thin, watery body", "Needs more coffee in the basket. Up the dose by 1 g."],
  },
};
function dialLog(mode, tw) { return (tw ? tw.split(",") : []).filter(k => DIAL[mode][k]); }

/* Tasting buttons for the Aiden dial-in helper: [button label, what it usually means]. */
const TWEAKS = {
  sour:   ["Sour or sharp", "Under-extracted. First a finer grind, then more heat if it's still sour."],
  bitter: ["Bitter or harsh", "Over-extracted. First a coarser grind, then less heat if it's still bitter."],
  thin:   ["Thin or watery", "Not enough coffee for the water. Tighten the ratio."],
  hollow: ["Hollow middle", "The bloom didn't fully wet the grounds. Bloom longer."],
  dry:    ["Dry, astringent finish", "Mouth-drying, like strong black tea. Too much agitation, so fewer pulses."],
  flat:   ["Flat or dull", "Needs more energy. A bit more heat."],
};
const AIDEN_FIXES = [
  ["Sour, sharp", "Under-extracted", "One grind step finer"],
  ["Thin, watery", "Ratio too wide", "Tighten the ratio by 0.5"],
  ["Hollow, empty middle", "Under-extracted", "Bloom to 40 seconds"],
  ["Bitter, harsh", "Over-extracted", "One grind step coarser"],
  ["Dry, astringent finish (mouth-drying)", "Too much agitation", "Drop one pulse"],
  ["Ashy, smoky", "Too hot for the roast", "Minus 4°F"],
  ["Flat, dull", "Under-developed or old coffee", "Plus 3°F"],
  ["Muddy", "Too much agitation", "Drop one pulse"],
];

/* ---------------- pour over ---------------- */
const PO = {
  floral: { t: 208, r: 16.5, swirl: true },
  citrus: { t: 207, r: 16.5, swirl: true },
  stone:  { t: 205, r: 16, swirl: true },
  berry:  { t: 203, r: 16, swirl: false },
  choc:   { t: 203, r: 16, swirl: true },
  heavy:  { t: 202, r: 15.5, swirl: false },
  roasty: { t: 195, r: 16.5, swirl: false },
};
const DRIPPERS = {
  v60:    { name: "Hario V60", grind: "v60", target: { 1: "2:45", 2: "3:15" } },
  kalita: { name: "Kalita Wave", grind: "kalita", target: { 1: "3:00", 2: "3:30" } },
  chemex: { name: "Chemex", grind: "chemex", target: { 1: "3:45", 2: "4:15" } },
  pulsar: { name: "NextLevel Pulsar", grind: "chemex", target: { 1: "3:45", 2: "4:30" } },
};
const POUR_STYLES = {
  guide:    "Brew Guide (built for this coffee)",
  hoffmann: "James Hoffmann's V60",
  "46":     "Tetsu Kasuya's 4:6 method",
};
function pourRecipe(s) {
  const { fam, why } = familyFor(s);
  const p = { ...PO[fam] }, why2 = [];
  const style = s.dripper === "v60" && POUR_STYLES[s.style] ? s.style : "guide";
  if (s.roast === "ultralight") { p.t = Math.min(212, p.t + 4); why2.push(["Temperature", "Hotter for a very light, Nordic-style roast. These beans are dense and slow to extract."]); }
  const cups = s.cups === "2" ? 2 : 1;
  const dose = cups === 2 ? 30 : 15;
  if (s.dripper === "chemex" && cups === 1) why2.push(["Size", "A Chemex works best at 25 grams or more. Two cups will taste better than one."]);
  if (s.age === "old") { p.r = Math.max(15, p.r - 0.5); why2.push(["Ratio", "Tightened 0.5 to win back body on older coffee."]); }
  // dial-in changes
  const tweaks = []; let gAdj = 0, sourN = 0, bitterN = 0;
  dialLog("pour", s.tw).forEach((k, i) => {
    let did;
    const hot = n => { const v = Math.min(212, p.t + n); const d = v - p.t; p.t = v; return d ? `${d}°F hotter` : (gAdj -= 1, "one grind step finer (already at boiling)"); };
    if (k === "sour") { sourN++; if (sourN % 2) { gAdj -= 1; did = "one grind step finer"; } else did = hot(3); }
    if (k === "bitter") { bitterN++; if (bitterN % 2) { gAdj += 1; did = "one grind step coarser"; } else { p.t -= 3; did = "3°F cooler"; } }
    if (k === "slow") { gAdj += 2; did = "two grind steps coarser"; }
    if (k === "fast") { gAdj -= 2; did = "two grind steps finer"; }
    if (k === "thin") { p.r = Math.max(14.5, p.r - 0.5); did = `ratio tightened to 1:${p.r}`; }
    if (k === "flat") did = hot(3);
    tweaks.push({ cup: i + 1, k, label: DIAL.pour[k][0], did });
  });
  if (s.dripper === "pulsar") return pulsarRecipe(s, fam, why, p, why2, tweaks, gAdj);
  if (style === "hoffmann") return hoffmannV60(s, fam, why, p, why2, tweaks, gAdj);
  if (style === "46") return tetsu46(s, fam, why, p, why2, tweaks, gAdj);
  const water = Math.round(dose * p.r);
  const fresh = s.age === "fresh" || fam === "floral" || fam === "berry";
  const bloomW = Math.round(dose * (fresh ? 3 : 2));
  const bloomS = fresh ? 45 : 35;
  const d = DRIPPERS[s.dripper] || DRIPPERS.v60;
  const g = grindFor(s.grinder, d.grind, s, fam, (cups === 2 ? 1 : 0) + gAdj);
  const mid = Math.round(water * 0.6);
  const steps = [
    [`0:00`, `Pour ${bloomW} g to wet all the grounds. ${p.swirl ? "Swirl gently." : "Don't stir."} Wait ${bloomS} seconds.`],
    [`0:${bloomS}`, `Pour to ${mid} g in slow circles, staying off the paper.`],
    [`1:${bloomS === 45 ? "20" : "10"}`, `Pour to ${water} g.${p.swirl ? " Give it one gentle swirl to flatten the bed." : " Pour into the center to keep agitation low."}`],
    [`${d.target[cups]}`, `Drawdown should finish around here. Much later means grind coarser. Much sooner means grind finer.`],
  ];
  const rows = [
    ["Coffee", `${dose} g`], ["Water", `${water} g (1:${p.r})`], ["Water temp", temp(p.t)],
    ["Target time", d.target[cups]], ["Grind", g.text],
  ];
  return { fam, why, why2: famWhy(fam, "pour").filter(x => x[0] !== "Pulses").concat(why2), rows, steps, grind: g,
    name: shortName(s, fam), taste: tasteChecks(fam), fixes: POUR_FIXES, method: "pour", dripper: d.name, tweaks, dial: "pour" };
}
function pulsarRecipe(s, fam, why, p, why2, tweaks, gAdj) {
  const cups = s.cups === "2" ? 2 : 1;
  const dose = cups === 2 ? 30 : 20, r = Math.max(15.5, p.r + 0.5), water = Math.round(dose * r);
  const bloom = dose * 3, half = Math.round(bloom + (water - bloom) / 2);
  // Coarser than hand pour: start one step coarser than the Chemex setting.
  const g = grindFor(s.grinder, "chemex", s, fam, 1 + (cups === 2 ? 1 : 0) + gAdj);
  const target = DRIPPERS.pulsar.target[cups];
  const steps = [
    ["0:00", `Dry paper, valve closed, coffee in, dispersion cap on. Pour ${bloom} g to bloom and swirl gently so every ground is wet.`],
    ["0:45", `Open the valve fully. Pour to ${half} g, slow and steady, through the cap.`],
    ["1:30", `Pour to ${water} g. Leave the valve open and don't stir.`],
    [target, "Drawdown should finish around here. Much later means grind coarser or open the valve more. Much sooner means grind finer."],
  ];
  const rows = [["Coffee", `${dose} g`], ["Water", `${water} g (1:${r})`], ["Water temp", temp(p.t)], ["Target time", target], ["Grind", g.text]];
  why2.unshift(["Method", "The Pulsar steeps the bloom with the valve closed, then drains like a flat-bottom pour over. It wants a coarser grind than a V60, between pour over and batch brew. This is a simple starting recipe, close to NextLevel's basic one."]);
  return { fam, why, why2, rows, steps, grind: g, name: shortName(s, fam), taste: tasteChecks(fam), fixes: POUR_FIXES, method: "pour", dripper: "NextLevel Pulsar", tweaks, dial: "pour" };
}
function hoffmannV60(s, fam, why, p, why2, tweaks, gAdj) {
  const cups = s.cups === "2" ? 2 : 1;
  const dose = cups === 2 ? 30 : 15, water = cups === 2 ? 500 : 250;
  const g = grindFor(s.grinder, "v60", s, fam, (cups === 2 ? 1 : 0) + gAdj);
  const steps = [
    ["0:00", `Pour ${dose * 2} g to bloom. Swirl until all the grounds are wet.`],
    ["0:45", `Pour to ${Math.round(water * 0.6)} g within 30 seconds.`],
    ["1:15", `Pour to ${water} g within 30 seconds, a bit more gently.`],
    ["1:45", "Stir once each way with a spoon, then give the V60 a gentle swirl. Let it drain."],
    [cups === 2 ? "3:30" : "3:00", "Drawdown should finish around here."],
  ];
  const rows = [["Coffee", `${dose} g`], ["Water", `${water} g (1:16.7)`], ["Water temp", temp(p.t)], ["Target time", steps[4][0]], ["Grind", g.text]];
  why2.unshift(["Method", "Hoffmann's Ultimate V60: a big bloom, two timed pours, then a stir and swirl for an even drawdown. The water temperature and grind still come from your coffee."]);
  return { fam, why, why2, rows, steps, grind: g, name: shortName(s, fam), taste: tasteChecks(fam), fixes: POUR_FIXES, method: "pour", dripper: "James Hoffmann's V60", tweaks, dial: "pour" };
}
function tetsu46(s, fam, why, p, why2, tweaks, gAdj) {
  const cups = s.cups === "2" ? 2 : 1;
  const dose = cups === 2 ? 30 : 20, water = dose * 15, pour = water / 5;
  const g = grindFor(s.grinder, "v60", s, fam, 3 + gAdj);
  const steps = [0, 45, 90, 135, 180].map((sec, i) => [`${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`,
    i === 0 ? `Pour ${pour} g (sweetness and acidity are set by the first two pours).` : i === 1 ? `Pour to ${pour * 2} g.` : `Pour to ${pour * (i + 1)} g (the last three pours set the strength).`]);
  steps.push(["3:30", "Lift the dripper off, even if a little water is left."]);
  const rows = [["Coffee", `${dose} g`], ["Water", `${water} g (1:15)`], ["Water temp", temp(p.t)], ["Total time", "3:30"], ["Grind", g.text]];
  why2.unshift(["Method", `Tetsu Kasuya's 4:6: five equal pours of ${pour} g, 45 seconds apart, on a coarse grind. For a sweeter cup, make the first pour smaller and the second bigger. For a brighter cup, do the opposite.`]);
  return { fam, why, why2, rows, steps, grind: g, name: shortName(s, fam), taste: tasteChecks(fam), fixes: POUR_FIXES, method: "pour", dripper: "Tetsu Kasuya's 4:6 method", tweaks, dial: "pour" };
}

/* ---------------- French press, AeroPress and other steeped brewers ---------------- */
const PRESS_BREWERS = {
  frenchpress: { name: "French press", grind: "frenchpress", gear: "french-press" },
  aeropress:   { name: "AeroPress", grind: "aeropress", gear: "aeropress", oneCup: true },
  switch:      { name: "Hario Switch", grind: "v60", gear: "hario-switch" },
  clever:      { name: "Clever Dripper", grind: "chemex", gear: "clever" },
};
const PRESS_FIXES = [
  ["Sour, sharp", "Under-extracted", "One grind step finer"],
  ["Bitter, harsh", "Over-extracted", "One grind step coarser"],
  ["Muddy, silty", "Too many fines", "One step coarser and press gently"],
  ["Thin", "Ratio too wide", "Tighten the ratio by 0.5"],
];
const mmss = sec => `${Math.floor(sec / 60)}:${String(Math.round(sec % 60)).padStart(2, "0")}`;
function pressRecipe(s) {
  const { fam, why } = familyFor(s);
  const b = PRESS_BREWERS[s.brewer] || PRESS_BREWERS.frenchpress;
  const p = { ...PO[fam] }, why2 = [];
  p.r = Math.max(15, p.r - 0.5); // immersion pulls more body, so a touch stronger
  if (s.roast === "ultralight") { p.t = Math.min(212, p.t + 4); why2.push(["Temperature", "Hotter for a very light, Nordic-style roast."]); }
  if (s.age === "old") { p.r = Math.max(14.5, p.r - 0.5); why2.push(["Ratio", "Tightened 0.5 to win back body on older coffee."]); }
  let steep = { frenchpress: 240, aeropress: 120, switch: 120, clever: 150 }[s.brewer] || 240;
  if (fam === "roasty" || fam === "heavy") steep -= 30;
  if (s.roast === "light" || s.roast === "ultralight") steep += 30;
  const tweaks = []; let gAdj = 0, sourN = 0, bitterN = 0;
  dialLog("press", s.tw).forEach((k, i) => {
    let did;
    if (k === "sour") { sourN++; if (sourN % 2) { gAdj -= 1; did = "one grind step finer"; } else { steep += 30; did = "steep 30 seconds longer"; } }
    if (k === "bitter") { bitterN++; if (bitterN % 2) { gAdj += 1; did = "one grind step coarser"; } else { steep = Math.max(60, steep - 30); did = "steep 30 seconds shorter"; } }
    if (k === "thin") { p.r = Math.max(14, p.r - 0.5); did = `ratio tightened to 1:${p.r}`; }
    if (k === "muddy") { gAdj += 1; did = "one grind step coarser"; }
    if (k === "flat") { p.t = Math.min(212, p.t + 3); did = "hotter water"; }
    tweaks.push({ cup: i + 1, k, label: DIAL.press[k][0], did });
  });
  const cups = b.oneCup ? 1 : (s.cups === "2" ? 2 : 1);
  if (b.oneCup && s.cups === "2") why2.push(["Size", "An AeroPress makes one cup at a time. Brew it twice for two."]);
  const dose = cups === 2 ? 30 : 15;
  const water = Math.min(b.oneCup ? 250 : 1000, Math.round(dose * p.r));
  const g = grindFor(s.grinder, b.grind, s, fam, (cups === 2 && s.brewer !== "frenchpress" ? 1 : 0) + gAdj);
  let steps;
  if (s.brewer === "aeropress") steps = [
    [mmss(0), `Put the AeroPress on your mug with a rinsed paper filter. Add the coffee, then pour all ${water} g of water.`],
    [mmss(10), "Put the plunger in about 1 cm so it stops dripping."],
    [mmss(steep), "Hold the plunger and swirl the AeroPress gently."],
    [mmss(steep + 30), "Press slowly and evenly for about 30 seconds. Stop at the hiss."],
    [mmss(steep + 60), "Done."],
  ];
  else if (s.brewer === "switch") steps = [
    [mmss(0), `Close the valve. Add the coffee, then pour all ${water} g of water.`],
    [mmss(30), "Give it one gentle swirl so all the grounds are wet."],
    [mmss(steep), "Open the valve and let it drain."],
    [mmss(steep + 60), "Drawdown should be about done."],
  ];
  else if (s.brewer === "clever") steps = [
    [mmss(0), `Set the Clever on the counter. Add the coffee, then pour all ${water} g of water.`],
    [mmss(30), "Stir gently 3 or 4 times so all the grounds are wet."],
    [mmss(steep), "Stir once more, then set it on your mug to drain."],
    [mmss(steep + 75), "Drawdown should be about done."],
  ];
  else steps = [
    [mmss(0), `Add the coffee, then pour all ${water} g of water. Don't stir yet.`],
    [mmss(steep), "Stir the crust on top 3 times with a spoon. Scoop off the foam."],
    [mmss(steep + 300), "Plunge just to the surface, not all the way down. Pour slowly so the sludge stays behind."],
  ];
  const total = steps[steps.length - 1][0];
  const rows = [["Coffee", `${dose} g`], ["Water", `${water} g (1:${p.r})`], ["Water temp", temp(p.t)], ["Steep", mmss(steep)], ["Total time", total], ["Grind", g.text]];
  if (s.brewer === "frenchpress") why2.unshift(["Method", "James Hoffmann's French press method: steep, break the crust, then wait 5 more minutes so the fines sink. Pressing only to the surface keeps the cup clean."]);
  if (fam === "roasty" || fam === "heavy") why2.push(["Steep", "A bit shorter so a dark or heavy coffee doesn't turn bitter."]);
  if (s.roast === "light" || s.roast === "ultralight") why2.push(["Steep", "30 seconds longer. Light roasts are slow to give up sweetness."]);
  return { fam, why, why2: famWhy(fam, "pour").filter(x => x[0] !== "Pulses").concat(why2), rows, steps, grind: g,
    name: shortName(s, fam), taste: tasteChecks(fam), fixes: PRESS_FIXES, method: "press", dripper: b.name, tweaks, dial: "press" };
}
const POUR_FIXES = [
  ["Sour, sharp", "Under-extracted", "One grind step finer"],
  ["Bitter, harsh", "Over-extracted", "One grind step coarser"],
  ["Drains slow, cup is bitter", "Grind too fine or too many fines", "Two steps coarser"],
  ["Drains fast, cup is weak", "Grind too coarse", "Two steps finer"],
  ["Flat, nothing there", "Water too cool", "Plus 3°F"],
  ["Thin", "Ratio too wide", "Tighten the ratio by 0.5"],
];

/* ---------------- espresso ---------------- */
const ESP = {
  ultralight: { ratio: 2.5, time: 30, t: 203 },
  light:      { ratio: 2.5, time: 30, t: 201 },
  medium:     { ratio: 2, time: 28, t: 199 },
  mediumdark: { ratio: 2, time: 27, t: 197 },
  dark:       { ratio: 1.8, time: 25, t: 194 },
};
function espRecipe(s) {
  const { fam, why } = familyFor(s);
  const e = { ...ESP[s.roast] }, why2 = [];
  if ((s.roast === "light" || s.roast === "ultralight") && (fam === "stone" || fam === "berry")) { e.ratio = 2.3; why2.push(["Ratio", "1:2.3 keeps fruity light roasts sweet without going thin."]); }
  if (s.roast === "medium" && (fam === "floral" || fam === "citrus")) { e.ratio = 2.2; why2.push(["Ratio", "A slightly longer shot opens up the brighter notes."]); }
  if ((s.roast === "light" || s.roast === "ultralight")) why2.push(["Pre-infusion", "If your machine has it, use 5 to 8 seconds. Light roasts extract more evenly with it. Count it in the shot time."]);
  if (s.roast === "dark") why2.push(["Temperature", "Lower to keep dark roasts from tasting burnt."]);
  if (s.age === "fresh") why2.push(["Rest", "Espresso from beans under a week old runs fast and foamy. Let them rest to day 7 if you can. The grind is one step coarser to help."]);
  let dose = +s.dose || 18;
  const tweaks = []; let gAdj = 0;
  dialLog("espresso", s.tw).forEach((k, i) => {
    let did;
    if (k === "fast") { gAdj -= 1; did = "one grind step finer"; }
    if (k === "slow") { gAdj += 1; did = "one grind step coarser"; }
    if (k === "sour") { e.ratio = Math.round((e.ratio + 0.2) * 10) / 10; did = `longer shot, 1:${e.ratio}`; }
    if (k === "bitter") { e.ratio = Math.max(1.5, Math.round((e.ratio - 0.2) * 10) / 10); did = `shorter shot, 1:${e.ratio}`; }
    if (k === "thin") { dose = Math.min(22, dose + 1); did = `dose up to ${dose} g`; }
    tweaks.push({ cup: i + 1, k, label: DIAL.espresso[k][0], did });
  });
  const out = Math.round(dose * e.ratio);
  const g = grindFor(s.grinder, "espresso", s, fam, gAdj);
  const rows = [
    ["Dose", `${dose} g`], ["Yield", `${out} g (1:${e.ratio})`], ["Shot time", `${e.time} seconds, counted from when you press start (pre-infusion included)`],
    ["Brew temp", temp(e.t)], ["Basket", s.basket === "pressurized" ? "Pressurized (double wall)" : "Unpressurized (single wall)"], ["Grind", g.text],
  ];
  const DRINKS = {
    latte:      ["Milk", "Steam about 200 ml of milk to a thin, glossy foam. Pour it in last."],
    cappuccino: ["Milk", "Steam about 120 ml of milk with more air for a thick foam."],
    flatwhite:  ["Milk", "Steam about 100 ml of milk with very little air for a silky, thin foam."],
    americano:  ["Water", "Start with 120 to 180 g of hot water, then pour the shot on top."],
  };
  if (DRINKS[s.drink]) rows.splice(2, 0, DRINKS[s.drink]);
  if (["latte", "cappuccino", "flatwhite"].includes(s.drink) && (s.roast === "light" || s.roast === "ultralight")) why2.push(["Milk", "Milk mutes bright light roasts. If the drink tastes flat, try a slightly shorter shot for more punch."]);
  if (dose < 18) why2.push(["Dose", `${dose} g needs a smaller basket. Too little coffee in a big basket runs fast and sour.`]);
  if (dose > 18) why2.push(["Dose", `${dose} g needs a larger basket. Overfilling a standard 18 g basket can choke the shot.`]);
  return { fam, why, why2, rows, grind: g, name: shortName(s, fam), taste: tasteChecks(fam), fixes: ESP_FIXES, method: "espresso", out, time: e.time, tweaks, dial: "espresso" };
}
const ESP_FIXES = [
  ["Fast and sour", "Grind too coarse", "One grind step finer"],
  ["Slow and bitter", "Grind too fine", "One grind step coarser"],
  ["On time but sour", "Under-extracted", "Pull 4 g longer, or plus 2°F"],
  ["On time but bitter", "Over-extracted", "Pull 4 g shorter, or minus 2°F"],
  ["Spurts or blond streaks", "Channeling", "Break up clumps before tamping and tamp level"],
];

function shortName(s, fam) {
  const code = { ethiopia:"ETH", kenya:"KEN", colombia:"COL", brazil:"BRA", guatemala:"GUA", costarica:"CR", panama:"PAN", honduras:"HON",
    elsalvador:"ELS", nicaragua:"NIC", mexico:"MEX", peru:"PER", bolivia:"BOL", ecuador:"ECU", rwanda:"RWA", burundi:"BUR", tanzania:"TAN",
    uganda:"UGA", sumatra:"SUM", png:"PNG", yemen:"YEM", india:"IND", blend:"BLEND" }[s.origin] || "COF";
  const word = { floral: "Floral", citrus: "Bright", stone: "Sweet", berry: "Fruit", choc: "Choc", heavy: "Body", roasty: "Dark" }[fam];
  const r = { ultralight: "VL", light: "L", medium: "M", mediumdark: "MD", dark: "D" }[s.roast] || "";
  return `${code} ${word} ${r}${s.size === "batch" ? "B" : ""}`.slice(0, 12).trim();
}

/* ---------------- gear ---------------- */
const GEAR = {
  "fellow-aiden":       { name: "Fellow Aiden", q: "Fellow Aiden precision coffee maker", why: "The brewer these profiles are built for." },
  "fellow-ode-2":       { name: "Fellow Ode Gen 2", q: "Fellow Ode Brew Grinder Gen 2", why: "Flat burr grinder built for filter coffee. Great match for the Aiden and pour over." },
  "fellow-opus-2":      { name: "Fellow Opus 2", q: "Fellow Opus 2 conical burr grinder", why: "Fellow's newer all-rounder. Stepless, bigger burrs, espresso to cold brew." },
  "fellow-opus":        { name: "Fellow Opus", q: "Fellow Opus conical burr grinder", why: "One grinder for espresso and filter at a fair price." },
  "baratza-encore":     { name: "Baratza Encore", q: "Baratza Encore conical burr grinder", why: "The classic starter burr grinder for drip and pour over." },
  "baratza-encore-esp": { name: "Baratza Encore ESP", q: "Baratza Encore ESP grinder", why: "Starter grinder with real espresso steps and good filter range." },
  "baratza-virtuoso":   { name: "Baratza Virtuoso+", q: "Baratza Virtuoso+ grinder", why: "A step up from the Encore for filter coffee, with a timer." },
  "oxo-8717000":        { name: "OXO Brew Conical Burr Grinder", q: "OXO Brew Conical Burr Coffee Grinder 8717000", why: "Budget burr grinder that handles drip and pour over well." },
  "breville-sgp":       { name: "Breville Smart Grinder Pro", q: "Breville Smart Grinder Pro BCG820", why: "60 settings and timed dosing. Strongest on espresso." },
  "comandante-c40":     { name: "Comandante C40 MK4", q: "Comandante C40 MK4 hand grinder", why: "The hand grinder most pour over recipes are written for." },
  "timemore-c2":        { name: "Timemore Chestnut C2", q: "Timemore Chestnut C2 manual grinder", why: "Best value hand grinder for pour over and French press." },
  "timemore-078s":      { name: "Timemore Sculptor 078S", q: "Timemore Sculptor 078S electric coffee grinder", why: "78mm flat burr grinder that handles espresso and pour over, with adjustable RPM." },
  "timemore-078":       { name: "Timemore Sculptor 078", q: "Timemore Sculptor 078 electric coffee grinder", why: "78mm flat burrs tuned for filter clarity. Pour over and French press only." },
  "fiorenzato-pietro":  { name: "Fiorenzato Pietro", q: "Fiorenzato Pietro Pro Brew manual coffee grinder", why: "58mm flat burr hand grinder. The M-Modal burrs are built for pour over." },
  "femobook-a2":        { name: "Femobook A2", q: "Femobook A2 electric coffee grinder", why: "Small battery grinder shaped like a hand grinder. Good for pour over and travel." },
  "timemore-s5-pro":    { name: "Timemore Chestnut S5 Pro", q: "Timemore Chestnut S5 Pro manual coffee grinder", why: "48mm hand grinder with an outside dial. Espresso to French press." },
  "1zpresso-q2":        { name: "1Zpresso Q2", q: "1Zpresso Q2 manual coffee grinder", why: "Small, light hand grinder for pour over, AeroPress and travel." },
  "kingrinder-k6":      { name: "KINGrinder K6", q: "KINGrinder K6 manual coffee grinder", why: "Budget hand grinder with an outside dial. Espresso to French press." },
  "pulsar":             { name: "NextLevel Pulsar", q: "NextLevel Pulsar dripper", why: "Flat-bottom dripper with a valve. Steep the bloom, then let it drain." },
  "1zpresso-k-ultra":   { name: "1Zpresso K-Ultra", q: "1Zpresso K-Ultra manual coffee grinder", why: "Hand grinder with an outside dial. Pour over to espresso in one turn." },
  "baratza-vario-w-plus": { name: "Baratza Vario W+", q: "Baratza Vario W+ grinder", why: "54mm steel flat burrs with a built-in scale. Strong for pour over." },
  "baratza-vario-plus": { name: "Baratza Vario+", q: "Baratza Vario+ grinder", why: "54mm ceramic flat burrs with macro and micro steps. Handles espresso and filter." },
  "1zpresso-zp6":       { name: "1Zpresso ZP6 Special", q: "1Zpresso ZP6 Special manual coffee grinder", why: "Hand grinder built for pour over clarity, with an outside dial." },
  "weber-eg1":          { name: "Weber Workshops EG-1", q: "Weber Workshops EG-1 coffee grinder", why: "80mm flat burr single dose grinder for espresso and filter." },
  "breville-barista-express": { name: "Breville Barista Express", q: "Breville Barista Express BES870XL", why: "Espresso machine with a built-in grinder. The most common home setup." },
  "breville-barista-pro": { name: "Breville Barista Pro", q: "Breville Barista Pro BES878", why: "Faster heat-up and a finer grind range than the Express." },
  "aeropress":          { name: "AeroPress", q: "AeroPress Original coffee maker", why: "Cheap, tough and forgiving. Hard to make a bad cup." },
  "french-press":       { name: "Espro P7 French press", q: "Espro P7 French press", why: "Double filter, so far less sludge in the cup." },
  "hario-switch":       { name: "Hario Switch", q: "Hario Switch immersion dripper 02", why: "A V60 with a valve. Steep, then drain. Very consistent." },
  "clever":             { name: "Clever Dripper", q: "Clever Coffee Dripper large", why: "Steep and drain in one cone. Simple and forgiving." },
  "milk-pitcher":       { name: "Milk frothing pitcher", q: "stainless steel milk frothing pitcher 12 oz", why: "A 12 oz pitcher makes latte art and steaming much easier." },
  "niche-zero":         { name: "Niche Zero", q: "Niche Zero grinder", why: "Single dose grinder known for espresso with low retention." },
  "hario-v60":          { name: "Hario V60 dripper", q: "Hario V60 02 dripper", why: "The standard cone for pour over." },
  "chemex":             { name: "Chemex 6-cup", q: "Chemex 6 cup classic", why: "Thick filters for a very clean cup. Brew two cups or more." },
  "kalita":             { name: "Kalita Wave 185", q: "Kalita Wave 185 dripper", why: "Flat bottom dripper that's more forgiving than a V60." },
  "stagg-ekg":          { name: "Fellow Stagg EKG kettle", q: "Fellow Stagg EKG electric kettle", why: "Gooseneck kettle that holds an exact temperature." },
  "scale":              { name: "Timemore Black Mirror scale", q: "Timemore Black Mirror Basic coffee scale", why: "A scale with a timer. Every recipe here is in grams." },
  "bambino":            { name: "Breville Bambino Plus", q: "Breville Bambino Plus espresso machine", why: "Small espresso machine with pre-infusion and auto milk." },
  "wdt":                { name: "WDT tool", q: "espresso WDT distribution tool needle", why: "Breaks up clumps before tamping. Cheap fix for channeling." },
};
function gearLink(id) {
  if (LINKS[id]) return LINKS[id];
  const g = GEAR[id] || { q: id };
  return `https://www.amazon.com/s?k=${encodeURIComponent(g.q)}${AMAZON_TAG ? `&tag=${encodeURIComponent(AMAZON_TAG)}` : ""}`;
}
const BEANS_LINK = () => LINKS.trade || "https://www.drinktrade.com/";

/* ---------------- export for tests ---------------- */
if (typeof module !== "undefined") module.exports = { matchNotes, NOTE_WORDS, ORIGINS, GRINDERS, FAMILIES, familyFor, grindFor, aidenRecipe, pourRecipe, pressRecipe, espRecipe, gearLink, fmtSetting, DIAL, PRESS_BREWERS, POUR_STYLES };

/* ---------------- page ---------------- */
if (typeof document !== "undefined") (function () {
  const MODE = document.body.dataset.mode; // aiden | pour | press | espresso
  const $ = id => document.getElementById(id);
  const esc = x => String(x).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const opt = (v, t, sel) => `<option value="${esc(v)}"${v === sel ? " selected" : ""}>${esc(t)}</option>`;

  const DEF = { origin: "ethiopia", region: "", process: "washed", varietal: "", roast: "light", age: "peak", decaf: "no", tw: "", notes: [],
    grinder: MODE === "espresso" ? "baratza-encore-esp" : "fellow-ode-2", size: "single", dripper: "v60", cups: "1", basket: "unpressurized",
    brewer: document.body.dataset.brewer || "frenchpress", style: "guide", drink: "straight", dose: "18" };
  const readHash = () => { s = { ...DEF }; try { const h = new URLSearchParams(location.hash.slice(1)); h.forEach((v, k) => { if (k in DEF) s[k] = k === "notes" ? v.split(",").filter(x => FAMILIES[x]) : v; }); } catch (_) {} };
  let s = { ...DEF };
  try { const h = new URLSearchParams(location.hash.slice(1)); h.forEach((v, k) => { if (k in DEF) s[k] = k === "notes" ? v.split(",").filter(x => FAMILIES[x]) : v; }); } catch (_) {}
  if (!ORIGINS[s.origin]) s.origin = DEF.origin;
  if (!GRINDERS[s.grinder]) s.grinder = DEF.grinder;

  function fillSelects() {
    $("origin").innerHTML = Object.entries(ORIGINS).map(([k, o]) => opt(k, o.name, s.origin)).join("");
    const o = ORIGINS[s.origin];
    if (!o.procs.includes(s.process)) s.process = o.procs[0];
    if ($("regionList")) $("regionList").innerHTML = o.regions.map(r => `<option value="${esc(r)}"></option>`).join("");
    if (document.activeElement !== $("region")) $("region").value = s.region;
    $("process").innerHTML = o.procs.map(p => opt(p, PROC_NAME[p], s.process)).join("");
    const vs = ORIGIN_VARS[s.origin] || [];
    if (s.varietal && !vs.includes(s.varietal)) s.varietal = "";
    $("varietal").innerHTML = opt("", VARIETALS[""], s.varietal) + vs.map(k => opt(k, VARIETALS[k], s.varietal)).join("");
    $("varietal").disabled = !vs.length;
    $("age").innerHTML = Object.entries(AGES).map(([k, v]) => opt(k, v, s.age)).join("");
    if ($("decaf")) $("decaf").value = s.decaf;
    const gs = Object.entries(GRINDERS);
    $("grinder").innerHTML = gs.map(([k, g]) => opt(k, g.name, s.grinder)).join("");
    document.querySelectorAll("[data-roast]").forEach(b => b.classList.toggle("on", b.dataset.roast === s.roast));
    $("notes").innerHTML = Object.entries(FAMILIES).map(([k, f]) => `<button type="button" class="chip${s.notes.includes(k) ? " on" : ""}" data-note="${k}" title="${esc(f.eg)}">${esc(f.name)}</button>`).join("");
    if (!$("noteText")) {
      const box = document.createElement("div"); box.className = "notetype";
      box.innerHTML = `<input id="noteText" type="text" autocomplete="off" placeholder="Or type the notes, e.g. lemongrass, black tea, turbinado" aria-label="Type the tasting notes from the bag"><p class="hint" id="noteMatch"></p>`;
      $("notes").after(box);
      $("noteText").addEventListener("input", e => {
        const { hits, left } = matchNotes(e.target.value);
        const fams = [...new Set(hits.map(h => h.f))].slice(0, 2);
        s.notes = fams;
        const shown = hits.map(h => `${esc(h.w)} → ${esc(FAMILIES[h.f].name.toLowerCase())}`).join("; ");
        $("noteMatch").innerHTML = e.target.value.trim() ? (shown ? `Matched: ${shown}.` : "No match yet.") + (left.length ? ` Not recognized: ${esc(left.join(", "))}. Pick the closest group above.` : "") : "";
        document.querySelectorAll("[data-note]").forEach(b => b.classList.toggle("on", s.notes.includes(b.dataset.note)));
        render();
      });
    }
    if ($("size")) $("size").value = s.size;
    if ($("dripper")) $("dripper").value = s.dripper;
    if ($("cups")) $("cups").value = s.cups;
    if ($("basket")) $("basket").value = s.basket;
    ["brewer", "style", "drink", "dose"].forEach(k => { if ($(k)) $(k).value = s[k]; });
    if ($("style")) $("style").closest("label").style.display = s.dripper === "v60" ? "" : "none";
    document.querySelectorAll(".methods a").forEach(a => a.classList.toggle("on", a.dataset.m === (MODE === "press" ? (s.brewer === "aeropress" ? "aeropress" : "frenchpress") : MODE)));
  }

  function table(rows) { return `<table class="rt">${rows.map(r => `<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join("")}</table>`; }

  const GI = {
    grinder: '<rect x="7" y="9" width="10" height="11" rx="2"/><path d="M8 9l1-5h6l1 5M10 14h4"/>',
    hand: '<path d="M8 8h8v12H8zM12 8V4h6"/><circle cx="18" cy="4" r="1.2"/>',
    brewer: '<path d="M6 4h12v11a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3zM18 7h2v5h-2M9 8h6"/>',
    espresso: '<rect x="4" y="4" width="16" height="7" rx="1.5"/><path d="M8 11v3h8v-3M9 17h6v3H9zM7 20h10"/>',
    scale: '<rect x="3" y="11" width="18" height="8" rx="2"/><path d="M6 11V9h12v2M9 15h6"/>',
    kettle: '<path d="M6 10h10v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2zM16 12l5-5M9 10V7h4v3"/>',
    dripper: '<path d="M4 6h16l-6 8h-4zM8 19h8M10 14v5M14 14v5"/>',
    press: '<rect x="7" y="8" width="10" height="12" rx="1.5"/><path d="M12 3v9M9 12h6M17 11h2v5h-2"/>',
    tool: '<path d="M12 3v12M9 6v9M15 6v9M8 15h8v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2z"/>',
    pitcher: '<path d="M7 6h9l-1 14H8zM16 8h2l-2 5M6 6l-2-2"/>'
  };
  function gearIcon(id) {
    const k = id === "fellow-aiden" ? "brewer" : /bambino|barista-express|barista-pro/.test(id) ? "espresso" : id === "scale" ? "scale" : id === "stagg-ekg" ? "kettle"
      : /v60|kalita|switch|clever|chemex|pulsar/.test(id) ? "dripper" : /french-press|aeropress/.test(id) ? "press" : id === "wdt" ? "tool" : id === "milk-pitcher" ? "pitcher"
      : /comandante|c2|kingrinder|1zpresso|k6/.test(id) ? "hand" : "grinder";
    return `<svg class="g-ic" viewBox="0 0 24 24" aria-hidden="true">${GI[k]}</svg>`;
  }
  function gearCard(ids, title) {
    return `<div class="gear"><h3>${esc(title)}</h3><div class="gear-grid">${ids.filter(i => GEAR[i]).map(i => `<a class="g" href="${esc(gearLink(i))}" target="_blank" rel="sponsored nofollow noopener" data-gear="${i}">${gearIcon(i)}<b>${esc(GEAR[i].name)}</b><span>${esc(GEAR[i].why)}</span><em>Check price &rsaquo;</em></a>`).join("")}</div></div>`;
  }


  // Brew timeline: the recipe drawn as blocks over time, with a playhead.
  function tlSegs(R) {
    if (R.tl) {
      const t = R.tl, segs = [{ l: "Bloom", s: `${t.bloomT}°F`, d: t.bloomS, k: "bloom", temp: t.bloomT }];
      t.pulses.forEach((x, i) => segs.push({ l: t.pulses.length > 1 ? `Pulse ${i + 1}` : "Pulse", s: `${x}°F`, d: t.gap, k: "pulse", temp: x }));
      return { segs, end: null };
    }
    if (R.method === "espresso") {
      const pre = s.roast === "light" || s.roast === "ultralight" ? 6 : 0, segs = [];
      if (pre) segs.push({ l: "Pre-infuse", s: "", d: pre, k: "bloom" });
      segs.push({ l: "Shot", s: `${R.out} g out`, d: R.time - pre, k: "pulse" });
      return { segs, end: "Stop" };
    }
    if (!R.steps) return null;
    const at = R.steps.map(x => toSec(x[0])), segs = [];
    for (let i = 0; i < R.steps.length - 1; i++) {
      const txt = R.steps[i][1], d = at[i + 1] - at[i];
      let l = "Wait", sub = "", k = "wait", m;
      if ((m = txt.match(/pour all (\d+) g/i))) { l = d < 30 ? "Fill" : "Steep"; sub = `all ${m[1]} g`; k = "steep"; }
      else if ((m = txt.match(/Pour (to )?(\d+) g/))) { const bloom = i === 0; l = bloom ? "Bloom" : "Pour"; sub = (m[1] ? "to " : "") + m[2] + " g"; k = bloom ? "bloom" : "pulse"; }
      else if (/plunger in/i.test(txt)) { l = "Steep"; k = "steep"; }
      else if (/^Stir/.test(txt)) { l = "Stir"; sub = d > 90 ? "then settle" : ""; k = "steep"; }
      else if (/swirl/i.test(txt)) { l = "Swirl"; k = "steep"; }
      else if (/Open the valve|set it on your mug/i.test(txt)) { l = "Drain"; k = "wait"; }
      else if (/Press slowly/i.test(txt)) { l = "Press"; k = "pulse"; }
      if (d > 0) segs.push({ l, s: sub, d, k });
    }
    const last = R.steps[R.steps.length - 1][1];
    return { segs, end: /Lift/.test(last) ? "Lift" : /Plunge/.test(last) ? "Plunge and pour" : "Done" };
  }
  function tempColor(t) { const k = Math.max(0, Math.min(1, (t - 190) / 20)); return `hsl(${Math.round(38 - k * 26)} ${Math.round(62 + k * 10)}% ${Math.round(56 - k * 14)}%)`; }
  function sceneKind() { return MODE === "aiden" ? "aiden" : MODE === "espresso" ? "espresso" : MODE === "pour" ? "pour" : s.brewer === "aeropress" ? "aeropress" : s.brewer === "frenchpress" ? "frenchpress" : "pour"; }
  let BA = null;
  function timelineHTML(R) {
    const T = tlSegs(R); if (!T || !T.segs.length || !window.BrewScene) { BA = null; return ""; }
    const total = T.segs.reduce((a, x) => a + x.d, 0);
    BA = { segs: T.segs, total, kind: sceneKind(), brewer: MODE === "press" ? s.brewer : "" };
    const mm = v => `${Math.floor(v / 60)}:${String(Math.round(v % 60)).padStart(2, "0")}`;
    return `<div class="ba" id="bt" data-total="${total}"><div class="ba-scene" id="baScene">${BrewScene.svg(BA.kind)}</div>
      <div><div class="ba-top"><b>Brew along</b><button type="button" class="bt-play" id="btPlay">&#9654; Play</button></div>
      <div class="ba-now" id="baNow">Ready<span>Tap Play for a quick preview, or start the timer and it follows along.</span></div></div>
      <div><div class="ba-bar">${T.segs.map(x => `<i class="${x.k}" style="flex-basis:calc(${x.d / total * 100}% - 2px)" title="${esc(x.l)}"></i>`).join("")}<div class="ba-fill" id="baFill"></div></div>
      <div class="ba-axis"><span>0:00</span><span>${T.end ? esc(T.end) + " " : ""}${mm(total)}</span></div></div></div>`;
  }
  function baState(frac) {
    const { segs, total, kind } = BA, t = frac * total; let acc = 0, i = 0;
    for (; i < segs.length - 1 && t >= acc + segs[i].d; i++) acc += segs[i].d;
    const g = segs[i], lp = Math.max(0, Math.min(1, (t - acc) / g.d)), st = { cup: frac };
    if (frac <= 0) return { st: { cup: 0, water: 0 }, g: null };
    if (frac >= 1) return { st: { cup: 1, water: 0, plunge: 1 }, g: null };
    const poury = g.k === "bloom" || g.k === "pulse";
    if (kind === "pour" || kind === "aiden") {
      if (MODE === "press") { st.pour = t < 8; st.water = Math.min(1, t / 8); st.drip = g.l === "Drain"; if (g.l === "Drain") st.water = 1 - lp; st.cup = g.l === "Drain" ? lp : 0; }
      else { st.pour = poury && lp < .6; st.bloom = g.k === "bloom"; st.drip = t > 4; st.water = g.k === "bloom" ? .25 : poury ? (lp < .6 ? .3 + lp : Math.max(.2, .9 - (lp - .6) * 1.6)) : .15; }
    } else if (kind === "frenchpress") { st.pour = t < 8; st.cup = Math.min(1, t / 8); st.plunge = frac > .96 ? (frac - .96) / .04 : 0; }
    else if (kind === "aeropress") { const press = g.l === "Press"; st.pour = i === 0; st.water = press ? 1 - lp : i === 0 ? lp : 1; st.plunge = press ? lp : 0; st.cup = press ? lp : 0; st.drip = press; }
    else if (kind === "espresso") { st.drip = g.l === "Pre-infuse"; st.pour = g.l === "Shot"; st.cup = g.l === "Shot" ? lp : 0; }
    return { st, g };
  }
  let btRaf = 0, btSeen = false, lastDose = 0, doseSeen = false;
  function btSet(frac) {
    if (!BA || !$("bt")) return; frac = Math.max(0, Math.min(1, frac));
    const { st, g } = baState(frac); BrewScene.set($("baScene"), st);
    const f = $("baFill"); if (f) f.style.transform = `scaleX(${1 - frac})`;
    const n = $("baNow"); if (n) n.innerHTML = frac <= 0 ? `Ready<span>Tap Play for a quick preview, or start the timer and it follows along.</span>` : frac >= 1 ? `Done<span>Enjoy the cup. Then tell the dial-in box how it tasted.</span>` : `${esc(g.l)}${g.s ? ` <span>${esc(g.s)}</span>` : ""}`;
  }
  function btPlay() { cancelAnimationFrame(btRaf); stopTimer(); const t0 = performance.now(), D = Math.min(10000, Math.max(6000, BA ? BA.total * 40 : 8000));
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { btSet(1); return; }
    (function f(t) { const k = Math.min(1, (t - t0) / D); btSet(k); if (k < 1) btRaf = requestAnimationFrame(f); })(t0); }
  function render() {
    stopTimer();
    const R = MODE === "aiden" ? aidenRecipe(s) : MODE === "pour" ? pourRecipe(s) : MODE === "press" ? pressRecipe(s) : espRecipe(s);
    const g = GRINDERS[s.grinder];
    const o = ORIGINS[s.origin];
    const title = `${s.region ? s.region + ", " : ""}${o.name}. ${PROC_NAME[s.process]}, ${ROASTS[s.roast].toLowerCase()} roast`;
    let html = `<div class="res-head"><div><div class="eyebrow">${MODE === "aiden" ? `Profile name: ${esc(R.name)}` : R.dripper ? esc(R.dripper) : "Espresso"}</div><h2>${esc(title)}</h2>
      <p class="fam">Building toward <b>${esc(FAMILIES[R.fam].name.toLowerCase())}</b>. ${esc(R.why)}</p></div>
      <button class="btn" type="button" id="share">Copy link</button></div>`;
    html += timelineHTML(R);
    const doseRow = (R.rows || []).find(x => x[0] === "Coffee" || x[0] === "Dose"), dose = doseRow ? parseFloat(doseRow[1]) : 0;
    if (dose && window.BrewScene) html += `<div class="dose"><canvas id="doseCv" aria-hidden="true"></canvas><div><span>Weigh out</span><b>${dose} g</b><span>of whole beans</span></div></div>`;
    html += R.sections ? R.sections.map(x => `<h3 class="rt-h">${esc(x.title)}</h3>` + table(x.rows)).join("") : table(R.rows);
    if (R.grind) {
      const gr = R.grind;
      if (gr.blade || gr.none) html += `<div class="callout warn"><b>${esc(gr.text)}</b> ${esc(gr.note || "")}</div>`;
      else html += `<p class="gnote"><b>${esc(g.name)}:</b> ${esc(gr.note)}${gr.warn ? " You picked an unpressurized basket, so expect a fast, sour shot until you upgrade the grinder." : ""} <a href="grind/${esc(s.grinder)}">All ${esc(g.name)} settings</a></p>`;
    }
    if (R.steps) html += `<div class="timer-head"><h3>${MODE === "press" ? "Steps" : "Pour schedule"}</h3><div class="timer"><span id="clock">0:00</span><button type="button" class="btn primary" id="tStart">Start timer</button><button type="button" class="btn" id="tReset">Reset</button></div></div>
      <ol class="steps2" id="steps">${R.steps.map(x => `<li data-at="${toSec(x[0])}"><b>${esc(x[0])}</b> ${esc(x[1])}</li>`).join("")}</ol><p class="hint" id="tNext"></p>`;
    if (R.method === "espresso") html += `<h3>How to dial it in</h3><p>Start the timer when you press start, so pre-infusion counts toward the time. Pull the shot and stop at <b>${R.out} g</b>. If it took much less than ${R.time} seconds, go one step finer. Much more, one step coarser. Change one thing per shot.</p>`;
    if (R.why2.length) html += `<h3>Why these numbers</h3><ul class="why">${R.why2.map(x => `<li><b>${esc(x[0])}.</b> ${esc(x[1])}</li>`).join("")}</ul>`;
    html += `<h3>Taste for this</h3><ul class="why">${R.taste.map(x => `<li>${esc(x)}</li>`).join("")}</ul>`;
    if (R.tweaks) {
      const B = R.dial ? DIAL[R.dial] : TWEAKS, unit = MODE === "espresso" ? "shot" : "cup";
      html += `<div class="dial" id="dial"><h3>Dial it in for your bag</h3>
        <p>${MODE === "espresso" ? "Pull the shot, taste it, then tap what you noticed." : "Brew it, taste it, then tap what you noticed."} Each tap changes one setting and updates the recipe above, in the order a barista would try it.</p>
        <div class="dial-btns">${Object.entries(B).map(([k, v]) => `<button type="button" class="chip" data-tw="${k}" title="${esc(v[1])}">${esc(v[0])}</button>`).join("")}</div>`;
      if (R.tweaks.length) {
        html += `<ol class="dial-log">${R.tweaks.map(x => `<li><b>After ${unit} ${x.cup}: ${esc(x.label.toLowerCase())}.</b> Changed: ${esc(x.did)}. <span>${esc(B[x.k][1])}</span></li>`).join("")}</ol>
          <p class="hint">Changes are saved in this page's link. Copy the link to keep this bag's profile.</p>
          <div class="dial-act"><button type="button" class="btn" data-tw-undo>Undo last</button><button type="button" class="btn" data-tw-reset>Start over</button></div>`;
      } else html += `<p class="hint">Tasted great? Leave it. You're dialed in.</p>`;
      html += `</div>`;
    } else
    html += `<h3>If it's off, change one thing</h3><table class="fix"><tr><th>Tastes</th><th>Likely cause</th><th>Next brew</th></tr>${R.fixes.map(f => `<tr><td>${esc(f[0])}</td><td>${esc(f[1])}</td><td>${esc(f[2])}</td></tr>`).join("")}</table>`;
    html += `<p class="fine">Grind numbers are starting points from each maker's guide. Burrs and calibration vary between units, so taste and adjust.</p>`;
    $("result").innerHTML = html;
    if ($("doseCv")) { const cv = $("doseCv"), d = parseFloat($("result").querySelector(".dose b").textContent), same = d === lastDose; lastDose = d;
      if (!doseSeen && "IntersectionObserver" in window) { const io2 = new IntersectionObserver(en => { if (en[0].isIntersecting) { doseSeen = true; io2.disconnect(); BrewScene.beans(cv, d); } }, { threshold: .5 }); io2.observe(cv); }
      else BrewScene.beans(cv, d, same); }
    if (!btSeen && $("bt") && "IntersectionObserver" in window) { const io = new IntersectionObserver(en => { if (en[0].isIntersecting) { btSeen = true; io.disconnect(); btPlay(); } }, { threshold: .6 }); io.observe($("bt")); }

    // gear suggestions that fit the situation
    let gear = [];
    const gr = R.grind || {};
    if (gr.blade) gear = MODE === "espresso" ? ["baratza-encore-esp", "fellow-opus-2", "breville-sgp"] : ["oxo-8717000", "baratza-encore", "fellow-ode-2", "timemore-c2"];
    else if (gr.none && MODE === "espresso") gear = ["baratza-encore-esp", "fellow-opus-2", "niche-zero"];
    else if (gr.warn) gear = ["baratza-encore-esp", "fellow-opus-2", "breville-sgp"];
    const base = MODE === "aiden" ? ["fellow-aiden", "fellow-ode-2", "fellow-opus-2", "baratza-encore-esp", "scale", "oxo-8717000"]
      : MODE === "pour" ? ["hario-v60", "stagg-ekg", "scale", "comandante-c40", "fellow-ode-2", "kalita"]
      : MODE === "press" ? [(PRESS_BREWERS[s.brewer] || {}).gear, "aeropress", "french-press", "hario-switch", "baratza-encore", "scale"]
      : ["bambino", "breville-barista-express", "baratza-encore-esp", "niche-zero", "wdt", ["latte", "cappuccino", "flatwhite"].includes(s.drink) ? "milk-pitcher" : "scale"];
    const ids = [...new Set(gear.concat(base))].filter(i => i !== s.grinder).slice(0, 6);
    $("gear").innerHTML = gearCard(ids, gear.length ? "Upgrades that fix this" : "Gear for this recipe") +
      `<div class="beans"><div><b>Want more coffees like this one?</b><span>Trade matches you with roasters by flavor and ships beans fresh.</span></div><a class="btn primary" href="${esc(BEANS_LINK())}" target="_blank" rel="sponsored nofollow noopener" data-gear="trade">Find beans</a></div>`;

    const p = new URLSearchParams();
    Object.keys(DEF).forEach(k => { const v = k === "notes" ? s.notes.join(",") : s[k]; if (v && v !== DEF[k] && !(k === "notes" && !v)) p.set(k, v); });
    history.replaceState(null, "", "#" + p.toString());
  }

  function toSec(m) { const [a, b] = String(m).split(":").map(Number); return a * 60 + (b || 0); }
  let tId = null, t0 = 0, tPaused = 0;
  function stopTimer() { if (tId) clearInterval(tId); tId = null; tPaused = 0; }
  function tick() {
    const sec = Math.floor((Date.now() - t0) / 1000) + tPaused;
    if ($("clock")) $("clock").textContent = `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, "0")}`;
    const lis = [...document.querySelectorAll("#steps li")];
    let cur = -1; lis.forEach((li, i) => { if (+li.dataset.at <= sec) cur = i; });
    lis.forEach((li, i) => { li.classList.toggle("now", i === cur); li.classList.toggle("done", i < cur); });
    const next = lis[cur + 1];
    if ($("bt")) { cancelAnimationFrame(btRaf); btSet(sec / +$("bt").dataset.total); }
    if ($("tNext")) $("tNext").textContent = next ? `Next step in ${+next.dataset.at - sec} seconds.` : "Last step. Enjoy the cup.";
  }
  function count(path) { try { window.goatcounter && window.goatcounter.count({ path, event: true }); } catch (_) {} }

  document.addEventListener("change", e => {
    const id = e.target.id; if (!(id in DEF)) return;
    s[id] = id === "region" ? e.target.value.replace(/[<>"]/g, "").trim().slice(0, 40) : e.target.value;
    if (["origin", "region", "process", "varietal", "age", "brewer", "style", "dripper"].includes(id)) s.tw = "";
    if (id === "origin") { s.region = ""; s.process = ORIGINS[s.origin].procs[0]; }
    fillSelects(); render();
  });
  document.addEventListener("click", e => {
    if (e.target.closest("#btPlay")) { btPlay(); return; }
    const r = e.target.closest("[data-roast]"); if (r) { s.roast = r.dataset.roast; s.tw = ""; fillSelects(); render(); return; }
    const tw = e.target.closest("[data-tw]"); if (tw) { s.tw = s.tw ? s.tw + "," + tw.dataset.tw : tw.dataset.tw; render(); count("dial-" + tw.dataset.tw); const d = document.getElementById("dial"); d && d.scrollIntoView({ block: "nearest" }); return; }
    if (e.target.closest("[data-tw-undo]")) { s.tw = s.tw.split(",").slice(0, -1).join(","); render(); return; }
    if (e.target.closest("[data-tw-reset]")) { s.tw = ""; render(); return; }
    const n = e.target.closest("[data-note]");
    if (n) { const k = n.dataset.note; s.notes = s.notes.includes(k) ? s.notes.filter(x => x !== k) : s.notes.concat(k).slice(-2); fillSelects(); render(); return; }
    if (e.target.id === "tStart") {
      if (tId) { const p0 = tPaused + Math.floor((Date.now() - t0) / 1000); clearInterval(tId); tId = null; tPaused = p0; e.target.textContent = "Resume"; return; }
      t0 = Date.now(); tId = setInterval(tick, 250); tick(); e.target.textContent = "Pause"; count("timer-" + MODE); return;
    }
    if (e.target.id === "tReset") { stopTimer(); if ($("clock")) $("clock").textContent = "0:00"; if ($("tStart")) $("tStart").textContent = "Start timer"; document.querySelectorAll("#steps li").forEach(li => li.classList.remove("now", "done")); if ($("tNext")) $("tNext").textContent = ""; return; }
    if (e.target.id === "share") { navigator.clipboard && navigator.clipboard.writeText(location.href).then(() => { e.target.textContent = "Copied"; setTimeout(() => e.target.textContent = "Copy link", 1500); }); count("share-" + MODE); return; }
    if (e.target.id === "fbSend") {
      const type = $("fbType").value, txt = $("fbText").value.trim(), email = $("fbEmail").value.trim();
      if (!txt) { $("fbMsg").textContent = "Add a sentence or two so I know what to fix."; return; }
      const fd = new URLSearchParams();
      fd.append("entry.1687808053", type);
      fd.append("entry.1263591643", `${txt}\n\nPage: ${location.href}\nGrinder: ${(GRINDERS[s.grinder] || {}).name}`);
      if (email) fd.append("entry.1154471066", email);
      e.target.disabled = true;
      fetch("https://docs.google.com/forms/d/e/1FAIpQLSeex50dFUYQsEWL67ONnF-RorlF8U-y7OhAgSjEFBlQm_lEuw/formResponse", { method: "POST", mode: "no-cors", body: fd })
        .then(() => { $("fbText").value = ""; $("fbMsg").textContent = "Thanks. Got it."; count("feedback-" + MODE); })
        .catch(() => { $("fbMsg").innerHTML = 'That didn\'t send. <a href="https://docs.google.com/forms/d/e/1FAIpQLSeex50dFUYQsEWL67ONnF-RorlF8U-y7OhAgSjEFBlQm_lEuw/viewform" target="_blank" rel="noopener">Use the form instead</a>.'; })
        .finally(() => { e.target.disabled = false; });
      return;
    }
    const g = e.target.closest("[data-gear]"); if (g) count("gear-" + g.dataset.gear + "-" + MODE);
  });

  window.addEventListener("hashchange", () => { const want = new URLSearchParams(location.hash.slice(1)); const cur = new URLSearchParams(); Object.keys(DEF).forEach(k => { const v = k === "notes" ? s.notes.join(",") : s[k]; if (v && v !== DEF[k]) cur.set(k, v); }); if (want.toString() === cur.toString()) return; readHash(); if (!ORIGINS[s.origin]) s.origin = DEF.origin; if (!GRINDERS[s.grinder]) s.grinder = DEF.grinder; fillSelects(); render(); });
  fillSelects(); render();

  // Header scene, scroll fades and bean scatter.
  (function () {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!calm) document.documentElement.classList.add("motion");
    const hs = $("phScene");
    if (hs && window.BrewScene) { const k = sceneKind(); hs.classList.add("ph-stage"); hs.innerHTML = BrewScene.paper() + `<div class="ph-art">${BrewScene.svg(k)}</div>`; BrewScene.idle(hs, k); BrewScene.parallax(hs); }
    if (!calm && "IntersectionObserver" in window) {
      const io = new IntersectionObserver(en => en.forEach(x => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { rootMargin: "0px 0px -6% 0px" });
      document.querySelectorAll(".tool, .faq details, .pages a, .fb").forEach(el => { el.classList.add("fade"); io.observe(el); });
    }
    document.addEventListener("click", e => {
      const b = e.target.closest("[data-tw]"); if (!b || calm) return;
      for (let i = 0; i < 9; i++) { const n = document.createElement("i"); n.className = "bean";
        const a = Math.random() * Math.PI * 2, r = 40 + Math.random() * 50;
        n.style.left = e.clientX + "px"; n.style.top = e.clientY + "px";
        n.style.setProperty("--x", Math.cos(a) * r + "px"); n.style.setProperty("--y", Math.sin(a) * r - 20 + "px"); n.style.setProperty("--r", (Math.random() * 360 | 0) + "deg");
        document.body.appendChild(n); setTimeout(() => n.remove(), 950); }
    }, true);
  })();
})();
