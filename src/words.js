// Word lists for the game, one per language. For each letter the words are in
// priority order: pressing that letter gives the first word that has not been
// used yet, so E says ELIO first, M says MERCURY and then MARS, and so on.
// Format: WORD:emoji (emoji optional). Letters A to Z only.

const RAW = {
  en: {
    A: 'ASTRONAUT:👨‍🚀 ALIEN:👽 ASTEROID:☄️ APPLE:🍎 ANT:🐜 ARM:💪 AIR ART:🎨 ANIMAL:🐾 ARROW:➡️',
    B: 'BLAST:💥 BALL:⚽ BEAR:🐻 BIRD:🐦 BOAT:⛵ BOOK:📖 BLUE:🔵 BUS:🚌 BANANA:🍌 BED:🛏️ BIG',
    C: 'COMET:☄️ CRATER COSMOS:🌌 CAT:🐱 CAR:🚗 CAKE:🎂 COW:🐮 CUP:🥤 CLOUD:☁️ COLD:🥶 CRAB:🦀',
    D: 'DINOSAUR:🦖 DOG:🐶 DUCK:🦆 DAD:👨 DRUM:🥁 DOOR:🚪 DAY:🌞 DARK:🌑 DRAGON:🐉 DUST',
    E: 'ELIO:⭐ EARTH:🌍 ECLIPSE:🌘 EGG:🥚 EAR:👂 EYE:👁️ ELEPHANT:🐘 EAT:🍽️ ENGINE:🚂 EAGLE:🦅',
    F: 'FLY:🪰 FIRE:🔥 FISH:🐟 FROG:🐸 FAST:💨 FLAME:🔥 FOX:🦊 FUN:🎉 FOOT:🦶 FARM:🚜 FLOAT:🎈',
    G: 'GALAXY:🌌 GRAVITY GAS:💨 GIANT GREEN:🟢 GAME:🎮 GOAT:🐐 GOLD:🥇 GLOW:✨ GO:🚦',
    H: 'HELMET:⛑️ HOT:🥵 HAT:🎩 HOUSE:🏠 HAND:✋ HORSE:🐴 HAPPY:😀 HUG:🤗 HILL:⛰️ HERO:🦸',
    I: 'ICE:🧊 ISLAND:🏝️ IGLOO INK:🖋️ INSECT:🐞 IDEA:💡 IRON',
    J: 'JUPITER:🪐 JET:✈️ JUMP:🦘 JAM:🍓 JUICE:🧃 JELLY:🍮 JOY:😊 JUNGLE:🌴',
    K: 'KITE:🪁 KING:🤴 KEY:🔑 KIWI:🥝 KOALA:🐨 KICK:🦵 KIND:💛',
    L: 'LAUNCH:🚀 LIGHT:💡 LUNAR:🌙 LION:🦁 LEAF:🍃 LEGO:🧱 LAMP:🛋️ LOVE:❤️ LEMON:🍋 LAND',
    M: 'MERCURY:🪐 MARS:🔴 MOON:🌙 METEOR:☄️ MUM:👩 MILK:🥛 MOUSE:🐭 MONKEY:🐵 MAP:🗺️ MUD',
    N: 'NEPTUNE:🔵 NIGHT:🌃 NEBULA:🌌 NOVA:💥 NOSE:👃 NEST:🪺 NUT:🥜 NET NINE:9️⃣ NOISE:📢',
    O: 'ORBIT:💫 OCEAN:🌊 OWL:🦉 ORANGE:🍊 OCTOPUS:🐙 ONE:1️⃣ OPEN:📭 OVEN',
    P: 'PLANET:🪐 PLUTO:🧊 PIZZA:🍕 PIG:🐷 PARK:🛝 PLANE:✈️ PINK:🩷 PANDA:🐼 PIRATE:🏴‍☠️ PEN:🖊️',
    Q: 'QUASAR:✨ QUEEN:👸 QUICK:⚡ QUIET:🤫 QUIZ:❓ QUACK:🦆',
    R: 'ROCKET:🚀 RING:💍 ROBOT:🤖 ROVER:🛻 RED:🔴 RAIN:🌧️ RABBIT:🐰 RUN:🏃 RAINBOW:🌈 ROAR:🦁',
    S: 'SATURN:🪐 SUN:☀️ STAR:⭐ SPACE:🌌 SKY:🌤️ SHIP:🚢 SOLAR:☀️ SNOW:❄️ SNAKE:🐍 SOCK:🧦 SIX:6️⃣',
    T: 'TELESCOPE:🔭 TITAN TIGER:🐯 TRAIN:🚂 TREE:🌳 TOY:🧸 TRUCK:🚚 TEN:🔟 TURTLE:🐢 TWO:2️⃣',
    U: 'URANUS:🪐 UNIVERSE:🌌 UFO:🛸 UP:⬆️ UMBRELLA:☂️ UNICORN:🦄 UNDER:⬇️',
    V: 'VENUS:🪐 VOLCANO:🌋 VAN:🚐 VIOLIN:🎻 VERY VEST:🦺 VOICE:🗣️',
    W: 'WORLD:🌍 WATER:💧 WIND:🌬️ WHALE:🐋 WOLF:🐺 WAVE:🌊 WHEEL:🛞 WINTER:⛄ WOW:🤩',
    X: 'XRAY:🩻 XYLOPHONE:🎶',
    Y: 'YELLOW:🟡 YES:👍 YOYO:🪀 YAK:🐃 YEAR:📅 YOU:🫵 YUMMY:😋',
    Z: 'ZOOM:💨 ZERO:0️⃣ ZEBRA:🦓 ZOO:🦒 ZAP:⚡ ZIGZAG:〰️ ZIP:🤐',
  },
  nl: {
    A: 'AARDE:🌍 ASTRONAUT:👨‍🚀 ALIEN:👽 APPEL:🍎 AAP:🐵 AUTO:🚗 ARM:💪 AREND:🦅 AVOND:🌆 ANKER:⚓',
    B: 'BAL:⚽ BEER:🐻 BOOT:⛵ BOEK:📖 BLAUW:🔵 BUS:🚌 BANAAN:🍌 BED:🛏️ BOOM:🌳 BLOEM:🌸 BRIL:👓',
    C: 'CAVIA:🐹 CIRCUS:🎪 CITROEN:🍋 CLOWN:🤡 CADEAU:🎁 CACTUS:🌵 COMPUTER:💻 CHIPS',
    D: 'DINO:🦖 DRAAK:🐉 DEUR:🚪 DAG:🌞 DONKER:🌑 DOLFIJN:🐬 DOOS:📦 DAK:🏠 DUIF:🕊️ DRIE:3️⃣',
    E: 'ELIO:⭐ EEND:🦆 EI:🥚 EZEL:🫏 EILAND:🏝️ EEN:1️⃣ ETEN:🍽️ EGEL:🦔 EMMER:🪣 ENGEL:👼',
    F: 'FIETS:🚲 FLES:🍼 FRUIT:🍇 FEEST:🎉 FOTO:📷 FAKKEL:🔥 FILM:🎬 FLUIT',
    G: 'GEEL:🟡 GROEN:🟢 GIRAF:🦒 GEIT:🐐 GOUD:🥇 GLAS:🥛 GRAS:🌱 GITAAR:🎸 GROOT GAS:💨',
    H: 'HEELAL:🌌 HELM:⛑️ HOND:🐶 HUIS:🏠 HAND:✋ HART:❤️ HOED:🎩 HAAI:🦈 HEET:🥵 HELD:🦸',
    I: 'IJS:🍦 IGLO INKT:🖋️ INSECT:🐞 IDEE:💡 IJZER',
    J: 'JUPITER:🪐 JAS:🧥 JONGEN:👦 JURK:👗 JAAR:📅 JA:👍 JAM:🍓 JUNGLE:🌴',
    K: 'KOMEET:☄️ KRATER KAT:🐱 KOE:🐮 KIP:🐔 KIKKER:🐸 KAAS:🧀 KONING:🤴 KOUD:🥶 KOEK:🍪 KNUFFEL:🧸',
    L: 'LICHT:💡 LUCHT:🌤️ LEEUW:🦁 LAMP:🛋️ LEGO:🧱 LIEF:❤️ LEPEL:🥄 LACH:😄 LENTE:🌷 LAND',
    M: 'MERCURIUS:🪐 MARS:🔴 MAAN:🌙 METEOOR:☄️ MAMA:👩 MELK:🥛 MUIS:🐭 MIER:🐜 MOND:👄 MODDER',
    N: 'NEPTUNUS:🔵 NACHT:🌃 NEVEL:🌌 NEUS:👃 NEST:🪺 NOOT:🥜 NEGEN:9️⃣ NAT:💧 NIEUW',
    O: 'OCEAAN:🌊 OLIFANT:🐘 OOG:👁️ OOR:👂 OMA:👵 OPA:👴 ORANJE:🟠 OCTOPUS:🐙 ONWEER:⛈️ OVEN',
    P: 'PLANEET:🪐 PLUTO:🧊 PIZZA:🍕 PAARD:🐴 PAPA:👨 PANDA:🐼 PIRAAT:🏴‍☠️ PEN:🖊️ POES:🐱 PEER:🍐 PAARS:🟣',
    Q: 'QUASAR:✨ QUIZ:❓',
    R: 'RAKET:🚀 RUIMTE:🌌 RING:💍 ROBOT:🤖 ROOD:🔴 REGEN:🌧️ REUS ROOS:🌹 REGENBOOG:🌈 RUG',
    S: 'SATURNUS:🪐 STER:⭐ SCHIP:🚢 SNEEUW:❄️ SLANG:🐍 SOK:🧦 SCHOOL:🏫 SPIN:🕷️ STOEL:🪑 SPEL:🎲 SAP:🧃',
    T: 'TELESCOOP:🔭 TIJGER:🐯 TREIN:🚂 TAART:🎂 TAND:🦷 TWEE:2️⃣ TIEN:🔟 TUIN:🌻 TOREN:🗼 TAFEL',
    U: 'URANUS:🪐 UFO:🛸 UIL:🦉 UI:🧅 UUR:🕐 UIT',
    V: 'VENUS:🪐 VUUR:🔥 VIS:🐟 VOGEL:🐦 VLIEG:🪰 VOS:🦊 VLAM:🔥 VIER:4️⃣ VRIEND:🤝 VULKAAN:🌋 VLINDER:🦋',
    W: 'WERELD:🌍 WATER:💧 WIND:🌬️ WOLK:☁️ WOLF:🐺 WALVIS:🐋 WIEL:🛞 WINTER:⛄ WIT:⚪ WORTEL:🥕',
    X: 'XYLOFOON:🎶',
    Y: 'YOGHURT:🥛 YOGA:🧘 YAK:🐃',
    Z: 'ZON:☀️ ZEE:🌊 ZEBRA:🦓 ZWART:⚫ ZES:6️⃣ ZAND:🏖️ ZOMER:🌞 ZEVEN:7️⃣ ZWEMMEN:🏊 ZAK',
  },
};

