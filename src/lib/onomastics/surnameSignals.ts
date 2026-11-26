import { cyrillicToLatin, isCyrillic } from "@/lib/translit/variants";
import type { ConfidenceLevel, CountryCode, SurnameSignal } from "@/lib/types";

interface SignalPattern {
  id: string;
  origin: string;
  countries: CountryCode[];
  confidence: ConfidenceLevel;
  exactCyr?: string[];
  exactLat?: string[];
  suffixCyr?: string[];
  suffixLat?: string[];
  rootCyr?: string[];
  rootLat?: string[];
  reason: {
    en: string;
    ru: string;
    uk: string;
  };
}

const SIGNAL_PATTERNS: SignalPattern[] = [
  {
    id: "ashkenazi_core",
    origin: "Ashkenazi Jewish",
    countries: ["IL", "DE"],
    confidence: "high",
    exactCyr: [
      "коган",
      "каган",
      "коэн",
      "леви",
      "левин",
      "левитин",
      "рабинович",
      "шапиро",
      "кац",
      "бродский",
      "френкель",
      "гирш",
      "абрамович",
      "израиль",
      "израилев",
      "айзман",
      "вайсман",
      "бернштейн",
      "гольдштейн",
      "зильберштейн",
      "розенблюм",
      "розенберг",
      "гринберг",
      "зингер",
      "гуревич",
      "лившиц",
      "лифшиц",
      "каплан",
      "фельдман",
      "цукерман",
      "шварцман",
      "вальман",
      "перельман",
      "эпштейн",
    ],
    exactLat: [
      "kogan",
      "kagan",
      "cohen",
      "kohan",
      "levi",
      "levin",
      "levy",
      "rabinovich",
      "shapiro",
      "katz",
      "brodsky",
      "frenkel",
      "hirsch",
      "abramovich",
      "israel",
      "weisman",
      "bernstein",
      "goldstein",
      "silberstein",
      "rosenberg",
      "greenberg",
      "gurevich",
      "lifshitz",
      "kaplan",
      "feldman",
      "epstein",
    ],
    rootCyr: [
      "гольд",
      "зильбер",
      "розен",
      "айзен",
      "рабин",
      "абрам",
      "моис",
      "израил",
      "перель",
      "шпигель",
      "цукер",
    ],
    rootLat: [
      "gold",
      "silber",
      "rosen",
      "eisen",
      "rabin",
      "abram",
      "israel",
      "zucker",
    ],
    reason: {
      en: "Strong Ashkenazi Jewish onomastic pattern — relevant for Israel (Law of Return) and Germany (§ 23 AufenthG / Art. 116 GG).",
      ru: "Выраженный ашкеназский/еврейский ономастический след — релевантно для Израиля (Закон о возвращении) и Германии (§ 23 AufenthG / Art. 116 GG).",
      uk: "Виразний ашкеназький/єврейський ономастичний слід — релевантно для Ізраїлю (Закон про повернення) та Німеччини (§ 23 AufenthG / Art. 116 GG).",
    },
  },
  {
    id: "german_core",
    origin: "German / Volga German",
    countries: ["DE"],
    confidence: "high",
    exactCyr: [
      "шнайдер",
      "шнейдер",
      "мюллер",
      "миллер",
      "вайс",
      "вейс",
      "фишер",
      "бауэр",
      "майер",
      "мейер",
      "вагнер",
      "беккер",
      "вебер",
      "шульц",
      "шульце",
      "хоффман",
      "гофман",
      "краузе",
      "кляйн",
      "клейн",
      "шмидт",
      "шмид",
      "рихтер",
      "вольф",
      "шварц",
      "браун",
      "цайтлер",
      "кейзер",
      "кайзер",
      "гербер",
      "крюгер",
    ],
    exactLat: [
      "schneider",
      "shnayder",
      "muller",
      "mueller",
      "weiss",
      "fischer",
      "bauer",
      "meyer",
      "maier",
      "wagner",
      "becker",
      "weber",
      "schulz",
      "hoffmann",
      "hofmann",
      "krause",
      "klein",
      "schmidt",
      "richter",
      "wolf",
      "schwarz",
      "krueger",
    ],
    suffixCyr: ["ман", "манн", "берг", "штайн", "штейн", "баум", "фельд", "таль", "хауз", "хаус", "бург"],
    suffixLat: ["mann", "berg", "stein", "baum", "feld", "thal", "haus", "burg"],
    reason: {
      en: "Germanic surname root/suffix common among Volga Germans, Black Sea Germans, and German-Jewish lines.",
      ru: "Немецкий корень или суффикс фамилии (характерен для поволжских и черноморских немцев, а также немецко-еврейских линий).",
      uk: "Німецький корінь або суфікс прізвища (характерний для поволзьких і чорноморських німців, а також німецько-єврейських ліній).",
    },
  },
  {
    id: "polish_core",
    origin: "Polish / Interwar Borderlands",
    countries: ["PL"],
    confidence: "medium",
    exactCyr: [
      "ковальский",
      "новак",
      "вишневский",
      "зелинский",
      "каминский",
      "левандовский",
      "войцеховский",
      "шиманский",
      "домбровский",
      "яблонский",
      "маевский",
    ],
    exactLat: [
      "kowalski",
      "nowak",
      "wisniewski",
      "zielinski",
      "kaminski",
      "lewandowski",
      "dabrowski",
      "jablonski",
      "majewski",
    ],
    suffixCyr: ["ский", "цкий", "ський", "цький", "вич", "овский", "евский"],
    suffixLat: ["ski", "cki", "wicz", "owski", "ewski", "czuk"],
    reason: {
      en: "Surname morphology associated with Polish or interwar Eastern Borderlands (Kresy) registries.",
      ru: "Морфология фамилии характерна для польских родов и территорий бывшей Второй Речи Посполитой.",
      uk: "Морфологія прізвища характерна для польських родів та земель міжвоєнної Польщі.",
    },
  },
  {
    id: "romanian_core",
    origin: "Romanian / Moldovan",
    countries: ["RO"],
    confidence: "high",
    exactCyr: [
      "попеску",
      "ионеску",
      "мунтяну",
      "чокану",
      "русу",
      "лупу",
      "унгуряну",
      "думитру",
      "джорджеску",
      "морару",
      "ротару",
      "чеботарь",
      "чоботару",
    ],
    exactLat: [
      "popescu",
      "ionescu",
      "munteanu",
      "ciocanu",
      "rusu",
      "lupu",
      "ungureanu",
      "dumitru",
      "moraru",
      "rotaru",
      "ciobotaru",
    ],
    suffixCyr: ["еску", "яну", "ару", "уцэ"],
    suffixLat: ["escu", "eanu", "aru", "uta"],
    reason: {
      en: "Romanian/Moldovan surname pattern — check Bessarabia & Bukovina Article 11 citizenship pathways.",
      ru: "Румынско-молдавский тип фамилии — проверьте право на гражданство Румынии по статье 11 (Бессарабия и Буковина).",
      uk: "Румунсько-молдавський тип прізвища — перевірте право на громадянство Румунії за ст. 11 (Бессарабія та Буковина).",
    },
  },
  {
    id: "hungarian_core",
    origin: "Hungarian / Transcarpathian",
    countries: ["HU"],
    confidence: "high",
    exactCyr: ["ковач", "надь", "сабо", "тот", "хорват", "варга", "молнар", "киш", "фаркаш", "балог"],
    exactLat: ["kovacs", "nagy", "szabo", "toth", "horvath", "varga", "molnar", "kiss", "farkas", "balogh"],
    reason: {
      en: "Classic Hungarian surname — strongly linked to Hungary's Simplified Naturalization if paired with Transcarpathian/historical roots.",
      ru: "Характерная венгерская фамилия — при корнях из Закарпатья или исторической Венгрии возможна упрощённая натурализация.",
      uk: "Характерне угорське прізвище — за наявності коріння із Закарпаття чи історичної Угорщини можлива спрощена натуралізація.",
    },
  },
  {
    id: "bulgarian_core",
    origin: "Bulgarian Diaspora",
    countries: ["BG"],
    confidence: "medium",
    exactCyr: ["стоянов", "димитров", "георгиев", "тодоров", "николов", "христов", "атанасов", "колев", "маринов"],
    exactLat: ["stoyanov", "dimitrov", "georgiev", "todorov", "nikolov", "hristov", "atanasov", "kolev", "marinov"],
    reason: {
      en: "Common Bulgarian diaspora surname (notably in Odesa/Bessarabia and Zaporizhzhia communities).",
      ru: "Характерная болгарская фамилия (встречается у бессарабских и таврических болгар Одесской и Запорожской областей).",
      uk: "Характерне болгарське прізвище (поширене серед бессарабських та таврійських болгар Одещини й Запоріжжя).",
    },
  },
  {
    id: "baltic_core",
    origin: "Lithuanian / Latvian",
    countries: ["LT", "LV"],
    confidence: "high",
    suffixCyr: ["аускас", "итис", "юнас", "енас", "инш", "сонс", "калнс"],
    suffixLat: ["auskas", "aitis", "unas", "enas", "ins", "sons", "kalns"],
    reason: {
      en: "Distinctive Baltic surname ending (Lithuanian or Latvian origin).",
      ru: "Характерное балтийское окончание фамилии (литовское или латышское происхождение).",
      uk: "Характерне балтійське закінчення прізвища (литовське або латиське походження).",
    },
  },
  {
    id: "pontic_greek",
    origin: "Pontic Greek",
    countries: ["GR"],
    confidence: "high",
    exactCyr: ["саввиди", "илиади", "харалампиди", "пападопуло", "попандопуло", "кессиди", "асланиди"],
    exactLat: ["savvidi", "savvidis", "iliadi", "papadopoulos", "kessidis", "aslanidis"],
    suffixCyr: ["иди", "ади", "опуло", "опулос"],
    suffixLat: ["idis", "iadis", "opoulos", "opulo"],
    reason: {
      en: "Pontic Greek surname pattern — relevant for Greece Article 15 (post-Soviet Omogeneis).",
      ru: "Понтийская греческая фамилия — релевантно для программы репатриации в Грецию (ст. 15, понтийские греки СССР).",
      uk: "Понтійське грецьке прізвище — релевантно для репатріації до Греції (ст. 15, понтійські греки СРСР).",
    },
  },
];

