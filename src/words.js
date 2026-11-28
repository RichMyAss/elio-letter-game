// The words of the game, grouped into topics. Every entry is one idea written
// as ENGLISH/DUTCH:emoji, so each word always knows its partner in the other
// language. Letters A to Z only, one word each, no accents.
//
// The order inside a topic is the order the words come out when a letter is
// pressed, so in Space M gives MERCURY and then MARS.

const TOPICS = [
  {
    id: 'space',
    emoji: '🚀',
    title: 'SPACE/RUIMTE:🌌',
    words:
      'ROCKET/RAKET:🚀 MERCURY/MERCURIUS:🪐 MARS/MARS:🔴 MOON/MAAN:🌙 SUN/ZON:☀️ STAR/STER:⭐ PLANET/PLANEET:🪐 EARTH/AARDE:🌍 ' +
      'VENUS/VENUS:🪐 JUPITER/JUPITER:🪐 SATURN/SATURNUS:🪐 URANUS/URANUS:🪐 NEPTUNE/NEPTUNUS:🔵 PLUTO/PLUTO:🧊 ' +
      'ASTRONAUT/ASTRONAUT:👨‍🚀 ALIEN/ALIEN:👽 COMET/KOMEET:☄️ METEOR/METEOOR:☄️ UNIVERSE/HEELAL:🌌 TELESCOPE/TELESCOOP:🔭 ' +
      'UFO/UFO:🛸 ROBOT/ROBOT:🤖 SATELLITE/SATELLIET:🛰️ CRATER/KRATER NIGHT/NACHT:🌃 SKY/LUCHT:🌤️ LIGHT/LICHT:💡 ' +
      'DARK/DONKER:🌑 HELMET/HELM:⛑️ WORLD/WERELD:🌍',
  },
  {
    id: 'animals',
    emoji: '🦁',
    title: 'ANIMALS/DIEREN:🐾',
    words:
      'DOG/HOND:🐶 CAT/KAT:🐱 LION/LEEUW:🦁 TIGER/TIJGER:🐯 BEAR/BEER:🐻 ELEPHANT/OLIFANT:🐘 MONKEY/AAP:🐵 GIRAFFE/GIRAF:🦒 ' +
      'ZEBRA/ZEBRA:🦓 HORSE/PAARD:🐴 COW/KOE:🐮 PIG/VARKEN:🐷 SHEEP/SCHAAP:🐑 GOAT/GEIT:🐐 CHICKEN/KIP:🐔 DUCK/EEND:🦆 ' +
      'RABBIT/KONIJN:🐰 MOUSE/MUIS:🐭 FROG/KIKKER:🐸 SNAKE/SLANG:🐍 BIRD/VOGEL:🐦 OWL/UIL:🦉 FOX/VOS:🦊 WOLF/WOLF:🐺 ' +
      'PANDA/PANDA:🐼 KOALA/KOALA:🐨 KANGAROO/KANGOEROE:🦘 HEDGEHOG/EGEL:🦔 DONKEY/EZEL:🫏 HAMSTER/HAMSTER:🐹 BEE/BIJ:🐝 ' +
      'ANT/MIER:🐜 BUTTERFLY/VLINDER:🦋 SPIDER/SPIN:🕷️ DINO/DINO:🦖 DRAGON/DRAAK:🐉 UNICORN/EENHOORN:🦄 ZOO/DIERENTUIN:🦒',
  },
  {
    id: 'vehicles',
    emoji: '🚗',
    title: 'VEHICLES/VOERTUIGEN:🚗',
    words:
      'CAR/AUTO:🚗 BUS/BUS:🚌 TRAIN/TREIN:🚂 PLANE/VLIEGTUIG:✈️ BOAT/BOOT:⛵ SHIP/SCHIP:🚢 BIKE/FIETS:🚲 TRUCK/VRACHTWAGEN:🚚 ' +
      'TRACTOR/TRACTOR:🚜 TAXI/TAXI:🚕 TRAM/TRAM:🚊 METRO/METRO:🚇 HELICOPTER/HELIKOPTER:🚁 SCOOTER/STEP:🛴 MOTORBIKE/MOTOR:🏍️ ' +
      'VAN/BUSJE:🚐 JEEP/JEEP:🚙 AMBULANCE/AMBULANCE:🚑 POLICE/POLITIE:🚓 DIGGER/GRAAFMACHINE:🚜 CRANE/KRAAN:🏗️ QUAD/QUAD ' +
      'SLED/SLEE:🛷 BALLOON/BALLON:🎈 SKATEBOARD/SKATEBOARD:🛹 ROCKET/RAKET:🚀 WHEEL/WIEL:🛞 ROAD/WEG:🛣️ BRIDGE/BRUG:🌉 ' +
      'TUNNEL/TUNNEL GARAGE/GARAGE STATION/STATION:🚉 TICKET/KAARTJE:🎫',
  },
  {
    id: 'sport',
    emoji: '⚽',
    title: 'SPORT/SPORT:🏅',
    words:
      'BALL/BAL:⚽ FOOTBALL/VOETBAL:⚽ TENNIS/TENNIS:🎾 HOCKEY/HOCKEY:🏑 JUDO/JUDO:🥋 SWIM/ZWEMMEN:🏊 RUN/RENNEN:🏃 JUMP/SPRINGEN:🦘 ' +
      'GOAL/DOEL:🥅 TEAM/TEAM WIN/WINNEN:🏆 MEDAL/MEDAILLE:🥇 CUP/BEKER:🏆 RACE/RACE:🏁 SKATE/SCHAATSEN:⛸️ SKI/SKI:🎿 ' +
      'BASKETBALL/BASKETBAL:🏀 RUGBY/RUGBY:🏉 CYCLING/FIETSEN:🚴 DANCE/DANSEN:💃 GYM/GYM:🤸 YOGA/YOGA:🧘 KICK/SCHOPPEN:🦵 ' +
      'THROW/GOOIEN CATCH/VANGEN COACH/COACH GAME/SPEL:🎲 FAST/SNEL:💨 STRONG/STERK:💪 CLIMB/KLIMMEN:🧗 SURF/SURFEN:🏄 ' +
      'BOXING/BOKSEN:🥊 NET/NET:🥅 WHISTLE/FLUITJE',
  },
  {
    id: 'outdoors',
    emoji: '🌳',
    title: 'OUTDOORS/BUITEN:🌳',
    words:
      'TREE/BOOM:🌳 FLOWER/BLOEM:🌸 GRASS/GRAS:🌱 LEAF/BLAD:🍃 FOREST/BOS:🌲 MOUNTAIN/BERG:⛰️ RIVER/RIVIER:🏞️ LAKE/MEER:🏞️ ' +
      'RAIN/REGEN:🌧️ SNOW/SNEEUW:❄️ WIND/WIND:🌬️ CLOUD/WOLK:☁️ RAINBOW/REGENBOOG:🌈 STORM/STORM:⛈️ GARDEN/TUIN:🌻 PARK/PARK:🛝 ' +
      'TENT/TENT:⛺ FIRE/VUUR:🔥 STONE/STEEN:🪨 STICK/STOK MUD/MODDER PATH/PAD HILL/HEUVEL FIELD/VELD PICNIC/PICKNICK:🧺 ' +
      'KITE/VLIEGER:🪁 SWING/SCHOMMEL SLIDE/GLIJBAAN:🛝 SUMMER/ZOMER:🌞 WINTER/WINTER:⛄ SPRING/LENTE:🌷 AUTUMN/HERFST:🍂 ' +
      'CACTUS/CACTUS:🌵 VOLCANO/VULKAAN:🌋 JUNGLE/JUNGLE:🌴 ICE/IJS:🧊 UMBRELLA/PARAPLU:☂️ NEST/NEST:🪺',
  },
  {
    id: 'food',
    emoji: '🍎',
    title: 'FOOD/ETEN:🍽️',
    words:
      'APPLE/APPEL:🍎 BANANA/BANAAN:🍌 PEAR/PEER:🍐 LEMON/CITROEN:🍋 STRAWBERRY/AARDBEI:🍓 GRAPE/DRUIF:🍇 CHERRY/KERS:🍒 ' +
      'MELON/MELOEN:🍈 KIWI/KIWI:🥝 CARROT/WORTEL:🥕 TOMATO/TOMAAT:🍅 POTATO/AARDAPPEL:🥔 ONION/UI:🧅 BREAD/BROOD:🍞 ' +
      'CHEESE/KAAS:🧀 EGG/EI:🥚 MILK/MELK:🥛 WATER/WATER:💧 JUICE/SAP:🧃 PIZZA/PIZZA:🍕 PASTA/PASTA:🍝 RICE/RIJST:🍚 ' +
      'SOUP/SOEP:🍲 CAKE/TAART:🎂 COOKIE/KOEKJE:🍪 JAM/JAM:🍓 HONEY/HONING:🍯 NUT/NOOT:🥜 FISH/VIS:🐟 YOGURT/YOGHURT:🥛 ' +
      'PANCAKE/PANNENKOEK:🥞 FRIES/FRIET:🍟 BUTTER/BOTER:🧈 SALAD/SALADE:🥗 SUGAR/SUIKER SALT/ZOUT:🧂',
  },
  {
    id: 'home',
    emoji: '🏠',
    title: 'HOME/THUIS:🏠',
    words:
      'HOUSE/HUIS:🏠 DOOR/DEUR:🚪 WINDOW/RAAM:🪟 ROOF/DAK BED/BED:🛏️ CHAIR/STOEL:🪑 TABLE/TAFEL LAMP/LAMP:💡 SOFA/BANK:🛋️ ' +
      'KITCHEN/KEUKEN BATH/BAD:🛁 KEY/SLEUTEL:🔑 CLOCK/KLOK:🕐 BOOK/BOEK:📖 TOY/SPEELGOED:🧸 TEDDY/KNUFFEL:🧸 MUM/MAMA:👩 ' +
      'DAD/PAPA:👨 BABY/BABY:👶 GRANDMA/OMA:👵 GRANDPA/OPA:👴 BROTHER/BROER:👦 SISTER/ZUS:👧 FAMILY/FAMILIE:👪 ' +
      'SPOON/LEPEL:🥄 FORK/VORK:🍴 PLATE/BORD:🍽️ GLASS/GLAS:🥛 STAIRS/TRAP PHONE/TELEFOON:📱 COMPUTER/COMPUTER:💻 ' +
      'OVEN/OVEN FRIDGE/KOELKAST SOAP/ZEEP:🧼 TOWEL/HANDDOEK PILLOW/KUSSEN BLANKET/DEKEN BOX/DOOS:📦 WALL/MUUR:🧱 ROOM/KAMER',
  },
  {
    id: 'body',
    emoji: '🖐️',
    title: 'BODY/LICHAAM:🧍',
    words:
      'HEAD/HOOFD HAIR/HAAR:💇 EYE/OOG:👁️ EAR/OOR:👂 NOSE/NEUS:👃 MOUTH/MOND:👄 TOOTH/TAND:🦷 TONGUE/TONG:👅 FACE/GEZICHT:🙂 ' +
      'NECK/NEK ARM/ARM:💪 HAND/HAND:✋ FINGER/VINGER:☝️ THUMB/DUIM:👍 LEG/BEEN:🦵 KNEE/KNIE FOOT/VOET:🦶 TOE/TEEN BACK/RUG ' +
      'TUMMY/BUIK HEART/HART:❤️ BONE/BOT:🦴 SKIN/HUID SHOULDER/SCHOUDER ELBOW/ELLEBOOG CHIN/KIN CHEEK/WANG HAPPY/BLIJ:😀 ' +
      'SLEEP/SLAPEN:😴 CRY/HUILEN:😢 LAUGH/LACHEN:😂 DRINK/DRINKEN:🥤 WALK/LOPEN:🚶 SEE/ZIEN:👀 HEAR/HOREN:👂 VOICE/STEM:🗣️',
  },
  {
    id: 'sea',
    emoji: '🌊',
    title: 'SEA/ZEE:🌊',
    words:
      'FISH/VIS:🐟 WHALE/WALVIS:🐋 SHARK/HAAI:🦈 DOLPHIN/DOLFIJN:🐬 OCTOPUS/OCTOPUS:🐙 CRAB/KRAB:🦀 TURTLE/SCHILDPAD:🐢 ' +
      'SEAL/ZEEHOND:🦭 STARFISH/ZEESTER:⭐ JELLYFISH/KWAL:🪼 SHELL/SCHELP:🐚 WAVE/GOLF:🌊 BEACH/STRAND:🏖️ SAND/ZAND ' +
      'BOAT/BOOT:⛵ SHIP/SCHIP:🚢 PIRATE/PIRAAT:🏴‍☠️ ANCHOR/ANKER:⚓ LIGHTHOUSE/VUURTOREN ISLAND/EILAND:🏝️ OCEAN/OCEAAN:🌊 ' +
      'WATER/WATER:💧 SEAGULL/MEEUW PENGUIN/PINGUIN:🐧 LOBSTER/KREEFT:🦞 SHRIMP/GARNAAL:🦐 CORAL/KORAAL:🪸 ' +
      'MERMAID/ZEEMEERMIN:🧜 TREASURE/SCHAT:💰 SWIM/ZWEMMEN:🏊 DIVE/DUIKEN:🤿 BUCKET/EMMER:🪣 SPADE/SCHEP SAIL/ZEIL:⛵ ' +
      'HARBOUR/HAVEN SEAHORSE/ZEEPAARDJE',
  },
  {
    id: 'colours',
    emoji: '🎨',
    title: 'COLOURS/KLEUREN:🎨',
    words:
      'RED/ROOD:🔴 BLUE/BLAUW:🔵 GREEN/GROEN:🟢 YELLOW/GEEL:🟡 ORANGE/ORANJE:🟠 PURPLE/PAARS:🟣 PINK/ROZE:🩷 BROWN/BRUIN:🟤 ' +
      'BLACK/ZWART:⚫ WHITE/WIT:⚪ GREY/GRIJS GOLD/GOUD:🥇 SILVER/ZILVER:🥈 ONE/EEN:1️⃣ TWO/TWEE:2️⃣ THREE/DRIE:3️⃣ FOUR/VIER:4️⃣ ' +
      'FIVE/VIJF:5️⃣ SIX/ZES:6️⃣ SEVEN/ZEVEN:7️⃣ EIGHT/ACHT:8️⃣ NINE/NEGEN:9️⃣ TEN/TIEN:🔟 ZERO/NUL:0️⃣ CIRCLE/CIRKEL:⭕ ' +
      'SQUARE/VIERKANT:🟥 TRIANGLE/DRIEHOEK:🔺 HEART/HART:❤️ STAR/STER:⭐ BIG/GROOT SMALL/KLEIN PAINT/VERF:🎨 ' +
      'PENCIL/POTLOOD:✏️ DRAW/TEKENEN:✏️ COLOUR/KLEUR:🎨 RAINBOW/REGENBOOG:🌈',
  },
];

