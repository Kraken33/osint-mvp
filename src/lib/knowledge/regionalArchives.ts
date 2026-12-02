/**
 * Curated regional archival routing & verified institutional entry points for paid Deep Research (€5 / €15).
 * Archival methodology and verified institutional references adapted from
 * DenisSergeevitch/ex-ussr-kinship-research (MIT License).
 */
import type { CountryCode } from "@/lib/types";

export interface RegionalArchiveModule {
  id: string;
  regionLabel: string;
  countries: CountryCode[];
  placeRegex: RegExp;
  verifiedUrls: Array<{ title: string; url: string }>;
  guidance: string;
}

const REGIONAL_MODULES: RegionalArchiveModule[] = [
  {
    id: "bessarabia_moldova_romania",
    regionLabel: "Bessarabia, Moldova, Transnistria & Romania (Art. 11)",
    countries: ["RO"],
    placeRegex:
      /бессараб|кишин|chisinau|chișinău|бельц|balti|bălți|измаил|izmail|бендер|тирас|сорок|одес|аккерман|хотин|молдов|moldov|румын|romani|буковин/i,
    verifiedUrls: [
      {
        title: "ANA Moldova — Fond 211 Bessarabia Parish Metric Books",
        url: "https://arhiva.gov.md/inventarele-fondului-211-registrele-parohiilor-din-basarabia/",
      },
      {
        title: "ANA Moldova — Official Archive Services (1820–1924)",
        url: "https://arhiva.gov.md/servicii/",
      },
      {
        title: "ANA Moldova — Fond 36 Chisinau Senior Notary (1870–1917)",
        url: "https://arhiva.gov.md/fondul-nr-36-notarul-superior-al-judecatoriei-districtului-chisinau-al-guberniei-basarabia-1870-1917/",
      },
      {
        title: "FamilySearch — Moldova Church Books Collection (1943763)",
        url: "https://www.familysearch.org/en/search/collection/1943763",
      },
    ],
    guidance: `BESSARABIA / MOLDOVA / ROMANIA ARCHIVAL PLAYBOOK:
- Primary metric-book repository: National Agency of Archives of Moldova (ANA, arhiva.gov.md) — Fond 211 ("Registrele parohiilor din Basarabia") holds Orthodox, Jewish, and other parish books; Fond 134 ("Camera de stat a Guberniei Basarabiei") holds revision lists / fiscal censuses.
- Chisinau & Bessarabia notarial fonds (property, dowries, inheritance): Fond 36 (1870–1917) and Fond 1437 (1869–1940) at ANA.
- Jurisdictional & script shifts: Russian Empire (until 1918, Cyrillic) -> Greater Romania (1918–1940, Latin Romanian spelling!) -> USSR/MSSR (1940+, Cyrillic; MASSR switched scripts in 1932–1938). Always search BOTH Cyrillic and Romanian Latin variants (e.g. Ș/Ț/Ă/Î).
- For Romania Art. 11 citizenship restoration, vital records from 1918–1940 Greater Romania (Bessarabia + Northern Bukovina + Hertsa) are decisive; request full historical civil extracts via ANA (arhiva.gov.md/servicii/) or local Starea Civilă / regional archives (Chernivtsi/Odesa oblast archives for Ukrainian Bessarabia/Bukovina).`,
  },
  {
    id: "galicia_bukovina_poland",
    regionLabel: "Habsburg Galicia, Bukovina & Interwar Poland (1920–1939)",
    countries: ["PL"],
    placeRegex:
      /львов|львів|lviv|lwów|lemberg|тернопол|ternopil|ивано-франков|станислав|stanisławów|черновц|чернівц|chernivtsi|галиц|galici|волын|брест|гродн|варшав|краков|люблин|польш|poland|polsk|кресы|kresy/i,
    verifiedUrls: [
      {
        title: "Szukaj w Archiwach — Polish State Archives Portal",
        url: "https://www.szukajwarchiwach.gov.pl/",
      },
      {
        title: "Geneteka — Polish Parish Metric Book Index",
        url: "https://geneteka.genealodzy.pl/",
      },
      {
        title: "AGAD Warsaw — Central Archives of Historical Records (Zabuzanskie)",
        url: "https://agad.gov.pl/",
      },
      {
        title: "UaRoots — Ukrainian Archival Catalog & Metric Indexes",
        url: "https://uaroots.com.ua/catalog",
      },
    ],
    guidance: `GALICIA / BUKOVINA / INTERWAR POLAND ARCHIVAL PLAYBOOK:
- Jurisdictional chain: Habsburg Galicia (1772–1918) / Bukovina (1775–1918) -> Interwar Poland (Lwów, Stanisławów, Tarnopol, Wołyń, Polesie, Nowogródek, Wilno voivodeships, 1920–1939) or Romania (Bukovina) -> USSR (1939/1940+).
- Metric books & consistory copies: Roman Catholic, Greek Catholic, Jewish, and Lutheran books were kept in Latin, Polish, or German. If a parish original was lost in WWII, check the Consistory duplicate ("консисторские копии") stored as a separate archival unit at AGAD (Warsaw, "księgi zabużańskie") or ЦДІАЛ (Lviv) / областные ДАЛО/ДАТО/ДАЧО.
- Name & surname traps: Expect Polish/Latin forms (Wasyl, Hryc, Iwan, Andrej; endings -czuk instead of -чук, -ski/-cki, Sz/Cz/Rz).
- Calendar trap: Do NOT assume Julian vs Gregorian strictly from state borders — check both denomination and heading of each specific book (double dates were common).`,
  },
  {
    id: "germany_forced_labour_bundesarchiv",
    regionLabel: "Germany — Bundesarchiv, EWZ, Arolsen & Forced Labour / POWs",
    countries: ["DE", "IL"],
    placeRegex:
      /герман|german|deutsch|берлин|berlin|мюнхен|гессен|прусс|pruss|калининград|кёнигсберг|поволж|энгельс|engels|саратов|saratov|марксштадт|остарбайт|arolsen|bundesarchiv|переселен/i,
    verifiedUrls: [
      {
        title: "Bundesarchiv — Personal & Family Research (EWZ / Genealogy)",
        url: "https://www.bundesarchiv.de/im-archiv-recherchieren/archivgut-recherchieren/personen-und-familienforschung/",
      },
      {
        title: "Bundesarchiv — Soviet POWs in Germany 1941–1945 (RU Form)",
        url: "https://www.bundesarchiv.de/im-archiv-recherchieren/archivgut-recherchieren/personen-und-familienforschung/personenbezogene-unterlagen-militaerischer-herkunft-bis-1945/zaprosy-o-sovetskikh-voennoplennykh-nakhodivshikhsja-pod-strazhei-v-germanii-v-1941-1945-gg/",
      },
      {
        title: "Arolsen Archives — Official Research Inquiry Form",
        url: "https://arolsen-archives.org/en/archive/inquiry/",
      },
      {
        title: "Arolsen Archives — Online Collections Search",
        url: "https://collections.arolsen-archives.org/en/search",
      },
    ],
    guidance: `GERMANY / FORCED LABOUR / EWZ / BUNDESARCHIV PLAYBOOK:
- Arolsen Archives online collections are only a subset of the full archive: if online search is empty for a deported person, forced laborer (Ostarbeiter), camp prisoner, or DP, submit the free official inquiry form at arolsen-archives.org/en/archive/inquiry/.
- Bundesarchiv (bundesarchiv.de): holds EWZ (Einwandererzentralstelle) resettlement/naturalization files, Wehrmacht/military files, and Soviet POW records (1941–1945). Requests require a signed Benutzungsantrag (and for Soviet POWs, the questionnaire can even be submitted in Russian).
- German civil registries (Personenstandsregister): older civil books (births >110y, marriages >80y, deaths >30y) move from local Standesamt to municipal or state archives (e.g. Landesarchiv / Arcinsys).
- Volga / Black Sea Germans (BVFG § 4 / § 27): combine Soviet 1941 deportation / rehabilitation certificates (МВД / ИЦ МВД / областной архив) with ZAGS birth extracts showing 5th-line ethnicity ("немец/немка").`,
  },
  {
    id: "post_soviet_ru_ua_by_archives",
    regionLabel: "Russia, Ukraine & Belarus — ZAGS 5th-Line, Oblast Archives & WWI/WWII",
    countries: ["DE", "IL", "PL", "RO", "LV", "LT"],
    placeRegex:
      /росси|russia|москв|питер|петербург|саратов|самар|оренбург|челябинск|сибир|томск|казах|украин|ukrain|киев|київ|харьков|днепр|одесс|чернигов|полтав|житомир|винниц|беларус|belarus|минск|гомел|витебск|могилев|брест|гродн/i,
    verifiedUrls: [
      {
        title: "Kudinov Regional Archives & Metric Books Directory (RU/UA/BY)",
        url: "https://metrics.tilda.ws/",
      },
      {
        title: "GWAR — WWI 1914–1918 Archive Portal (Russian Empire)",
        url: "https://gwar.mil.ru/heroes/",
      },
      {
        title: "SODD Belarus — Unified Archival Open Access System",
        url: "https://sodd.by/",
      },
      {
        title: "Yandex Archive Search — OCR-Indexed Metric Books & Records",
        url: "https://yandex.ru/archive",
      },
      {
        title: "Russian MinJust Order #200 — ZAGS Certificates 'Other Info' (5th Line)",
        url: "https://base.garant.ru/72066628/",
      },
    ],
    guidance: `RUSSIA / UKRAINE / BELARUS ARCHIVAL PLAYBOOK:
- CRITICAL ZAGS TIP (Russia — MinJust Order #200, 01.10.2018): Do NOT request only a standard duplicate birth certificate (повторное свидетельство) — explicitly request an archival certificate ("справка о рождении/браке по форме № 2 / № 4") with written request to fill the "Иные сведения" (Other Information) field verbatim from the original act book! That is where parents' nationality (5th line), exact birthplace, and occupation are preserved.
- Repression, dekulakization & rehabilitation: check regional State Archives (фонды сельсоветов/райисполкомов for раскулачивание 1929–1933) AND regional Information Centers of MVD (ИЦ МВД) / FSB archives for rehabilitation files (справка о реабилитации) and special settlement records.
- Pre-1917 & WWI: GWAR (gwar.mil.ru) gives exact pre-revolutionary gubernia/uezd/volost/village for men born ~1875–1899; Yandex Archive Search (yandex.ru/archive) provides HTR full-text search across digitized metric books; metrics.tilda.ws maps which regional archive/AIS holds each oblast's metric books; sodd.by searches Belarus state archives; uaroots.com.ua indexes Ukrainian regional archives.`,
  },
];