/** How each planet looks: tile colour and the little planet shown above the word. */
const LOOKS = {
  sun: { tint: '#ffb020', kind: 'sun' },
  mercury: { tint: '#d6a274', kind: 'rock' },
  venus: { tint: '#ffcf3f', kind: 'bands' },
  earth: { tint: '#3c8dff', kind: 'earth' },
  moon: { tint: '#b4c2ee', kind: 'rock' },
  mars: { tint: '#ff5a36', kind: 'rock' },
  jupiter: { tint: '#ff9d5c', kind: 'bands' },
  saturn: { tint: '#ffb23d', kind: 'bands', ring: true },
  uranus: { tint: '#6fe6e0', kind: 'bands', ring: true },
  neptune: { tint: '#4b6bff', kind: 'bands' },
  pluto: { tint: '#e2ad84', kind: 'rock' },
};

const PLANET_NAMES = {
  en: { SUN: 'sun', MERCURY: 'mercury', VENUS: 'venus', EARTH: 'earth', MOON: 'moon', MARS: 'mars', JUPITER: 'jupiter', SATURN: 'saturn', URANUS: 'uranus', NEPTUNE: 'neptune', PLUTO: 'pluto' },
  nl: { ZON: 'sun', MERCURIUS: 'mercury', VENUS: 'venus', AARDE: 'earth', MAAN: 'moon', MARS: 'mars', JUPITER: 'jupiter', SATURNUS: 'saturn', URANUS: 'uranus', NEPTUNUS: 'neptune', PLUTO: 'pluto' },
};

