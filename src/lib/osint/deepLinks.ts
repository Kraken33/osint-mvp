import type { DeepHuntLink, SurnameVariantGroup } from "@/lib/types";

export function buildDeepHuntLinks(
  variantGroups: SurnameVariantGroup[]
): DeepHuntLink[] {
  const primary = variantGroups[0];
  const cyrillic = primary?.cyrillic ?? "";
  const latin = primary?.latinPrimary ?? "";

  const links: DeepHuntLink[] = [
    {
      id: "gwar_ww1",
      portal: "GWAR (Первая мировая 1914–1918)",
      countryFocus: ["PL", "RO", "LV", "LT", "DE", "IL"],
      queryUsed: cyrillic || latin,
      url: `https://gwar.mil.ru/heroes/?last_name=${encodeURIComponent(cyrillic || latin)}`,
      description: {
        en: "Official WWI 1914–1918 Imperial Army archive — lists exact pre-revolutionary gubernia, uezd, volost & village.",
        ru: "Официальный архив Первой мировой (1914–1918) — содержит губернию, уезд, волость и деревню рождения прадедов.",
        uk: "Офіційний архів Першої світової (1914–1918) — містить губернію, повіт, волость і село народження прадідів.",
      },
    },
    {
      id: "pamyat_naroda",
      portal: "Pamyat Naroda (Память народа)",
      countryFocus: ["IL", "DE", "RO", "PL"],
      queryUsed: cyrillic || latin,
      url: `https://pamyat-naroda.ru/heroes/?last_name=${encodeURIComponent(cyrillic)}`,
      description: {
        en: "WWII Red Army draft cards — frequently list exact Soviet nationality (5th line) and birthplace.",
        ru: "Военные карточки ВОВ — часто содержат графу «национальность» и точное место рождения предка.",
        uk: "Військові картки ДСВ — часто містять графу «національність» і точне місце народження предка.",
      },
    },
    {
      id: "openlist_browse",
      portal: "OpenList (Открытый список)",
      countryFocus: ["DE", "IL", "PL", "RO", "LT", "LV", "GR"],
      queryUsed: cyrillic,
      url: `https://ru.openlist.wiki/${encodeURIComponent("Специальная:Все_страницы")}?from=${encodeURIComponent(
        cyrillic
      )}`,
      description: {
        en: "Browse full USSR political repression & ethnic deportation archive directly around this surname.",
        ru: "Полный алфавитный указатель репрессированных в СССР и депортированных по национальному признаку.",
        uk: "Повний алфавітний покажчик репресованих у СРСР та депортованих за національною ознакою.",
      },
    },
    {
      id: "yandex_archive",
      portal: "Яндекс Поиск по архивам (HTR)",
      countryFocus: ["PL", "RO", "DE", "IL", "LV", "LT"],
      queryUsed: cyrillic || latin,
      url: `https://yandex.ru/archive/search?text=${encodeURIComponent(cyrillic || latin)}`,
      description: {
        en: "Handwritten text recognition (HTR) full-text search across millions of digitized metric books & censuses.",
        ru: "Полнотекстовый поиск (HTR) по миллионам оцифрованных рукописных метрических книг и ревизских сказок.",
        uk: "Повнотекстовий пошук (HTR) по мільйонах оцифрованих рукописних метричних книг і переписів.",
      },
    },
    {
      id: "yad_vashem",
      portal: "Yad Vashem Shoah Victims DB",
      countryFocus: ["IL", "DE"],
      queryUsed: latin || cyrillic,
      url: `https://collections.yadvashem.org/en/names/search-results?page=1&s_last_name_search_val=${encodeURIComponent(
        latin
      )}&t_last_name_search_type=THESAURUS`,
      description: {
        en: "Pages of Testimony & Soviet evacuation lists — key evidence for Israel Law of Return and German restitution.",
        ru: "Листы свидетельских показаний и списки эвакуации — ключевое доказательство для Израиля и реституции в Германии.",
        uk: "Аркуші свідчень та списки евакуації — ключовий доказ для Ізраїлю та реституції в Німеччині.",
      },
    },
    {
      id: "arolsen_archives",
      portal: "Arolsen Archives",
      countryFocus: ["DE", "PL", "IL"],
      queryUsed: latin || cyrillic,
      url: `https://collections.arolsen-archives.org/en/search?s=${encodeURIComponent(
        latin
      )}`,
      description: {
        en: "World's largest Nazi-persecution, forced labor & DP camp archive — essential for Art. 116(2) GG & § 15 StAG.",
        ru: "Крупнейший архив угнанных и репрессированных лиц — база для реституции в Германии (Art. 116 GG / § 15 StAG).",
        uk: "Найбільший архів переслідуваних і примусових робітників — база для реституції в Німеччині (Art. 116 GG / § 15 StAG).",
      },
    },
    {
      id: "compgen_1890",
      portal: "CompGen 1890 German Surname Map",
      countryFocus: ["DE"],
      queryUsed: latin,
      url: `https://nvk.genealogy.net/map/1890:${encodeURIComponent(latin)}`,
      description: {
        en: "Historical 1890 German Empire surname density map — locates exact ancestral districts in Germany/Prussia.",
        ru: "Карта расселения фамилии в Германской империи 1890 г. — помогает найти точный округ происхождения в Германии.",
        uk: "Карта розселення прізвища в Німецькій імперії 1890 р. — допомагає знайти точний округ походження.",
      },
    },
    {
      id: "jewishgen",
      portal: "JewishGen Unified Databases",
      countryFocus: ["IL", "DE", "RO", "PL"],
      queryUsed: `${latin} (DM: ${primary?.dmSoundex ?? "000000"})`,
      url: `https://www.jewishgen.org/databases/all/`,
      description: {
        en: "Eastern European metric books, ChGK Soviet lists & Pale of Settlement registries (use DM Soundex code).",
        ru: "Метрические книги и списки ЧГК по Российской империи и СССР (ищите по коду Daitch-Mokotoff).",
        uk: "Метричні книги та списки НДК по Російській імперії й СРСР (шукайте за кодом Daitch-Mokotoff).",
      },
    },
    {
      id: "familio_search",
      portal: "Familio (Справочник мест и фамилий)",
      countryFocus: ["PL", "RO", "DE", "IL", "LV", "LT"],
      queryUsed: cyrillic || latin,
      url: `https://familio.org/search?q=${encodeURIComponent(cyrillic || latin)}`,
      description: {
        en: "Historical settlement directory (gubernias, parishes, vanished villages) & surname distribution across ex-USSR.",
        ru: "Справочник исчезнувших деревень, приходов, губерний и географии фамилий по всему бывшему СССР.",
        uk: "Довідник зниклих сіл, парафій, губерній та географії прізвищ по колишньому СРСР.",
      },
    },
    {
      id: "metrics_directory",
      portal: "Указатель архивов и метрик (RU / UA / BY)",
      countryFocus: ["PL", "RO", "DE", "IL"],
      queryUsed: cyrillic || latin,
      url: "https://metrics.tilda.ws/",
      description: {
        en: "Curated directory mapping regional archives, FamilySearch microfilms & online metric books across Russia, Ukraine & Belarus.",
        ru: "Сводная таблица региональных архивов России, Украины и Беларуси: где оцифрованы метрические книги онлайн.",
        uk: "Зведена таблиця регіональних архівів України, Білорусі та РФ: де оцифровані метричні книги онлайн.",
      },
    },
  ];

  return links;
}