/** In every topic, and first in line, so E is always ELIO. */
const EVERYWHERE = 'ELIO/ELIO:⭐';

/** Not in any topic: these only fill letters a topic has no word for. */
const SPARE = 'QUEEN/KONINGIN:👸 KING/KONING:🤴 QUIZ/QUIZ:❓ XYLOPHONE/XYLOFOON:🎶 INSECT/INSECT:🐞 YES/JA:👍 HELLO/HALLO:👋';

/** How each planet looks: tile colour and the little planet shown above the word. */
const LOOKS = {
  SUN: { tint: '#ffb020', kind: 'sun' },
  MERCURY: { tint: '#d6a274', kind: 'rock' },
  VENUS: { tint: '#ffcf3f', kind: 'bands' },
  EARTH: { tint: '#3c8dff', kind: 'earth' },
  MOON: { tint: '#b4c2ee', kind: 'rock' },
  MARS: { tint: '#ff5a36', kind: 'rock' },
  JUPITER: { tint: '#ff9d5c', kind: 'bands' },
  SATURN: { tint: '#ffb23d', kind: 'bands', ring: true },
  URANUS: { tint: '#6fe6e0', kind: 'bands', ring: true },
  NEPTUNE: { tint: '#4b6bff', kind: 'bands' },
  PLUTO: { tint: '#e2ad84', kind: 'rock' },
};