export function selectRegionalArchiveContext(params: {
  places: string[];
  countries: CountryCode[];
}): {
  promptBlock: string;
  verifiedUrls: Array<{ title: string; url: string }>;
} {
  const placeBlob = params.places.join(" ");
  const countrySet = new Set(params.countries);

  const selected: RegionalArchiveModule[] = [];
  for (const mod of REGIONAL_MODULES) {
    const placeMatch = placeBlob.length > 0 && mod.placeRegex.test(placeBlob);
    const countryMatch = mod.countries.some((c) => countrySet.has(c));
    if (placeMatch || countryMatch) {
      selected.push(mod);
    }
  }

  // Always include post-Soviet playbook if nothing matched specifically
  if (selected.length === 0) {
    selected.push(REGIONAL_MODULES[REGIONAL_MODULES.length - 1]);
  }

  const capped = selected.slice(0, 3);
  const verifiedUrls: Array<{ title: string; url: string }> = [];
  const seenUrls = new Set<string>();
  for (const mod of capped) {
    for (const item of mod.verifiedUrls) {
      if (seenUrls.has(item.url)) continue;
      seenUrls.add(item.url);
      verifiedUrls.push(item);
    }
  }

  const promptBlock = capped
    .map((m) => `### ${m.regionLabel}\n${m.guidance}`)
    .join("\n\n");

  return { promptBlock, verifiedUrls };
}