export function analyzeSurnames(surnames: string[]): SurnameSignal[] {
  const signals: SurnameSignal[] = [];

  for (const raw of surnames) {
    const clean = raw.trim();
    if (!clean) continue;
    const lower = clean.toLowerCase();
    const cyr = isCyrillic(lower) ? lower : "";
    const lat = (isCyrillic(lower) ? cyrillicToLatin(lower) : lower).toLowerCase();

    for (const pattern of SIGNAL_PATTERNS) {
      let matched = false;

      if (cyr && pattern.exactCyr?.some((w) => cyr === w || cyr.includes(w))) {
        matched = true;
      }
      if (!matched && pattern.exactLat?.some((w) => lat === w || lat.includes(w))) {
        matched = true;
      }
      if (!matched && cyr && pattern.rootCyr?.some((r) => cyr.includes(r))) {
        matched = true;
      }
      if (!matched && pattern.rootLat?.some((r) => lat.includes(r))) {
        matched = true;
      }
      if (!matched && cyr && pattern.suffixCyr?.some((sf) => cyr.endsWith(sf) && cyr.length > sf.length + 2)) {
        matched = true;
      }
      if (!matched && pattern.suffixLat?.some((sf) => lat.endsWith(sf) && lat.length > sf.length + 2)) {
        matched = true;
      }

      if (matched) {
        signals.push({
          surname: clean,
          origin: pattern.origin,
          countries: pattern.countries,
          confidence: pattern.confidence,
          reason: pattern.reason,
        });
      }
    }
  }

  return signals;
}
