import { t } from "./i18n.ts";
/**
 * Facets used to group sports. Descriptions double as intro copy on facet pages,
 * so they are written as direct answers.
 */
type Category = { label: string; heading: string; hue: number; description: string; seoTitle?: string; lead?: string };

/** `hue` is an OKLCH hue used for the category's accent colour and generated artwork. */
export const categories = {
  "ball-games": {
    label: t("Ball Games"),
    lead: "Rare sports played with a ball",
    heading: "Unusual Ball Games",
    seoTitle: "Rare Sports Played With a Ball: Unusual Ball Games",
    hue: 175,
    description:
      "Rare sports played with a ball reinvent the ball game: kicked over a net like volleyball, so large that three teams share it at once, or chased on broomsticks.",
  },
  "stick-and-ball": {
    label: t("Stick & Ball"),
    seoTitle: "Rare Sports Played With a Stick: Stick & Ball Games",
    lead: "Rare sports played with a stick",
    heading: "Unusual Stick & Ball Sports",
    hue: 145,
    description:
      "Stick and ball sports use a hand-held implement to move a ball toward a goal. Many are centuries older than modern hockey and survive as fiercely local traditions.",
  },
  "folk-football": {
    label: t("Folk & Mass Football"),
    seoTitle: "Folk Football: Medieval Mass Ball Games Still Played",
    lead: "Folk football games still played",
    heading: "Folk Football & Mass Ball Games",
    hue: 95,
    description:
      "Folk football games are the rough, medieval ancestors of modern football: whole towns chasing a ball, a barrel or a leather hood through streets and fields, often with few written rules.",
  },
  "combat-and-contact": {
    label: t("Combat & Contact"),
    seoTitle: "Unusual Combat Sports: Weird Wrestling & Fighting",
    lead: "Unusual combat sports",
    heading: "Unusual Combat & Wrestling Sports",
    hue: 25,
    description:
      "Combat and contact sports test strength, timing and nerve in direct physical contests, from toe wrestling and shin kicking to raiding games and hybrids that mix fighting with strategy.",
  },
  water: {
    label: t("Water"),
    lead: "Rare water sports",
    heading: "Unusual Water Sports",
    seoTitle: "Rare Water Sports: Unusual Games In and Under Water",
    hue: 230,
    description:
      "Unusual water sports are played in, on or under water: hockey and rugby on the pool floor, snorkelling through peat bogs, and boats built from beer cans or giant pumpkins.",
  },
  wheels: {
    label: t("Wheels & Unicycles"),
    seoTitle: "Unusual Sports on Wheels: Bikes, Unicycles & Skates",
    lead: "Unusual sports on wheels",
    heading: "Unusual Sports on Wheels",
    hue: 260,
    description:
      "Sports on wheels swap feet for bikes, unicycles, skates or motor vehicles: football played on fixed-gear bicycles, hockey on unicycles and polo on three-wheeled taxis.",
  },
  equestrian: {
    label: t("Equestrian"),
    heading: "Unusual Equestrian Sports",
    hue: 45,
    description:
      "Equestrian sports pair rider and horse. Beyond racing and polo, the steppe and mountain traditions are among the oldest and roughest team games on earth.",
  },
  "animal-sports": {
    label: t("Animal Sports"),
    seoTitle: "Weird Animal Sports & Races Around the World",
    lead: "Weird animal sports",
    heading: "Unusual Animal Sports & Races",
    hue: 70,
    description:
      "Animal sports range from snail and cockroach races to camel wrestling and dog surfing. Some are gentle fundraisers, others are controversial or banned over animal welfare.",
  },
  racing: {
    label: t("Races & Regattas"),
    heading: "Unusual Races & Regattas",
    hue: 200,
    description:
      "Unusual races turn almost anything into a contest of speed: beds, bathtubs, outhouses, sacks, wheelbarrows and home-made boats, usually for charity and always with spectators.",
  },
  throwing: {
    label: t("Throwing & Target"),
    seoTitle: "Weird Throwing Sports & Target Contests",
    lead: "Weird throwing sports",
    heading: "Unusual Throwing & Target Sports",
    hue: 300,
    description:
      "Throwing and target sports reward distance or accuracy with odd projectiles: haggis, black pudding, tuna, axes, peas or road bowls, usually rooted in a local tradition.",
  },
  "strength-and-endurance": {
    label: t("Strength & Endurance"),
    heading: "Unusual Strength & Endurance Sports",
    hue: 15,
    description:
      "Strength and endurance sports push bodies through strange tests: carrying a spouse or a sack of coal, racing horses on foot, or building human towers ten storeys high.",
  },
  extreme: {
    label: t("Extreme & Daredevil"),
    lead: "Extreme and daredevil sports",
    heading: "Extreme & Daredevil Sports",
    hue: 5,
    description:
      "Extreme sports on this list carry real risk: diving from towers with vines tied to the ankles, sledging down active volcanoes, or ironing clothes on a mountain ledge.",
  },
  "contests-and-challenges": {
    label: t("Contests & Challenges"),
    seoTitle: "Weird Contests & Championships Around the World",
    lead: "Weird contests and championships",
    heading: "Unusual Contests & Challenges",
    hue: 330,
    description:
      "Contests and challenges crown champions for things few people train for: pulling faces, growing beards, eating pies, charming worms or playing rock-paper-scissors.",
  },
  "festivals-and-games": {
    label: t("Festivals & Multi-Sport Games"),
    heading: "Unusual Festivals & Alternative Games",
    hue: 280,
    description:
      "Alternative games and festivals bundle many unusual events into one day or week, from the 17th-century Cotswold Olimpicks to modern mud, wheelbarrow and redneck games.",
  },
  olympic: {
    label: t("Olympic & Paralympic"),
    heading: "Lesser-Known Olympic & Paralympic Sports",
    hue: 120,
    description:
      "Lesser-known Olympic and Paralympic sports are real medal events that most spectators only meet every few years: sliding down an ice track headfirst, rolling leather balls at a jack, or skiing and shooting in the same race.",
  },
  "major-sports": {
    label: t("Major Sports"),
    heading: "Major Olympic & World Sports",
    hue: 230,
    description:
      "Major sports are the games most of the world already plays and watches, from football and basketball to volleyball and tennis. Each page sets out the rules, the history and the simplest way to start.",
  },
  events: {
    label: t("Novelty Events & Charity Races"),
    heading: "Novelty Events & Charity Races",
    hue: 60,
    description:
      "These are festival events, village traditions and charity races, not sports with fixed rules or a governing body. Most are run by a local club or council once a year, and the rules are often set on the day. We list them separately so you can tell them apart from real sports. Because they happen in one place, reliable details (dates, prizes, whether they still run) change often. Check the organiser before you go.",
  },
  "drinking-games": {
    label: t("Drinking Games & Pub Contests"),
    heading: "Drinking Games & Pub Contests",
    hue: 45,
    description:
      "Drinking games and pub contests are events built around beer: racing with crates, running miles between cans, sailing boats made of empties. They are for adults of legal drinking age, and we cover them as curiosities, not as a recommendation to drink.",
  },
  "banned-and-historic": {
    label: t("Banned & Historic"),
    heading: "Banned & Historic Sports",
    hue: 10,
    description:
      "Banned and historic sports are contests that were once played and have since been outlawed, abandoned or widely condemned, usually because they harmed animals or people. We describe them as history, so you can understand why they ended.",
  },
  "clothing-optional": {
    label: t("Clothing-Optional Events"),
    heading: "Clothing-Optional & Naked Sports Events",
    hue: 340,
    description:
      "Clothing-optional events are races and games held naked or nearly so, usually for charity or at naturist resorts. Coverage here is factual and non-explicit, and the pages carry no advertising.",
  },
  hybrid: {
    label: t("Hybrid"),
    heading: "Unusual Hybrid Sports",
    hue: 320,
    description:
      "Hybrid sports deliberately combine two disciplines, or reinvent a familiar game with new equipment, producing contests that reward unusual combinations of skills.",
  },
} as const satisfies Record<string, Category>;

