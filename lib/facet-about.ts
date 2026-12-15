/**
 * Longer, hand-written context for hub pages (tags, categories, regions), shown under the sport grid.
 * Links use [text](/path). Keep every figure tied to a source listed with it.
 */
export type FacetAbout = { heading: string; paragraphs: string[]; sources: { title: string; url: string }[] };

const wiki = (title: string, page: string) => ({ title: `${title} - Wikipedia`, url: `https://en.wikipedia.org/wiki/${page}` });

export const facetAbout: Record<string, FacetAbout> = {
  "tag/paralympics": {
    heading: "How the Paralympic programme fits together",
    paragraphs: [
      "Paris 2024 held 549 medal events across 22 sports. Most were adapted versions of Olympic sports, such as [wheelchair fencing](/sports/wheelchair-fencing) or [sitting volleyball](/sports/sitting-volleyball). Two had no Olympic counterpart at all: [goalball](/sports/goalball), played by blind and visually impaired athletes with a ball that has bells inside, and [boccia](/sports/boccia), a precision ball game for athletes with severe impairments.",
      "The winter programme is much smaller. Milano Cortina 2026 had 79 events in six sports, and para alpine skiing alone accounted for 30 of them. The other five were para biathlon, para cross-country skiing, para snowboard, [wheelchair curling](/sports/wheelchair-curling) and para ice hockey, which we cover under its older name, [sledge hockey](/sports/sledge-hockey).",
      "Some pages here cover a sport at both Games. [Table tennis](/sports/table-tennis) and [taekwondo](/sports/taekwondo) are good examples. Where a para version differs enough to need its own rules, such as classification or a tethered guide runner, it has its own page.",
    ],
    sources: [wiki("2024 Summer Paralympics", "2024_Summer_Paralympics"), wiki("2026 Winter Paralympics", "2026_Winter_Paralympics")],
  },
  "tag/summer-olympics": {
    heading: "What changes at Los Angeles 2028",
    paragraphs: [
      "The LA 2028 programme has 353 events in 36 sports, four sports more than Paris. [Flag football](/sports/flag-football) and [squash](/sports/squash) make their Olympic debuts. [Cricket](/sports/cricket) returns for the first time since 1900, and [lacrosse](/sports/lacrosse) for the first time as a medal sport since 1908. [Baseball](/sports/baseball) and [softball](/sports/softball) come back as well.",
      "Three sports that started as host-city extras in Tokyo are now on the core programme: [skateboarding](/sports/skateboarding), [sport climbing](/sports/sport-climbing) and [surfing](/sports/surfing). [Breaking](/sports/breaking) went the other way. It debuted in Paris 2024 and is not on the LA list.",
      "Modern pentathlon swaps riding for an obstacle course from 2028. Our [modern pentathlon](/sports/modern-pentathlon) page explains the change.",
    ],
    sources: [wiki("2028 Summer Olympics", "2028_Summer_Olympics")],
  },
  "tag/winter-olympics": {
    heading: "The Milano Cortina 2026 programme",
    paragraphs: [
      "Milano Cortina 2026 held 116 events in eight sports, split into 16 disciplines. The Winter Games count sports differently from the Summer Games. Skiing is one sport made up of several disciplines, which is why [biathlon](/sports/biathlon), [luge](/sports/luge) and [curling](/sports/curling) each count as a whole sport on their own.",
      "The one new arrival was [ski mountaineering](/sports/ski-mountaineering). It had three medal events: a men's sprint, a women's sprint and a mixed relay. Racers climb on skis fitted with skins, carry their skis up a section of steps, then ski down.",
      "The sliding sports make the strangest set. [Luge](/sports/luge) is ridden feet first and [skeleton](/sports/skeleton) head first, while [bobsleigh](/sports/bobsleigh) is steered from inside a sled. All three share the same ice track.",
    ],
    sources: [wiki("2026 Winter Olympics", "2026_Winter_Olympics")],
  },
  "tag/former-olympic": {
    heading: "Dropped, and sometimes brought back",
    paragraphs: [
      "The early Games were loose about what counted as an Olympic sport. Paris 1900 ran alongside a World's Fair, and its programme took in [Basque pelota](/sports/basque-pelota), cricket and croquet. [Tug of war](/sports/tug-of-war) stayed on the programme from 1900 until 1920. [Rope climbing](/sports/rope-climbing) was part of men's gymnastics from 1896 to 1932.",
      "Dropped does not always mean gone. [Cricket](/sports/cricket) returns at Los Angeles in 2028, 128 years after its only Olympic match. [Lacrosse](/sports/lacrosse) last awarded medals in 1908 and will award them again in 2028. [Golf](/sports/golf) took a longer road: it was played in 1900 and 1904, then returned in 2016.",
      "We are adding more of these sports over time. Each page explains when the sport was played at the Games and why it was dropped.",
    ],
    sources: [wiki("2028 Summer Olympics", "2028_Summer_Olympics"), wiki("Tug of war at the Summer Olympics", "Tug_of_war_at_the_Summer_Olympics")],
  },
  "category/major-sports": {
    heading: "Why a rare-sports site covers the big ones",
    paragraphs: [
      "Most unusual sports are variations on a game people already know. You need the rules of the original to see what has changed. So these pages are written as starting points, and each one links to the stranger versions of its sport.",
      "Some examples: [basketball](/sports/basketball) leads to [3x3](/sports/3x3-basketball), [wheelchair basketball](/sports/wheelchair-basketball) and [unicycle basketball](/sports/unicycle-basketball). [Volleyball](/sports/volleyball) leads to [beach volleyball](/sports/beach-volleyball) and [sitting volleyball](/sports/sitting-volleyball). Rugby leads to [sevens](/sports/rugby-sevens), [wheelchair rugby](/sports/wheelchair-rugby) and [underwater rugby](/sports/underwater-rugby), which is played on the bottom of a pool. [Football](/sports/football) leads to [blind football](/sports/blind-football), where the ball rattles so players can hear it.",
    ],
    sources: [],
  },
  "category/clothing-optional": {
    heading: "What these events have in common",
    paragraphs: [
      "None of these is a sport in its own right. They are familiar games, races or protests held without clothes, and why people strip off differs from event to event. Australia's beach carnivals, written up under [Nude Olympics](/sports/nude-olympics), and San Francisco's [Nude Beach Olympics](/sports/nude-beach-olympics) are naturist days out. Pamplona's [Running of the Nudes](/sports/running-of-the-nudes) is an animal-rights protest. Dunedin's [naked rugby](/sports/naked-rugby) is a student tradition held on Test match days.",
      "Where you can hold one depends on local nudity laws, and those vary a lot. The Australian naturist games moved from Noosa in Queensland to Byron Bay in 2017 because Queensland's laws were stricter. For an overview of the whole scene, start with [nude sports](/sports/nude-sports).",
    ],
    sources: [],
  },
};

export const getFacetAbout = (key: string, id: string) => facetAbout[`${key}/${id}`];