/** Space words are favoured when a tapped tile grows a new word. */
const SPACE = {
  en:
    'ASTRONAUT ALIEN ASTEROID BLAST COMET CRATER COSMOS EARTH ECLIPSE ELIO GALAXY GRAVITY HELMET JUPITER ' +
    'LAUNCH LUNAR MERCURY MARS MOON METEOR NEPTUNE NIGHT NEBULA NOVA ORBIT PLANET PLUTO QUASAR ROCKET ROVER ' +
    'SATURN SUN STAR SPACE SKY SOLAR TELESCOPE TITAN URANUS UNIVERSE UFO VENUS WORLD ZOOM',
  nl:
    'AARDE ASTRONAUT ALIEN ELIO HEELAL HELM JUPITER KOMEET KRATER LICHT LUCHT MERCURIUS MARS MAAN METEOOR ' +
    'NEPTUNUS NACHT NEVEL PLANEET PLUTO QUASAR RAKET RUIMTE SATURNUS STER TELESCOOP URANUS UFO VENUS WERELD ZON',
};

/**
 * What to hand the voice when the plain word would be said wrong.
 * English reads "Elio" as "ih-LEE-oh"; "Ellio" comes out as "EL-ee-oh".
 */
export const SAY = {
  en: { ELIO: 'Ellio', XRAY: 'x-ray', UFO: 'U F O', YOYO: 'yo-yo' },
  nl: {},
};