/** A sport's region is its heartland today, which can differ from its country of origin. */
export const regions = {
  asia: {
    label: t("Asia"),
    lead: "Rare sports from Asia",
    seoTitle: "Rare Sports From Asia: Unusual Asian Games",
    description:
      "Rare sports from Asia include some of the oldest unusual sports still played today, from Southeast Asian kick volleyball to South Asian raiding games and Central Asian horseback contests.",
  },
  europe: {
    label: t("Europe"),
    seoTitle: "Rare Sports From Europe: Unusual European Games",
    lead: "Rare sports from Europe",
    description:
      "Europe's rare sports range from prehistoric Gaelic field games to modern inventions born in art galleries and Spanish holiday resorts.",
  },
  americas: {
    label: t("Americas"),
    seoTitle: "Rare Sports From the Americas: Unusual Games",
    lead: "Rare sports from the Americas",
    description:
      "The Americas have produced unusual sports designed for inclusion and cooperation, alongside imported games that took on new life far from home.",
  },
  oceania: {
    label: t("Oceania"),
    seoTitle: "Rare Sports From Oceania: Australia, NZ & Pacific",
    lead: "Rare sports from Oceania",
    description:
      "Oceania's lesser-known sports often thrive in clubs and schools first, growing into international competitions with surprisingly strong national teams.",
  },
  africa: {
    label: t("Africa"),
    seoTitle: "Rare Sports From Africa: Unusual African Games",
    lead: "Rare sports from Africa",
    description:
      "Africa's unusual contests include community traditions and modern competitions that have drawn international attention.",
  },
  worldwide: {
    label: t("Worldwide"),
    description:
      "Some unusual sports have no single heartland: they are played at parties, schools, fairs and championships all over the world.",
  },
} as const;