/** Names, which keep their capital letter in the little guide under the board. */
const NAMES = new Set('ELIO EARTH MERCURY MARS VENUS JUPITER SATURN URANUS NEPTUNE PLUTO'.split(' '));

/**
 * What to hand the voice when the plain word would be said wrong.
 * English reads "Elio" as "ih-LEE-oh"; "Ellio" comes out as "EL-ee-oh".
 */
export const SAY = {
  en: { ELIO: 'Ellio', UFO: 'U F O' },
  // The Dutch voice model returns nothing at all for "Been.", but manages with a second full stop.
  nl: { BEEN: 'Been.' },
};

export const LANGS = {
  en: { flag: '🇬🇧', name: 'English', hint: 'Tap a letter!', pick: 'Pick a topic', locale: 'en-US' },
  nl: { flag: '🇳🇱', name: 'Nederlands', hint: 'Tik op een letter!', pick: 'Kies een thema', locale: 'nl-NL' },
};

export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

/** WORDS.en / WORDS.nl: every word. BY_FIRST and BY_LETTER index them by letter. */
export const WORDS = { en: [], nl: [] };
export const BY_FIRST = { en: {}, nl: {} };
export const BY_LETTER = { en: {}, nl: {} };
/** The topics, each with its title as a word in both languages. */
export const THEMES = [];