/** The first word on a fresh board. */
const GREETING = { en: 'HELLO:👋', nl: 'HALLO:👋' };

export const LANGS = {
  en: { flag: '🇬🇧', name: 'English', hint: 'Tap a letter!', locale: 'en-US' },
  nl: { flag: '🇳🇱', name: 'Nederlands', hint: 'Tik op een letter!', locale: 'nl-NL' },
};

function makeWord(lang, item) {
  const [text, emoji = ''] = item.split(':');
  const cap = text[0] + text.slice(1).toLowerCase();
  const look = LOOKS[PLANET_NAMES[lang][text]] || null;
  return { text, emoji, lang, say: SAY[lang][text] || cap, planet: look, space: false };
}

/** WORDS.en / WORDS.nl: every word. BY_FIRST and BY_LETTER index them by letter. */
export const WORDS = {};
export const BY_FIRST = {};
export const BY_LETTER = {};
export const HELLO = {};

for (const lang of Object.keys(RAW)) {
  const space = new Set(SPACE[lang].split(' '));
  WORDS[lang] = [];
  BY_FIRST[lang] = {};
  BY_LETTER[lang] = {};
  HELLO[lang] = makeWord(lang, GREETING[lang]);
  for (const [letter, line] of Object.entries(RAW[lang])) {
    BY_FIRST[lang][letter] = [];
    for (const item of line.split(' ')) {
      const word = makeWord(lang, item);
      word.space = space.has(word.text);
      WORDS[lang].push(word);
      BY_FIRST[lang][letter].push(word);
      for (const ch of new Set(word.text)) (BY_LETTER[lang][ch] ||= []).push(word);
    }
  }
}

export const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