/** Cross-cutting labels: unlike `category`, a sport can carry several. */
export const tags = {
  "summer-olympics": {
    label: t("Summer Olympics"),
    heading: "Summer Olympic Sports",
    description:
      "Summer Olympic sports are on the programme of the Summer Games, held every four years. This list covers the disciplines we have written up so far, from fencing and canoe slalom to sport climbing.",
  },
  "winter-olympics": {
    label: t("Winter Olympics"),
    heading: "Winter Olympic Sports",
    description:
      "Winter Olympic sports are contested on snow and ice at the Winter Games, from sliding sports such as luge and skeleton to curling, biathlon and ski mountaineering.",
  },
  paralympics: {
    label: t("Paralympics"),
    heading: "Paralympic Sports",
    description:
      "Paralympic sports are medal events at the Summer or Winter Paralympic Games for athletes with impairments, including goalball, boccia, wheelchair rugby and para ice hockey.",
  },
  "former-olympic": {
    label: t("Former Olympic Sports"),
    heading: "Former Olympic Sports",
    description:
      "Former Olympic sports were once part of the Games and later dropped, such as tug of war and rope climbing, which last appeared in the early 20th century.",
  },
} as const;

export const difficulties = {
  beginner: {
    label: t("Beginner"),
    description:
      "Beginner-friendly sports can be tried in a single session with minimal fitness, little equipment and no specialist skills.",
  },
  intermediate: {
    label: t("Intermediate"),
    description:
      "Intermediate sports are easy to start but need weeks of practice for basic competence, usually because of a technical skill or fitness demand.",
  },
  advanced: {
    label: t("Advanced"),
    description:
      "Advanced sports demand rare skills, high fitness or specialist equipment, and often years of training before competitive play.",
  },
} as const;

export type CategoryId = keyof typeof categories;
export type RegionId = keyof typeof regions;
export type DifficultyId = keyof typeof difficulties;
export type TagId = keyof typeof tags;

export const keysOf = <T extends object>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]];

/** Facet routing + H1 wording in one place, shared by facet pages, /explore, the sitemap and llms.txt. */
export const facets = {
  category: {
    path: "categories",
    title: "Categories",
    items: categories as Record<string, { label: string; description: string; seoTitle?: string; lead?: string }>,
    heading: (label: string) =>
      Object.values(categories).find((c) => c.label === label)?.heading ?? `Unusual ${label} Sports`,
  },
  region: {
    path: "regions",
    title: "Regions",
    items: regions as Record<string, { label: string; description: string; seoTitle?: string; lead?: string }>,
    heading: (label: string) => `Unusual Sports from ${label}`,
  },
  tag: {
    path: "tags",
    title: "Tags",
    items: tags as Record<string, { label: string; description: string }>,
    heading: (label: string) => Object.values(tags).find((c) => c.label === label)?.heading ?? label,
  },
  difficulty: {
    path: "difficulty",
    title: "Difficulty levels",
    items: difficulties as Record<string, { label: string; description: string }>,
    heading: (label: string) => (label === "Beginner" ? "Beginner-Friendly Unusual Sports" : `${label} Unusual Sports`),
  },
} as const;

export type FacetKey = keyof typeof facets;

/** Facet pages listing fewer sports than this are noindex and left out of the sitemap. */
export const MIN_INDEXED = 3;