const known = { en: new Map(), nl: new Map() };

function word(lang, text, emoji, name) {
  const cap = text[0] + text.slice(1).toLowerCase();
  const w = {
    text,
    lang,
    emoji,
    say: SAY[lang][text] || cap,
    label: text === 'UFO' ? 'UFO' : name ? cap : text.toLowerCase(), // how it reads in normal writing
    planet: null,
    other: null, // the same idea in the other language
    rank: {}, // topic id -> position in that topic (lower comes out first)
  };
  known[lang].set(text, w);
  WORDS[lang].push(w);
  (BY_FIRST[lang][text[0]] ||= []).push(w);
  for (const ch of new Set(text)) (BY_LETTER[lang][ch] ||= []).push(w);
  return w;
}

/** Turn "MOON/MAAN:🌙" into a pair of words, or find the pair made earlier. */
function pair(item) {
  const [texts, emoji = ''] = item.split(':');
  const [en, nl] = texts.split('/');
  let a = known.en.get(en);
  let b = known.nl.get(nl);
  if (!a && !b) {
    a = word('en', en, emoji, NAMES.has(en));
    b = word('nl', nl, emoji, NAMES.has(en));
    a.other = b;
    b.other = a;
    a.planet = b.planet = LOOKS[en] || null;
  } else if (!a || !b || a.other !== b) {
    throw new Error(`"${item}" clashes with another word that is spelled the same`);
  }
  return a;
}

for (const topic of TOPICS) {
  const title = pair(topic.title);
  const theme = { id: topic.id, emoji: topic.emoji, title: { en: title, nl: title.other } };
  THEMES.push(theme);
  [EVERYWHERE, ...topic.words.split(' '), topic.title].forEach((item, i) => {
    const en = pair(item);
    en.rank[topic.id] ??= i;
    en.other.rank[topic.id] ??= i;
  });
}
SPARE.split(' ').forEach(pair);
