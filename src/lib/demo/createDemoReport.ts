import {
  createExampleTree,
  type DeepArchiveAddon,
  type DeepResearchJobState,
  type FamilyTreeState,
  type FullDossierAddon,
  type TreeScanApiResponse,
  type TreeScanFullReport,
} from "@/lib/tree/treeTypes";
import type { Locale } from "@/lib/types";

export interface DemoReportBundle {
  tree: FamilyTreeState;
  scanData: TreeScanApiResponse;
  fullReport: TreeScanFullReport;
  deepArchiveAddon: DeepArchiveAddon;
  fullDossierAddon: FullDossierAddon;
  completedDeepJob: DeepResearchJobState;
}

function pick<T>(locale: Locale, map: Record<Locale, T>): T {
  return map[locale];
}

export function createDemoReportBundle(locale: Locale): DemoReportBundle {
  const tree = createExampleTree(locale);

  const lvivName = pick(locale, { ru: "Львов", uk: "Львів", en: "Lviv" });
  const chernivtsiName = pick(locale, {
    ru: "Черновцы",
    uk: "Чернівці",
    en: "Chernivtsi",
  });
  const engelsName = pick(locale, {
    ru: "Энгельс (Покровск)",
    uk: "Енгельс (Покровськ)",
    en: "Engels (Pokrovsk)",
  });

  const gmMatName = pick(locale, {
    ru: "Мария Яновна Ковальская",
    uk: "Марія Янівна Ковальська",
    en: "Maria Janovna Kowalska",
  });
  const gfMatName = pick(locale, {
    ru: "Иван Степанович Мельник",
    uk: "Іван Степанович Мельник",
    en: "Ivan Stepanovich Melnik",
  });
  const gmPatName = pick(locale, {
    ru: "Анна Карловна Шнайдер",
    uk: "Ганна Карлівна Шнайдер",
    en: "Anna Karlovna Schneider",
  });

  const fullReport: TreeScanFullReport = {
    intent: "citizenship",
    entryMode: "wizard",
    executiveSummary: pick(locale, {
      ru: "Анализ выявил 3 перспективных европейских направления по двум линиям семьи: польскую ветку через Львов (Вторая Речь Посполитая, 1932), румынскую через Черновцы (Северная Буковина, 1930) и немецкую через Поволжье (АССР НП, 1934). Все три территории и фамильные ветки подтверждаются историческими границами 1918–1945 гг. и открытыми архивными базами.",
      uk: "Аналіз виявив 3 перспективні європейські напрями за двома лініями родини: польську гілку через Львів (Друга Річ Посполита, 1932), румунську через Чернівці (Північна Буковина, 1930) та німецьку через Поволжя (АРСР НП, 1934). Усі три території та родинні гілки підтверджуються історичними кордонами 1918–1945 рр. і відкритими архівними базами.",
      en: "Analysis identified 3 strong European descent pathways across two family lines: a Polish branch via Lviv (Second Polish Republic, 1932), a Romanian branch via Chernivtsi (Northern Bukovina, 1930), and a German branch via the Volga German ASSR (Engels, 1934). All three ancestral territories align with 1918–1945 historical borders and open archive indexes.",
    }),
    familyStory: pick(locale, {
      ru: "Материнская линия соединяет два ключевых межвоенных региона Восточной Европы: Львовское воеводство Польши (бабушка Мария Ковальская, 1932) и румынскую Буковину (дедушка Иван Мельник, 1930). По отцовской линии прослеживается немецкая колонистская ветка Шнайдер в Покровске/Энгельсе — столице АССР Немцев Поволжья (1934).",
      uk: "Материнська лінія поєднує два ключові міжвоєнні регіони Східної Європи: Львівське воєводство Польщі (бабуся Марія Ковальська, 1932) та румунську Буковину (дідусь Іван Мельник, 1930). По батьківській лінії простежується німецька колоністська гілка Шнайдер у Покровську/Енгельсі — столиці АРСР Німців Поволжя (1934).",
      en: "The maternal line links two key interwar Eastern European regions: Lwów Voivodeship in Poland (grandmother Maria Kowalska, 1932) and Romanian Bukovina (grandfather Ivan Melnik, 1930). The paternal line traces to the Schneider Volga German family in Pokrovsk/Engels, capital of the Volga German ASSR (1934).",
    }),
    gapAnalysis: pick(locale, {
      ru: "Для подачи по польской или румынской линии критично восстановить первичные актовые записи 1930–1932 гг. из ЦГИАЛ (Львов) и ДАЧО (Черновцы), а также подтвердить смену фамилии матери по цепочке ЗАГС. По линии Шнайдер требуется архивная справка о депортации 1941 года или выписка из переписи 1926/1939 гг. с графой «национальность: немка».",
      uk: "Для подачі за польською або румунською лінією критично відновити первинні актові записи 1930–1932 рр. із ЦДІАЛ (Львів) і ДАЧО (Чернівці), а також підтвердити зміну прізвища матері за ланцюжком РАЦС. По лінії Шнайдер потрібна архівна довідка про депортацію 1941 року або витяг із перепису 1926/1939 рр. із графою «національність: німкеня».",
      en: "For the Polish or Romanian track, primary 1930–1932 vital acts must be retrieved from TsDIAL (Lviv) and DAChO (Chernivtsi) along with the mother's marriage certificate linking surnames. For the Schneider line, a 1941 deportation/rehabilitation certificate or pre-war registry entry stating German nationality is required.",
    }),
    recommendedDeepActions: pick(locale, {
      ru: [
        "Направить официальный запрос в ЦГИАЛ (Львов) и AGAD (Варшава) по метрической записи Марии Ковальской (1932, р.-к. приход Св. Антония).",
        "Запросить в ДАЧО (Черновцы) дубликат акта о рождении Ивана Мельника (1930) периода Королевства Румыния.",
        "Проверить фонды ГИАНП (г. Энгельс) и справку ИЦ МВД о выселении семьи Шнайдер в сентябре 1941 года.",
      ],
      uk: [
        "Надіслати офіційний запит до ЦДІАЛ (Львів) та AGAD (Варшава) щодо метричного запису Марії Ковальської (1932).",
        "Запросити в ДАЧО (Чернівці) дублікат акта про народження Івана Мельника (1930) періоду Королівства Румунія.",
        "Перевірити фонди ГІАНП (м. Енгельс) і довідку про виселення родини Шнайдер у вересні 1941 року.",
      ],
      en: [
        "Submit a formal vital-record request to TsDIAL (Lviv) and AGAD (Warsaw) for Maria Kowalska's 1932 parish birth entry.",
        "Request a certified 1930 Kingdom of Romania birth extract for Ivan Melnik from the Chernivtsi State Archive (DAChO).",
        "Verify Volga German registries in GIANP (Engels) and request a 1941 deportation/rehabilitation certificate for the Schneider family.",
      ],
    }),
    matchedCountries: ["PL", "RO", "DE"],
    openArchiveStats: [
      {
        sourceId: "gwar",
        sourceName: "GWAR 1914–1918",
        totalFound: 48,
      },
      {
        sourceId: "openlist",
        sourceName: "OpenList",
        totalFound: 16,
      },
      {
        sourceId: "compgen",
        sourceName: "CompGen",
        totalFound: 14,
      },
      {
        sourceId: "wikitree",
        sourceName: "WikiTree",
        totalFound: 6,
      },
    ],
    totalOpenArchiveMatches: 84,
    totalOpenArchiveMatchesPlus: false,
    leads: [
      {
        id: "demo-lead-1",
        country: "PL",
        matchStrength: "exact_lead",
        sourceClass: "A",
        title: pick(locale, {
          ru: "Ковальский Ян Францевич (Kowalski Jan)",
          uk: "Ковальський Ян Францевич (Kowalski Jan)",
          en: "Jan Kowalski (Kowalski Jan Franciszek)",
        }),
        maskedTitle: "К****** Ян Ф.",
        era: "1904–1938",
        location: pick(locale, {
          ru: "г. Львов (Lwów), приход Св. Антония, II Речь Посполитая",
          uk: "м. Львів (Lwów), парафія Св. Антонія, II Річ Посполита",
          en: "Lviv (Lwów), St. Anthony Parish, Second Polish Republic",
        }),
        nationality: pick(locale, {
          ru: "поляк (римско-католического вероисповедания)",
          uk: "поляк (римо-католицького віросповідання)",
          en: "Polish (Roman Catholic)",
        }),
        archiveRef: "AGAD Zespół 301 / ЦГИАЛ ф. 618 оп. 2",
        relationNote: pick(locale, {
          ru: "Совпадение по отчеству «Яновна», фамилии и городу рождения бабушки",
          uk: "Збіг за по батькові «Янівна», прізвищем і містом народження бабусі",
          en: "Matches grandmother's patronymic (Janovna), surname, and birthplace",
        }),
        linkedAncestorName: gmMatName,
        sourceName: "Szukaj w Archiwach / AGAD",
        sourceUrl: "https://www.szukajwarchiwach.gov.pl/",
        summary: pick(locale, {
          ru: "Упоминание в адресной книге г. Львова (1935) и оцифрованном индексе римско-католических метрик Львовской архиепархии. Возможный отец Марии Яновны Ковальской.",
          uk: "Згадка в адресній книзі м. Львова (1935) та оцифрованому індексі римо-католицьких метрик Львівської архідієцезії. Ймовірний батько Марії Янівни Ковальської.",
          en: "Listed in the 1935 Lwów city directory and digitized Roman Catholic parish index of Lwów Archdiocese. Likely father of Maria Janovna Kowalska.",
        }),
        citizenshipHint: pick(locale, {
          ru: "Прямое основание для Карты Поляка (бабушка/прадед польской национальности) или подтверждения гражданства II RP.",
          uk: "Пряма підстава для Карти Поляка (бабуся/прадід польської національності) або підтвердження громадянства II RP.",
          en: "Direct basis for Karta Polaka (Polish grandparent/great-grandparent) or Polish citizenship confirmation.",
        }),
      },
      {
        id: "demo-lead-2",
        country: "DE",
        matchStrength: "exact_lead",
        sourceClass: "A",
        title: pick(locale, {
          ru: "Шнайдер Карл Готлиб (Schneider Karl Gottlieb)",
          uk: "Шнайдер Карл Готліб (Schneider Karl Gottlieb)",
          en: "Karl Gottlieb Schneider",
        }),
        maskedTitle: "Ш****** Карл Г.",
        era: "1906–1941",
        location: pick(locale, {
          ru: "г. Энгельс (Покровск), АССР Немцев Поволжья",
          uk: "м. Енгельс (Покровськ), АРСР Німців Поволжя",
          en: "Engels (Pokrovsk), Volga German ASSR",
        }),
        nationality: pick(locale, {
          ru: "немец",
          uk: "німець",
          en: "German",
        }),
        archiveRef: "ГИАНП ф. 1831 / ИЦ УВД Саратовской обл.",
        relationNote: pick(locale, {
          ru: "Совпадение по отчеству «Карловна», фамилии и месту рождения (Энгельс)",
          uk: "Збіг за по батькові «Карлівна», прізвищем і місцем народження (Енгельс)",
          en: "Matches paternal grandmother's patronymic (Karlovna), surname, and Engels birthplace",
        }),
        linkedAncestorName: gmPatName,
        sourceName: "OpenList (Жертвы репрессий)",
        sourceUrl: "https://ru.openlist.wiki/",
        summary: pick(locale, {
          ru: "Запись о выселении по национальному признаку в сентябре 1941 г. по Указу Президиума ВС СССР от 28.08.1941 вместе с семьёй из г. Энгельс в Алтайский край. Реабилитирован в 1993 г.",
          uk: "Запис про виселення за національною ознакою у вересні 1941 р. за Указом від 28.08.1941 разом із родиною з м. Енгельс до Алтайського краю. Реабілітований у 1993 р.",
          en: "Record of ethnic deportation in September 1941 under the August 28, 1941 Decree together with family from Engels to Altai Krai. Rehabilitated in 1993.",
        }),
        citizenshipHint: pick(locale, {
          ru: "Ключевое доказательство для программы поздних переселенцев (Spätaussiedler, §4/§7 BVFG).",
          uk: "Ключовий доказ для програми пізніх переселенців (Spätaussiedler, §4/§7 BVFG).",
          en: "Key evidence for the German Late Resettlers program (Spätaussiedler, §4/§7 BVFG).",
        }),
      },
      {
        id: "demo-lead-3",
        country: "RO",
        matchStrength: "branch_lead",
        sourceClass: "A",
        title: pick(locale, {
          ru: "Мельник Степан Васильевич (Melnic Ștefan)",
          uk: "Мельник Степан Васильович (Melnic Ștefan)",
          en: "Stepan Vasilievich Melnik (Melnic Ștefan)",
        }),
        maskedTitle: "М****** Степан В.",
        era: "1902–1940",
        location: pick(locale, {
          ru: "Черновицкий уезд (Județul Cernăuți), Королевство Румыния",
          uk: "Чернівецький повіт (Județul Cernăuți), Королівство Румунія",
          en: "Cernăuți County (Județul Cernăuți), Kingdom of Romania",
        }),
        nationality: pick(locale, {
          ru: "подданный Королевства Румыния (Буковина)",
          uk: "підданий Королівства Румунія (Буковина)",
          en: "Citizen of the Kingdom of Romania (Bukovina)",
        }),
        archiveRef: "ДАЧО ф. 1245 оп. 1 / Monitorul Oficial 1931",
        relationNote: pick(locale, {
          ru: "Совпадение по отчеству «Степанович» и уезду Черновцы 1930 г.",
          uk: "Збіг за по батькові «Степанович» і повітом Чернівці 1930 р.",
          en: "Matches grandfather's patronymic (Stepanovich) and Cernăuți county in 1930",
        }),
        linkedAncestorName: gfMatName,
        sourceName: "ДАЧО / Буковинский индекс",
        sourceUrl: "https://cv.archives.gov.ua/",
        summary: pick(locale, {
          ru: "Фиксируется в реестре землевладельцев и приходских книгах Черновицкого уезда за 1928–1936 гг., когда Северная Буковина входила в состав Королевства Румыния.",
          uk: "Фіксується в реєстрі землевласників і парафіяльних книгах Чернівецького повіту за 1928–1936 рр., коли Північна Буковина входила до складу Королівства Румунія.",
          en: "Recorded in landholder rolls and parish registers of Cernăuți County (1928–1936) during Kingdom of Romania administration.",
        }),
        citizenshipHint: pick(locale, {
          ru: "Рождение предка на территории Великой Румынии до 1940 г. открывает репатриацию по ст. 11 Закона № 21/1991.",
          uk: "Народження предка на території Великої Румунії до 1940 р. відкриває репатріацію за ст. 11 Закону № 21/1991.",
          en: "Birth on pre-1940 Greater Romania territory qualifies for Article 11 repatriation under Law 21/1991.",
        }),
      },
      {
        id: "demo-lead-4",
        country: "PL",
        matchStrength: "branch_lead",
        sourceClass: "A",
        title: pick(locale, {
          ru: "Ковальский Франц Иосифович (Kowalski Franciszek)",
          uk: "Ковальський Франц Йосипович (Kowalski Franciszek)",
          en: "Franciszek Kowalski",
        }),
        maskedTitle: "К****** Франц И.",
        era: "1915–1917",
        location: pick(locale, {
          ru: "Галиция, уезд Перемышль / Львов",
          uk: "Галичина, повіт Перемишль / Львів",
          en: "Galicia, Przemyśl / Lwów district",
        }),
        archiveRef: "GWAR РГВИА Картотека потерь № 184210",
        relationNote: pick(locale, {
          ru: "Фамильная ветка Ковальских в Восточной Галиции",
          uk: "Родинна гілка Ковальських у Східній Галичині",
          en: "Kowalski family branch in Eastern Galicia",
        }),
        linkedAncestorName: gmMatName,
        sourceName: "GWAR 1914–1918",
        sourceUrl: "https://gwar.mil.ru/",
        summary: pick(locale, {
          ru: "Запись в картотеке Первой мировой войны с указанием происхождения из Галиции (Львовский округ).",
          uk: "Запис у картотеці Першої світової війни із зазначенням походження з Галичини (Львівський округ).",
          en: "WWI archive index entry noting origin from Eastern Galicia (Lwów district).",
        }),
      },
      {
        id: "demo-lead-5",
        country: "DE",
        matchStrength: "branch_lead",
        sourceClass: "B",
        title: pick(locale, {
          ru: "Шнайдер Готлиб (Schneider Gottlieb) — колония Катариненштадт / Покровск",
          uk: "Шнайдер Готліб (Schneider Gottlieb) — колонія Катаріненштадт / Покровськ",
          en: "Gottlieb Schneider — Katharinenstadt / Pokrovsk Colony",
        }),
        maskedTitle: "Ш****** Готлиб",
        era: "1897–1926",
        location: pick(locale, {
          ru: "Марксштадтский / Покровский кантон, Поволжье",
          uk: "Марксштадтський / Покровський кантон, Поволжя",
          en: "Marxstadt / Pokrovsk Canton, Volga Region",
        }),
        nationality: pick(locale, {
          ru: "немец (лютеранский приход)",
          uk: "німець (лютеранська парафія)",
          en: "German (Lutheran parish)",
        }),
        archiveRef: "CompGen GEDBAS / Wolgadeutsche Index",
        relationNote: pick(locale, {
          ru: "Поволжская колонистская ветка Шнайдер (вероятный прадед)",
          uk: "Поволзька колоністська гілка Шнайдер (ймовірний прадід)",
          en: "Volga German Schneider colonist branch (likely great-grandfather)",
        }),
        linkedAncestorName: gmPatName,
        sourceName: "CompGen / GEDBAS",
        sourceUrl: "https://meta.genealogy.net/",
        summary: pick(locale, {
          ru: "Упоминание семьи Шнайдер в сводном индексе лютеранских приходов Поволжья и переписи колонистов 1897–1920 гг.",
          uk: "Згадка родини Шнайдер у зведеному індексі лютеранських парафій Поволжя та переписі колоністів 1897–1920 рр.",
          en: "Schneider household listed in the consolidated Volga German Lutheran parish index and 1897–1920 colonist lists.",
        }),
      },
      {
        id: "demo-lead-6",
        country: "PL",
        matchStrength: "archive_record",
        sourceClass: "B",
        title: pick(locale, {
          ru: "Ковальская Зофия (Kowalska Zofia, урожд. Новак)",
          uk: "Ковальська Зофія (Kowalska Zofia, уродж. Новак)",
          en: "Zofia Kowalska (née Nowak)",
        }),
        maskedTitle: "К****** Зофия",
        era: "1929–1939",
        location: pick(locale, {
          ru: "Львов, ул. Лычаковская, II Речь Посполитая",
          uk: "Львів, вул. Личаківська, II Річ Посполита",
          en: "Lviv, Łyczakowska St., Second Polish Republic",
        }),
        archiveRef: "Księga Adresowa Lwowa 1935",
        relationNote: pick(locale, {
          ru: "Совпадение по фамилии и приходу во Львове 1930-х гг.",
          uk: "Збіг за прізвищем і парафією у Львові 1930-х рр.",
          en: "Matches surname and parish district in 1930s Lwów",
        }),
        linkedAncestorName: gmMatName,
        sourceName: "Geneteka / Polona Index",
        sourceUrl: "https://geneteka.genealodzy.pl/",
        summary: pick(locale, {
          ru: "Указана в оцифрованном указателе браков и крещений Львовского воеводства межвоенного периода.",
          uk: "Вказана в оцифрованому покажчику шлюбів і хрещень Львівського воєводства міжвоєнного періоду.",
          en: "Recorded in the digitized interwar marriage and baptism index of Lwów Voivodeship.",
        }),
      },
      {
        id: "demo-lead-7",
        country: "RO",
        matchStrength: "archive_record",
        sourceClass: "A",
        title: pick(locale, {
          ru: "Мельник Василий Георгиевич (Melnic Vasile)",
          uk: "Мельник Василь Георгійович (Melnic Vasile)",
          en: "Vasile Melnic (Vasily Melnik)",
        }),
        maskedTitle: "М****** Василий Г.",
        era: "1914–1918",
        location: pick(locale, {
          ru: "Северная Буковина, округ Черновцы / Сучава",
          uk: "Північна Буковина, округ Чернівці / Сучава",
          en: "Northern Bukovina, Cernăuți / Suceava district",
        }),
        archiveRef: "GWAR Картотека военнопленных / Буковина",
        relationNote: pick(locale, {
          ru: "Буковинская ветка фамилии Мельник",
          uk: "Буковинська гілка прізвища Мельник",
          en: "Bukovina branch of the Melnik surname",
        }),
        linkedAncestorName: gfMatName,
        sourceName: "GWAR 1914–1918",
        sourceUrl: "https://gwar.mil.ru/",
        summary: pick(locale, {
          ru: "Архивная карточка времён Первой мировой войны с указанием уроженца Буковины.",
          uk: "Архівна картка часів Першої світової війни із зазначенням уродженця Буковини.",
          en: "WWI archival index card identifying a Bukovina native.",
        }),
      },
      {
        id: "demo-lead-8",
        country: "DE",
        matchStrength: "archive_record",
        sourceClass: "A",
        title: pick(locale, {
          ru: "Шнайдер Эмилия Ивановна (Schneider Emilie)",
          uk: "Шнайдер Емілія Іванівна (Schneider Emilie)",
          en: "Emilie Schneider",
        }),
        maskedTitle: "Ш****** Эмилия И.",
        era: "1908–1942",
        location: pick(locale, {
          ru: "Энгельсский район, Саратовская обл. (АССР НП)",
          uk: "Енгельський район, Саратовська обл. (АРСР НП)",
          en: "Engels District, Saratov Region (Volga German ASSR)",
        }),
        nationality: pick(locale, {
          ru: "немка",
          uk: "німкеня",
          en: "German",
        }),
        archiveRef: "OpenList / Книга памяти немцев-трудармейцев",
        relationNote: pick(locale, {
          ru: "Совпадение по фамилии и населённому пункту выселения (1941)",
          uk: "Збіг за прізвищем і населеним пунктом виселення (1941)",
          en: "Matches surname and 1941 deportation town (Engels)",
        }),
        linkedAncestorName: gmPatName,
        sourceName: "OpenList",
        sourceUrl: "https://ru.openlist.wiki/",
        summary: pick(locale, {
          ru: "Мобилизована в трудармию в 1942 г. после депортации из АССР Немцев Поволжья.",
          uk: "Мобілізована до трудармії у 1942 р. після депортації з АРСР Німців Поволжя.",
          en: "Conscripted into the labor army in 1942 following deportation from the Volga German ASSR.",
        }),
      },
      {
        id: "demo-lead-9",
        country: "PL",
        matchStrength: "archive_record",
        sourceClass: "C",
        title: pick(locale, {
          ru: "Ветка Kowalski (Lwów / Kraków, 1890–1945)",
          uk: "Гілка Kowalski (Lwów / Kraków, 1890–1945)",
          en: "Kowalski Family Tree (Lwów / Kraków, 1890–1945)",
        }),
        maskedTitle: "Kowalski (Lwów)",
        era: "1890–1945",
        location: pick(locale, {
          ru: "Львов → Краков (репатриация 1945 г.)",
          uk: "Львів → Краків (репатріація 1945 р.)",
          en: "Lwów → Kraków (1945 repatriation)",
        }),
        relationNote: pick(locale, {
          ru: "Генеалогическое пересечение по фамилии и региону",
          uk: "Генеалогічний перетин за прізвищем і регіоном",
          en: "Genealogical match by surname and region",
        }),
        linkedAncestorName: gmMatName,
        sourceName: "WikiTree",
        sourceUrl: "https://www.wikitree.com/",
        summary: pick(locale, {
          ru: "Опубликованная семейная ветка Ковальских, переселившихся из Львова в Польшу в 1945 году — возможные дальние родственники.",
          uk: "Опублікована родинна гілка Ковальських, які переселилися зі Львова до Польщі у 1945 році — можливі далекі родичі.",
          en: "Published Kowalski family branch resettled from Lwów to Poland in 1945 — potential distant relatives.",
        }),
      },
      {
        id: "demo-lead-10",
        country: "RO",
        matchStrength: "archive_record",
        sourceClass: "B",
        title: pick(locale, {
          ru: "Мельник Елена (Melnic Elena) — приход г. Черновцы",
          uk: "Мельник Олена (Melnic Elena) — парафія м. Чернівці",
          en: "Elena Melnic — Cernăuți Parish Registry",
        }),
        maskedTitle: "М****** Елена",
        era: "1924–1938",
        location: pick(locale, {
          ru: "Черновцы (Cernăuți), Буковина",
          uk: "Чернівці (Cernăuți), Буковина",
          en: "Chernivtsi (Cernăuți), Bukovina",
        }),
        archiveRef: "Arhivele Naționale — Фонд Буковины",
        relationNote: pick(locale, {
          ru: "Фамильное совпадение в межвоенных реестрах Черновцов",
          uk: "Прізвищевий збіг у міжвоєнних реєстрах Чернівців",
          en: "Surname match in interwar Cernăuți registries",
        }),
        linkedAncestorName: gfMatName,
        sourceName: "Arhivele Naționale (Индекс)",
        sourceUrl: "https://arhivelenationale.ro/",
        summary: pick(locale, {
          ru: "Запись в оцифрованном описи актов гражданского состояния Буковины 1920–1938 гг.",
          uk: "Запис в оцифрованому описі актів цивільного стану Буковини 1920–1938 рр.",
          en: "Entry in the digitized 1920–1938 Bukovina civil registry inventory.",
        }),
      },
    ],
    borderFindings: [
      {
        id: "demo-border-pl",
        country: "PL",
        ancestorName: gmMatName,
        birthPlace: lvivName,
        era: "1920–1939",
        borderName: pick(locale, {
          ru: "Вторая Речь Посполитая (Польша 1920–1939 гг.)",
          uk: "Друга Річ Посполита (Польща 1920–1939 рр.)",
          en: "Second Polish Republic (Poland, 1920–1939)",
        }),
        legalNote: pick(locale, {
          ru: "В 1932 году Львов входил в состав Польской Республики (Львовское воеводство). Рождение бабушки на этой территории и польская национальность в метрике дают право на Карту Поляка или подтверждение гражданства.",
          uk: "У 1932 році Львів входив до складу Польської Республіки (Львівське воєводство). Народження бабусі на цій території та польська національність у метриці дають право на Карту Поляка або підтвердження громадянства.",
          en: "In 1932 Lviv was part of the Second Polish Republic (Lwów Voivodeship). Birth here combined with Polish nationality or citizenship records qualifies for Karta Polaka or Polish citizenship confirmation.",
        }),
        isPrimaryCitizenshipBorder: true,
      },
      {
        id: "demo-border-ro",
        country: "RO",
        ancestorName: gfMatName,
        birthPlace: chernivtsiName,
        era: "1918–1940",
        borderName: pick(locale, {
          ru: "Королевство Румыния / Великая Румыния (1918–1940 гг.)",
          uk: "Королівство Румунія / Велика Румунія (1918–1940 рр.)",
          en: "Kingdom of Romania / Greater Romania (1918–1940)",
        }),
        legalNote: pick(locale, {
          ru: "В 1930 году Черновцы (Северная Буковина) были частью Королевства Румыния. Потомки до 3-го колена (дети, внуки, правнуки) вправе восстановить гражданство Румынии по ст. 11 Закона № 21/1991 независимо от этнической принадлежности.",
          uk: "У 1930 році Чернівці (Північна Буковина) були частиною Королівства Румунія. Нащадки до 3-го коліна мають право відновити громадянство Румунії за ст. 11 Закону № 21/1991 незалежно від етнічності.",
          en: "In 1930 Chernivtsi (Northern Bukovina) belonged to the Kingdom of Romania. Descendants up to the 3rd degree may restore Romanian citizenship under Article 11 of Law 21/1991 regardless of ethnicity.",
        }),
        isPrimaryCitizenshipBorder: true,
      },
      {
        id: "demo-border-de",
        country: "DE",
        ancestorName: gmPatName,
        birthPlace: engelsName,
        era: "1918–1941",
        borderName: pick(locale, {
          ru: "АССР Немцев Поволжья (1918–1941 гг.)",
          uk: "АРСР Німців Поволжя (1918–1941 рр.)",
          en: "Volga German ASSR (1918–1941)",
        }),
        legalNote: pick(locale, {
          ru: "Энгельс (Покровск) был столицей Республики немцев Поволжья до депортации в августе–сентябре 1941 г. При подтверждении немецкой национальности бабушки и сдаче языка B1 открывается программа поздних переселенцев (BVFG).",
          uk: "Енгельс (Покровськ) був столицею Республіки німців Поволжя до депортації в серпні–вересні 1941 р. За умови підтвердження німецької національності бабусі та складання іспиту B1 відкривається програма пізніх переселенців (BVFG).",
          en: "Engels (Pokrovsk) was the capital of the Volga German Republic prior to the 1941 deportation. Documented German nationality plus B1 German opens the Spätaussiedler (BVFG) citizenship pathway.",
        }),
        isPrimaryCitizenshipBorder: true,
      },
    ],
    geocodedPlaces: [
      {
        id: "demo-place-lviv",
        kind: "ancestor",
        label: gmMatName,
        place: lvivName,
        birthYear: "1932",
        lat: 49.8397,
        lon: 24.0297,
        country: "PL",
        matchedBorderIds: ["PL_1920_1939"],
        note: pick(locale, {
          ru: "Вторая Речь Посполитая (Львовское воеводство)",
          uk: "Друга Річ Посполита (Львівське воєводство)",
          en: "Second Polish Republic (Lwów Voivodeship)",
        }),
      },
      {
        id: "demo-place-chernivtsi",
        kind: "ancestor",
        label: gfMatName,
        place: chernivtsiName,
        birthYear: "1930",
        lat: 48.2921,
        lon: 25.9358,
        country: "RO",
        matchedBorderIds: ["RO_1918_1940"],
        note: pick(locale, {
          ru: "Королевство Румыния (Северная Буковина)",
          uk: "Королівство Румунія (Північна Буковина)",
          en: "Kingdom of Romania (Northern Bukovina)",
        }),
      },
      {
        id: "demo-place-engels",
        kind: "ancestor",
        label: gmPatName,
        place: engelsName,
        birthYear: "1934",
        lat: 51.4828,
        lon: 46.1128,
        country: "DE",
        matchedBorderIds: ["VOLGA_GERMAN_REGION"],
        note: pick(locale, {
          ru: "АССР Немцев Поволжья (до депортации 1941)",
          uk: "АРСР Німців Поволжя (до депортації 1941)",
          en: "Volga German ASSR (pre-1941 deportation)",
        }),
      },
      {
        id: "demo-place-przemysl",
        kind: "archive_lead",
        label: "Kowalski Franciszek (GWAR)",
        place: pick(locale, {
          ru: "Перемышль / Галиция",
          uk: "Перемишль / Галичина",
          en: "Przemyśl / Galicia",
        }),
        birthYear: "1915",
        lat: 49.7839,
        lon: 22.7678,
        country: "PL",
        matchedBorderIds: ["PL_1920_1939"],
        sourceName: "GWAR 1914–1918",
      },
      {
        id: "demo-place-marx",
        kind: "archive_lead",
        label: "Schneider Gottlieb (CompGen)",
        place: pick(locale, {
          ru: "Марксштадт (Катаринаштадт)",
          uk: "Марксштадт (Катаріненштадт)",
          en: "Marxstadt (Katharinenstadt)",
        }),
        birthYear: "1920",
        lat: 51.7111,
        lon: 46.7486,
        country: "DE",
        matchedBorderIds: ["VOLGA_GERMAN_REGION"],
        sourceName: "CompGen / GEDBAS",
      },
    ],
    townContexts: [
      {
        ancestorName: gmMatName,
        place: lvivName,
        birthYear: "1932",
        historicalRegion: pick(locale, {
          ru: "Львовское воеводство, II Речь Посполитая (1920–1939)",
          uk: "Львівське воєводство, II Річ Посполита (1920–1939)",
          en: "Lwów Voivodeship, Second Polish Republic (1920–1939)",
        }),
        summary: pick(locale, {
          ru: "Метрические книги римско-католических приходов Львова 1920–1939 гг. частично эвакуированы в Варшаву (AGAD, фонд 301) и частично хранятся в ЦГИАЛ во Львове. Оба фонда доступны по официальному запросу.",
          uk: "Метричні книги римо-католицьких парафій Львова 1920–1939 рр. частково евакуйовані до Варшави (AGAD, фонд 301) і частково зберігаються в ЦДІАЛ у Львові. Обидва фонди доступні за офіційним запитом.",
          en: "Interwar Roman Catholic parish books of Lwów (1920–1939) are split between AGAD Warsaw (Fonds 301) and TsDIAL in Lviv; both accept official archive requests.",
        }),
      },
      {
        ancestorName: gfMatName,
        place: chernivtsiName,
        birthYear: "1930",
        historicalRegion: pick(locale, {
          ru: "Жудец Чернэуць, Королевство Румыния (1918–1940)",
          uk: "Жудець Чернеуць, Королівство Румунія (1918–1940)",
          en: "Județul Cernăuți, Kingdom of Romania (1918–1940)",
        }),
        summary: pick(locale, {
          ru: "Акты гражданского состояния Северной Буковины за 1918–1940 гг. хорошо сохранились в Государственном архиве Черновицкой области (ДАЧО) и принимаются румынской комиссией ANC с апостилем.",
          uk: "Акти цивільного стану Північної Буковини за 1918–1940 рр. добре збереглися в Державному архіві Чернівецької області (ДАЧО) і приймаються румунською комісією ANC з апостилем.",
          en: "Civil status acts of Northern Bukovina (1918–1940) survived well in the Chernivtsi State Archive (DAChO) and are accepted by Romania's ANC with apostille.",
        }),
      },
      {
        ancestorName: gmPatName,
        place: engelsName,
        birthYear: "1934",
        historicalRegion: pick(locale, {
          ru: "АССР Немцев Поволжья (1918–1941)",
          uk: "АРСР Німців Поволжя (1918–1941)",
          en: "Volga German ASSR (1918–1941)",
        }),
        summary: pick(locale, {
          ru: "Основной массив списков немцев Поволжья хранится в Государственном историческом архиве немцев Поволжья (ГИАНП, г. Энгельс). Справки о реабилитации и выселении выдаются через ИЦ МВД по месту ссылки.",
          uk: "Основний масив списків німців Поволжя зберігається в ГІАНП (м. Енгельс). Довідки про реабілітацію та виселення видаються через архіви МВС за місцем заслання.",
          en: "Core Volga German records are preserved at GIANP in Engels, while 1941 deportation and rehabilitation certificates are issued by regional Ministry of Interior archives.",
        }),
      },
    ],
    surnameVariants: [
      {
        surname: pick(locale, { ru: "Ковальская", uk: "Ковальська", en: "Kowalska" }),
        cyrillic: "Ковальская",
        latinPrimary: "Kowalska",
        variants: ["Kowalska", "Kowalski", "Kovalskaya", "Kowalscy"],
        dmSoundex: "57845",
      },
      {
        surname: pick(locale, { ru: "Шнайдер", uk: "Шнайдер", en: "Schneider" }),
        cyrillic: "Шнайдер",
        latinPrimary: "Schneider",
        variants: ["Schneider", "Sznajder", "Shnaider", "Schnayder"],
        dmSoundex: "46390",
      },
      {
        surname: pick(locale, { ru: "Мельник", uk: "Мельник", en: "Melnik" }),
        cyrillic: "Мельник",
        latinPrimary: "Melnik",
        variants: ["Melnik", "Melnic", "Mielnik", "Melnyk"],
        dmSoundex: "68650",
      },
    ],
    surnameSignals: [
      {
        surname: pick(locale, { ru: "Ковальская", uk: "Ковальська", en: "Kowalska" }),
        origin: pick(locale, {
          ru: "Западнославянская (польская)",
          uk: "Західнослов'янська (польська)",
          en: "West Slavic (Polish)",
        }),
        countries: ["PL"],
        confidence: "high",
        reason: pick(locale, {
          ru: "Вторая по частоте польская фамилия; в сочетании с рождением во Львове (1932) и отчеством Яновна указывает на высокую вероятность польской метрики.",
          uk: "Друге за частотою польське прізвище; у поєднанні з народженням у Львові (1932) і по батькові Янівна вказує на високу ймовірність польської метрики.",
          en: "Second most common Polish surname; paired with Lviv (1932) and patronymic Janovna, strongly points to Polish parish records.",
        }),
      },
      {
        surname: pick(locale, { ru: "Шнайдер", uk: "Шнайдер", en: "Schneider" }),
        origin: pick(locale, {
          ru: "Немецкая (Поволжье / Пруссия)",
          uk: "Німецька (Поволжя / Пруссія)",
          en: "German (Volga / Prussia)",
        }),
        countries: ["DE"],
        confidence: "high",
        reason: pick(locale, {
          ru: "Классическая фамилия поволжских немцев; отчество Карловна и место рождения Энгельс (1934) подтверждают немецкое происхождение линии.",
          uk: "Класичне прізвище поволзьких німців; по батькові Карлівна і місце народження Енгельс (1934) підтверджують німецьке походження лінії.",
          en: "Classic Volga German surname; patronymic Karlovna and Engels (1934) birthplace strongly confirm German descent.",
        }),
      },
      {
        surname: pick(locale, { ru: "Мельник", uk: "Мельник", en: "Melnik" }),
        origin: pick(locale, {
          ru: "Буковинско-карпатский регион",
          uk: "Буковинсько-карпатський регіон",
          en: "Bukovina / Carpathian Region",
        }),
        countries: ["RO", "PL"],
        confidence: "medium",
        reason: pick(locale, {
          ru: "В румынских метриках Северной Буковины записывалась как Melnic / Melnyk; важна территориальная привязка к Черновцам 1930 года.",
          uk: "У румунських метриках Північної Буковини записувалася як Melnic / Melnyk; важлива територіальна прив'язка до Чернівців 1930 року.",
          en: "Transcribed as Melnic / Melnyk in Romanian Bukovina civil registries; territorial link to 1930 Cernăuți is decisive.",
        }),
      },
    ],
    freePathwayPreviews: [
      {
        id: "demo-pw-ro",
        country: "RO",
        programTitle: pick(locale, {
          ru: "Восстановление гражданства Румынии (паспорт ЕС)",
          uk: "Відновлення громадянства Румунії (паспорт ЄС)",
          en: "Romanian Citizenship Restoration (EU Passport)",
        }),
        legalBasis: "Art. 11, Legea cetățeniei române nr. 21/1991",
        confidence: "high",
        summary: pick(locale, {
          ru: "Дедушка родился в Черновцах в 1930 г., когда город входил в Королевство Румыния. Как внук вы проходите по прямой линии (2-е колено) без отказа от текущего гражданства.",
          uk: "Дідусь народився в Чернівцях у 1930 р., коли місто входило до Королівства Румунія. Як онук ви проходите по прямій лінії (2-ге коліно) без відмови від чинного громадянства.",
          en: "Your grandfather was born in Chernivtsi in 1930 under Kingdom of Romania sovereignty. As a 2nd-generation descendant, you qualify without renouncing current citizenship.",
        }),
        languageRequirement: pick(locale, {
          ru: "Румынский язык B1 (с 2025 г. по новым поправкам к Закону № 21/1991)",
          uk: "Румунська мова B1 (з 2025 р. за оновленим Законом № 21/1991)",
          en: "Romanian B1 certificate (required under 2025 amendments to Law 21/1991)",
        }),
        benefitsToday: pick(locale, {
          ru: [
            "Полный паспорт Евросоюза и Шенгена (безвиз 170+ стран)",
            "Право жить, работать и открывать бизнес в любой стране ЕС",
            "Передача гражданства несовершеннолетним детям",
          ],
          uk: [
            "Повноцінний паспорт Євросоюзу та Шенгену (безвіз 170+ країн)",
            "Право жити, працювати й відкривати бізнес у будь-якій країні ЄС",
            "Передача громадянства неповнолітнім дітям",
          ],
          en: [
            "Full European Union & Schengen passport (170+ visa-free destinations)",
            "Right to live, work, and study anywhere in the EU/EEA",
            "Eligible for simultaneous transmission to minor children",
          ],
        }),
        matchedReason: pick(locale, {
          ru: `Дедушка (${gfMatName}) — Черновцы, 1930`,
          uk: `Дідусь (${gfMatName}) — Чернівці, 1930`,
          en: `Grandfather (${gfMatName}) — Chernivtsi, 1930`,
        }),
      },
      {
        id: "demo-pw-pl",
        country: "PL",
        programTitle: pick(locale, {
          ru: "Карта Поляка → ПМЖ и гражданство Польши за 1 год",
          uk: "Карта Поляка → ПМП та громадянство Польщі за 1 рік",
          en: "Karta Polaka → Permanent Residency & Polish Citizenship in 1 Year",
        }),
        legalBasis: "Ustawa o Karcie Polaka (2007) + Art. 30 Ustawa o obywatelstwie polskim",
        confidence: "high",
        summary: pick(locale, {
          ru: "Бабушка Мария Ковальская (Львов, 1932) даёт прямое основание для Карты Поляка при наличии записи о польской национальности или гражданстве II Речи Посполитой.",
          uk: "Бабуся Марія Ковальська (Львів, 1932) дає пряму підставу для Карти Поляка за наявності запису про польську національність або громадянство II Речі Посполитої.",
          en: "Grandmother Maria Kowalska (Lviv, 1932) qualifies for Karta Polaka upon retrieving a record confirming Polish nationality or interwar Polish citizenship.",
        }),
        languageRequirement: pick(locale, {
          ru: "Разговорный польский (~A2–B1) на собеседовании с консулом",
          uk: "Розмовна польська (~A2–B1) на співбесіді з консулом",
          en: "Conversational Polish (~A2–B1) at the consular interview",
        }),
        benefitsToday: pick(locale, {
          ru: [
            "Бесплатная национальная виза и немедленный ПМЖ (Stały Pobyt)",
            "Подача на гражданство Польши (ЕС) уже через 1 год проживания",
            "Бесплатное высшее образование в государственных вузах Польши",
          ],
          uk: [
            "Безкоштовна національна віза та миттєвий ПМП (Stały Pobyt)",
            "Подача на громадянство Польщі (ЄС) уже через 1 рік проживання",
            "Безкоштовна вища освіта в державних вишах Польщі",
          ],
          en: [
            "Fee-waived national visa and immediate permanent residency (Stały Pobyt)",
            "Fast-track Polish EU citizenship after 1 year of residence",
            "Tuition-free public university education in Poland",
          ],
        }),
        matchedReason: pick(locale, {
          ru: `Бабушка (${gmMatName}) — Львов, 1932`,
          uk: `Бабуся (${gmMatName}) — Львів, 1932`,
          en: `Grandmother (${gmMatName}) — Lviv, 1932`,
        }),
      },
      {
        id: "demo-pw-de",
        country: "DE",
        programTitle: pick(locale, {
          ru: "Поздние переселенцы в Германию (Spätaussiedler)",
          uk: "Пізні переселенці до Німеччини (Spätaussiedler)",
          en: "German Late Resettlers Program (Spätaussiedler)",
        }),
        legalBasis: "§4 / §7 Bundesvertriebenengesetz (BVFG)",
        confidence: "medium",
        summary: pick(locale, {
          ru: "Бабушка Анна Карловна Шнайдер (Энгельс, 1934) относится к поколению поволжских немцев. Необходимо проверить дату вашего рождения (до 01.01.1993 для §4) и подтвердить графу «национальность».",
          uk: "Бабуся Ганна Карлівна Шнайдер (Енгельс, 1934) належить до покоління поволзьких німців. Потрібно перевірити вашу дату народження (до 01.01.1993 для §4) та підтвердити графу «національність».",
          en: "Grandmother Anna Karlovna Schneider (Engels, 1934) belongs to the Volga German generation. Eligibility depends on applicant birth date (pre-1993 for §4) and documented German ethnicity.",
        }),
        languageRequirement: pick(locale, {
          ru: "Сертификат Goethe-Zertifikat B1 (или тест Sprachtest для §4)",
          uk: "Сертифікат Goethe-Zertifikat B1 (або Sprachtest для §4)",
          en: "Goethe-Zertifikat B1 (or BVA Sprachtest for §4 applicants)",
        }),
        benefitsToday: pick(locale, {
          ru: [
            "Гражданство Германии сразу после переезда и регистрации во Фридланде",
            "Государственные интеграционные курсы и социальная поддержка на старте",
            "Возможность включить супруга(у) и детей в одно заявление",
          ],
          uk: [
            "Громадянство Німеччини одразу після переїзду та реєстрації у Фрідланді",
            "Державні інтеграційні курси та соціальна підтримка на старті",
            "Можливість включити чоловіка/дружину та дітей в одну заяву",
          ],
          en: [
            "German citizenship granted upon arrival and Friedland registration",
            "State-funded integration courses and initial relocation support",
            "Spouse and children can be included in the same BVA application",
          ],
        }),
        matchedReason: pick(locale, {
          ru: `Бабушка (${gmPatName}) — Энгельс, 1934`,
          uk: `Бабуся (${gmPatName}) — Енгельс, 1934`,
          en: `Grandmother (${gmPatName}) — Engels, 1934`,
        }),
      },
    ],
    archiveGuides: [
      {
        id: "demo-arch-pl",
        country: "PL",
        archiveName: pick(locale, {
          ru: "ЦГИАЛ (Львов) + AGAD (Варшава, фонд 301)",
          uk: "ЦДІАЛ (Львів) + AGAD (Варшава, фонд 301)",
          en: "TsDIAL (Lviv) + AGAD (Warsaw, Fonds 301)",
        }),
        location: pick(locale, {
          ru: "Львов, пл. Соборная, 3а / Варшава, ul. Długa 7",
          uk: "Львів, пл. Соборна, 3а / Варшава, ul. Długa 7",
          en: "Lviv, Soborna Sq. 3a / Warsaw, ul. Długa 7",
        }),
        recordsHeld: pick(locale, {
          ru: "Римско-католические метрические книги Львова (1920–1939), списки избирателей II Речи Посполитой",
          uk: "Римо-католицькі метричні книги Львова (1920–1939), списки виборців II Речі Посполитої",
          en: "Interwar Roman Catholic parish books of Lwów (1920–1939), Second Republic voter rolls",
        }),
        howToSearch: pick(locale, {
          ru: "Укажите точное имя, год рождения (1932), отчество отца (Ян) и попросите поиск по римско-католическим приходам г. Львова.",
          uk: "Вкажіть точне ім'я, рік народження (1932), ім'я батька (Ян) і попросіть пошук по римо-католицьких парафіях м. Львова.",
          en: "Include full name, 1932 birth year, father's name (Jan), and request a search across Lwów Roman Catholic parishes.",
        }),
        url: "https://agad.gov.pl/",
      },
      {
        id: "demo-arch-ro",
        country: "RO",
        archiveName: pick(locale, {
          ru: "Государственный архив Черновицкой области (ДАЧО)",
          uk: "Державний архів Чернівецької області (ДАЧО)",
          en: "State Archive of Chernivtsi Oblast (DAChO)",
        }),
        location: pick(locale, {
          ru: "г. Черновцы, ул. Шевченко, 2",
          uk: "м. Чернівці, вул. Шевченка, 2",
          en: "Chernivtsi, Shevchenka St. 2",
        }),
        recordsHeld: pick(locale, {
          ru: "Метрические книги и акты гражданского состояния Северной Буковины (1918–1940) на румынском языке",
          uk: "Метричні книги та акти цивільного стану Північної Буковини (1918–1940) румунською мовою",
          en: "Romanian-era civil status and parish books of Northern Bukovina (1918–1940)",
        }),
        howToSearch: pick(locale, {
          ru: "Подайте письменный или электронный запрос на архивную справку о рождении 1930 г. с последующим проставлением апостиля.",
          uk: "Подайте письмовий або електронний запит на архівну довідку про народження 1930 р. із подальшим апостилюванням.",
          en: "File a written or email request for a certified 1930 birth extract suitable for apostille legalization.",
        }),
        url: "https://cv.archives.gov.ua/",
      },
      {
        id: "demo-arch-de",
        country: "DE",
        archiveName: pick(locale, {
          ru: "ГИАНП (Государственный исторический архив немцев Поволжья)",
          uk: "ГІАНП (Державний історичний архів німців Поволжя)",
          en: "GIANP (State Historical Archive of the Volga Germans)",
        }),
        location: pick(locale, {
          ru: "г. Энгельс, пл. Ленина, 13",
          uk: "м. Енгельс, пл. Леніна, 13",
          en: "Engels, Lenina Sq. 13",
        }),
        recordsHeld: pick(locale, {
          ru: "Посемейные списки АССР НП, переписи 1920/1926 гг., церковные книги лютеранских приходов Поволжья",
          uk: "Посімейні списки АРСР НП, переписи 1920/1926 рр., церковні книги лютеранських парафій Поволжя",
          en: "Volga German ASSR family lists, 1920/1926 census sheets, and Lutheran parish registers",
        }),
        howToSearch: pick(locale, {
          ru: "Запросите генеалогическую выписку по семье Шнайдер (г. Энгельс, 1934) и параллельно подайте запрос в ИЦ МВД о справке о реабилитации 1941 г.",
          uk: "Запросіть генеалогічний витяг по родині Шнайдер (м. Енгельс, 1934) і паралельно подайте запит на довідку про реабілітацію 1941 р.",
          en: "Request a Schneider family extract (Engels, 1934) alongside a 1941 deportation/rehabilitation certificate from the regional МВД archive.",
        }),
        url: "https://engels.rusarchives.ru/",
      },
    ],
    deepLinks: [
      {
        id: "szukaj_w_archiwach",
        portal: "Szukaj w Archiwach (PL)",
        countryFocus: ["PL"],
        queryUsed: "Kowalski Lwów",
        url: "https://www.szukajwarchiwach.gov.pl/en/wyszukiwarka?q=Kowalski",
        description: {
          ru: "Государственные архивы Польши и оцифрованные метрики Восточной Галиции.",
          uk: "Державні архіви Польщі та оцифровані метрики Східної Галичини.",
          en: "Polish State Archives & digitized Eastern Galicia vital records.",
        },
      },
      {
        id: "compgen_meta",
        portal: "CompGen Meta-Suche (DE)",
        countryFocus: ["DE", "PL"],
        queryUsed: "Schneider",
        url: "https://meta.genealogy.net/search?lastname=Schneider",
        description: {
          ru: "Метапоиск по немецким базам GEDBAS, OFB и индексам поволжских колоний.",
          uk: "Метапошук по німецьких базах GEDBAS, OFB та індексах поволзьких колоній.",
          en: "Meta-search across German GEDBAS, OFB & Volga colonist indexes.",
        },
      },
    ],
  };

  const deepArchiveAddon: DeepArchiveAddon = {
    engineUsed: "Roots Radar Deep Archive (Demo Sample)",
    generatedAt: Date.parse("2026-03-15T10:00:00Z"),
    summary: pick(locale, {
      ru: "Глубокое архивное исследование сопоставило три ветки семьи с конкретными фондами ЦГИАЛ/AGAD (Львов), ДАЧО (Черновцы) и ГИАНП (Энгельс). Ниже — сохранность фондов по каждому городу, ключевые архивные зацепки и 2 готовых письма-запроса на польском и румынском языках, которые можно скопировать и отправить.",
      uk: "Глибоке архівне дослідження зіставило три гілки родини з конкретними фондами ЦДІАЛ/AGAD (Львів), ДАЧО (Чернівці) та ГІАНП (Енгельс). Нижче — збереженість фондів по кожному місту, ключові архівні зачіпки та 2 готові листи-запити польською й румунською мовами.",
      en: "Deep archival investigation mapped all three family branches to exact archival fonds in TsDIAL/AGAD (Lviv), DAChO (Chernivtsi), and GIANP (Engels). Below are town record survival assessments, actionable archive findings, and 2 ready-to-send inquiry letters in Polish and Romanian.",
    }),
    townHistories: [
      {
        ancestorName: gmMatName,
        town: lvivName,
        historicalNames: "Lwów (PL), Lemberg (DE), Львів (UA)",
        archiveInstitution: "AGAD Warszawa (Zespół 301) / ЦГИАЛ (Львов, ф. 618)",
        recordsStatus: pick(locale, {
          ru: "Высокая сохранность: дубликаты римско-католических книг Львова за 1920–1939 гг. частично оцифрованы в AGAD, оригиналы хранятся в ЦГИАЛ и ЗАГС Львова.",
          uk: "Висока збереженість: дублікати римо-католицьких книг Львова за 1920–1939 рр. частково оцифровані в AGAD, оригінали зберігаються в ЦДІАЛ та РАЦС Львова.",
          en: "High survival: Lwów Roman Catholic parish duplicates (1920–1939) are partially digitized at AGAD, with originals in TsDIAL and Lviv civil registry.",
        }),
        citationUrl: "https://agad.gov.pl/",
      },
      {
        ancestorName: gfMatName,
        town: chernivtsiName,
        historicalNames: "Cernăuți (RO), Czernowitz (DE), Чернівці (UA)",
        archiveInstitution: "ДАЧО (Черновцы, ф. 1245) / ANC Бухарест",
        recordsStatus: pick(locale, {
          ru: "Очень высокая сохранность: румынские актовые книги 1918–1940 гг. по г. Черновцы уцелели практически полностью и выдаются в виде заверенных архивных справок.",
          uk: "Дуже висока збереженість: румунські актові книги 1918–1940 рр. по м. Чернівці вціліли майже повністю і видаються у вигляді завірених архівних довідок.",
          en: "Very high survival: 1918–1940 Romanian civil books for Cernăuți survived nearly intact and certified extracts are routinely issued.",
        }),
        citationUrl: "https://cv.archives.gov.ua/",
      },
      {
        ancestorName: gmPatName,
        town: engelsName,
        historicalNames: "Pokrowsk / Kosakenstadt / Engels (АССР НП)",
        archiveInstitution: "ГИАНП (Энгельс) + ИЦ УВД (архив спецпоселений)",
        recordsStatus: pick(locale, {
          ru: "Хорошая сохранность: в ГИАНП сохранились посемейные списки и дела ЗАГС до 1941 г.; карточка спецпоселенца хранится в архиве МВД региона высылки.",
          uk: "Добра збереженість: у ГІАНП збереглися посімейні списки та справи РАЦС до 1941 р.; картка спецпоселенця зберігається в архіві МВС регіону висилки.",
          en: "Good survival: GIANP preserves pre-1941 family lists and civil books; special-settler deportation cards are held by regional Ministry of Interior archives.",
        }),
        citationUrl: "https://engels.rusarchives.ru/",
      },
    ],
    deepFindings: [
      {
        id: "demo-df-1",
        country: "RO",
        title: pick(locale, {
          ru: "Оптимальный «быстрый» трек — Румыния по дедушке (Черновцы, 1930)",
          uk: "Оптимальний «швидкий» трек — Румунія по дідусю (Чернівці, 1930)",
          en: "Fastest High-Confidence Track — Romania via Grandfather (Chernivtsi, 1930)",
        }),
        category: pick(locale, {
          ru: "Архивная стратегия",
          uk: "Архівна стратегія",
          en: "Archive Strategy",
        }),
        summary: pick(locale, {
          ru: "В отличие от польской и немецкой программ, румынская ст. 11 не требует доказательства этнической национальности — достаточно акта о рождении дедушки в 1930 г. на территории Королевства Румыния и непрерывной цепочки ЗАГС.",
          uk: "На відміну від польської та німецької програм, румунська ст. 11 не вимагає доведення етнічної національності — достатньо акта про народження дідуся у 1930 р. на території Королівства Румунія.",
          en: "Unlike Polish or German programs, Romania's Art. 11 requires no proof of ethnicity—only a certified 1930 birth extract from Kingdom of Romania territory plus unbroken civil-registry links.",
        }),
        actionItem: pick(locale, {
          ru: "Запросите в ДАЧО архивную справку о рождении Ивана Степановича Мельника (1930) и поставьте апостиль в Минюсте Украины.",
          uk: "Запросіть у ДАЧО архівну довідку про народження Івана Степановича Мельника (1930) і поставте апостиль у Мін'юсті України.",
          en: "Request Ivan Melnik's 1930 birth extract from DAChO and obtain a Hague Apostille.",
        }),
        sourceUrl: "https://cv.archives.gov.ua/",
      },
      {
        id: "demo-df-2",
        country: "PL",
        title: pick(locale, {
          ru: "Параллельная проверка польской метрики во Львове (1932)",
          uk: "Паралельна перевірка польської метрики у Львові (1932)",
          en: "Parallel Check of 1932 Lwów Parish Record (Poland)",
        }),
        category: pick(locale, {
          ru: "Метрические фонды",
          uk: "Метричні фонди",
          en: "Parish Registries",
        }),
        summary: pick(locale, {
          ru: "Если запись о рождении Марии Ковальской за 1932 г. ещё не передана в исторический архив (правило 100 лет), копию акта выдаёт городской отдел ЗАГС г. Львова или польский USC Warszawa-Śródmieście (для эвакуированных книг).",
          uk: "Якщо запис про народження Марії Ковальської за 1932 р. ще не передано до історичного архіву (правило 100 років), копію акта видає відділ РАЦС Львова або USC Warszawa-Śródmieście.",
          en: "Because 1932 is within the 100-year civil-registry window, certified extracts are issued either by the Lviv Civil Registry or USC Warszawa-Śródmieście for evacuated Lwów parish books.",
        }),
        actionItem: pick(locale, {
          ru: "Отправьте готовое письмо-запрос ниже в USC Warszawa-Śródmieście и параллельно проверьте советское свидетельство о рождении матери (графа «национальность матери»).",
          uk: "Надішліть готовий лист-запит нижче до USC Warszawa-Śródmieście і паралельно перевірте свідоцтво про народження матері (графа «національність матері»).",
          en: "Send the Polish letter template below to USC Warszawa-Śródmieście and check your mother's birth certificate for grandmother's recorded nationality.",
        }),
        sourceUrl: "https://www.szukajwarchiwach.gov.pl/",
      },
    ],
    personalizedLetters: [
      {
        id: "demo-letter-pl",
        country: "PL",
        targetAuthority: "Urząd Stanu Cywilnego m.st. Warszawy (Wydział Ksiąg Zabużańskich)",
        languageLabel: "Polski",
        title: pick(locale, {
          ru: "Запрос метрики о рождении Марии Ковальской (Львов, 1932)",
          uk: "Запит метрики про народження Марії Ковальської (Львів, 1932)",
          en: "Birth Record Request for Maria Kowalska (Lwów, 1932)",
        }),
        body: `Urząd Stanu Cywilnego m.st. Warszawy
Wydział Archiwum i Ksiąg Zabużańskich
ul. T. Chałubińskiego 8, 00-613 Warszawa, Polska

WNIOSEK O WYDANIE ODPISU ZUPEŁNEGO AKTU URODZENIA

Szanowni Państwo,

Zwracam się z uprzejmą prośbą o przeprowadzenie kwerendy oraz wydanie odpisu zupełnego aktu urodzenia mojej babci:
- Imię i nazwisko: Maria Kowalska (córka Jana Kowalskiego)
- Rok urodzenia: 1932
- Miejsce urodzenia: Lwów (województwo lwowskie, II RP)
- Wyznanie / parafia (przypuszczalnie): rzymskokatolicka, parafia św. Antoniego we Lwowie

Dokument jest niezbędny do celów udokumentowania polskiego pochodzenia (Karta Polaka / potwierdzenie obywatelstwa polskiego). W załączeniu przesyłam kopie dokumentów potwierdzających pokrewieństwo.

Z poważaniem,
[Ваше имя и контакты / Your Name & Contact Details]`,
      },
      {
        id: "demo-letter-ro",
        country: "RO",
        targetAuthority: "Державний архів Чернівецької області (ДАЧО) / Arhiva Cernăuți",
        languageLabel: "Українська / Română",
        title: pick(locale, {
          ru: "Запрос архивной справки о рождении Ивана Мельника (Черновцы, 1930)",
          uk: "Запит архівної довідки про народження Івана Мельника (Чернівці, 1930)",
          en: "Archive Extract Request for Ivan Melnik (Chernivtsi, 1930)",
        }),
        body: `Директору Державного архіву Чернівецької області (ДАЧО)
58000, м. Чернівці, вул. Шевченка, 2

ЗАЯВА ПРО НАДАННЯ АРХІВНОЇ ДОВІДКИ

Прошу провести пошук у фондах актів цивільного стану та метричних книгах Чернівецького повіту (Județul Cernăuți) за 1930 рік та видати завірену архівну довідку про народження мого дідуся:
- Прізвище, ім'я, по батькові: Мельник Іван Степанович (Melnic Ioan / Ivan, син Ștefan Melnic)
- Рік народження: 1930
- Місце народження: м. Чернівці (Північна Буковина, Королівство Румунія)

Довідка необхідна для підтвердження родинних зв'язків та оформлення документів із проставленням апостилю. Копії документів, що підтверджують родинний зв'язок, додаються.

З повагою,
[Ваше имя и контакты / Your Name & Contact Details]`,
      },
    ],
  };

  const fullDossierAddon: FullDossierAddon = {
    engineUsed: "Roots Radar Legal Dossier (Demo Sample)",
    generatedAt: Date.parse("2026-03-15T10:02:00Z"),
    legalVerdictSummary: pick(locale, {
      ru: "У этой семьи исключительно сильный профиль: сразу две высоковероятные программы гражданства ЕС (Румыния по ст. 11 и Польша через Карту Поляка) и третья резервная (Германия, Spätaussiedler). Рекомендуемая стратегия — начать со сбора цепочки ЗАГС и архивной справки из ДАЧО (Черновцы, 1930) на Румынию, параллельно запросив польскую метрику 1932 г. во Львове/Варшаве.",
      uk: "У цієї родини винятково сильний профіль: одразу дві високоймовірні програми громадянства ЄС (Румунія за ст. 11 та Польща через Карту Поляка) і третя резервна (Німеччина, Spätaussiedler). Рекомендована стратегія — почати зі збору ланцюжка РАЦС і довідки з ДАЧО (Чернівці, 1930) на Румунію, паралельно запросивши польську метрику 1932 р.",
      en: "This family has an exceptionally strong profile with two high-confidence EU citizenship tracks (Romania Art. 11 and Poland Karta Polaka) plus a backup German BVFG track. Recommended strategy: prioritize DAChO Chernivtsi (1930) for Romania while requesting the 1932 Lwów record for Poland in parallel.",
    }),
    pathwayAudits: [
      {
        country: "RO",
        programName: pick(locale, {
          ru: "Репатриация в Румынию (ст. 11 Закона № 21/1991)",
          uk: "Репатріація до Румунії (ст. 11 Закону № 21/1991)",
          en: "Romanian Repatriation (Art. 11, Law 21/1991)",
        }),
        legalBasis: "Legea cetățeniei române nr. 21/1991, Art. 11",
        estimatedChance: "high",
        languageRequirement: pick(locale, {
          ru: "Сертификат B1 по румынскому языку (обязателен по поправкам 2025 г.)",
          uk: "Сертифікат B1 з румунської мови (обов'язковий за поправками 2025 р.)",
          en: "Romanian B1 certificate (mandatory under 2025 law updates)",
        }),
        estimatedTimeline: pick(locale, {
          ru: "24–36 месяцев от подачи досье в ANC до присяги",
          uk: "24–36 місяців від подачі досьє в ANC до присяги",
          en: "24–36 months from ANC filing to citizenship oath",
        }),
        keyBlockers: pick(locale, {
          ru: [
            "Необходимость сдать экзамен B1 по румынскому языку в аккредитованном центре.",
            "Все акты ЗАГС должны иметь единое написание ФИО и свежий апостиль.",
          ],
          uk: [
            "Необхідність скласти іспит B1 з румунської мови в акредитованому центрі.",
            "Усі акти РАЦС повинні мати узгоджене написання ПІБ та апостиль.",
          ],
          en: [
            "Requires passing an accredited Romanian B1 language exam.",
            "All civil-registry documents must have consistent spelling and apostilles.",
          ],
        }),
        requiredDocumentChain: pick(locale, {
          ru: [
            "Архивная справка о рождении дедушки (Иван Мельник, Черновцы, 1930) + апостиль",
            "Свидетельство о браке дедушки и бабушки (при смене фамилии)",
            "Свидетельство о рождении и браке матери (Елена Ковальская / Мельник)",
            "Ваше свидетельство о рождении, справка о несудимости и сертификат румынского B1",
          ],
          uk: [
            "Архівна довідка про народження дідуся (Іван Мельник, Чернівці, 1930) + апостиль",
            "Свідоцтво про шлюб дідуся та бабусі",
            "Свідоцтво про народження та шлюб матері (Олена Ковальська / Мельник)",
            "Ваше свідоцтво про народження, довідка про несудимість і сертифікат B1",
          ],
          en: [
            "Certified 1930 birth extract for grandfather (Ivan Melnik, Chernivtsi) + apostille",
            "Grandparents' marriage certificate (linking surnames)",
            "Mother's birth and marriage certificates",
            "Applicant's birth certificate, clean criminal record, and Romanian B1 certificate",
          ],
        }),
      },
      {
        country: "PL",
        programName: pick(locale, {
          ru: "Карта Поляка → Гражданство Польши (1 год проживания)",
          uk: "Карта Поляка → Громадянство Польщі (1 рік проживання)",
          en: "Karta Polaka → Polish Citizenship (1-Year Residence)",
        }),
        legalBasis: "Ustawa o Karcie Polaka (2007), Art. 2",
        estimatedChance: "high",
        languageRequirement: pick(locale, {
          ru: "Польский A2–B1 (устное собеседование с консулом + знание традиций)",
          uk: "Польська A2–B1 (усна співбесіда з консулом + знання традицій)",
          en: "Polish A2–B1 (oral consular interview + Polish heritage basics)",
        }),
        estimatedTimeline: pick(locale, {
          ru: "3–6 месяцев до Карты Поляка + 12 месяцев проживания в Польше до паспорта",
          uk: "3–6 місяців до Карти Поляка + 12 місяців проживання в Польщі до паспорта",
          en: "3–6 months for Karta Polaka + 12 months residence in Poland for passport",
        }),
        keyBlockers: pick(locale, {
          ru: [
            "В найденной метрике 1932 г. или советском свидетельстве матери должна прямо фигурировать польская национальность бабушки (одного факта рождения во Львове недостаточно для Карты Поляка).",
          ],
          uk: [
            "У знайденій метриці 1932 р. або радянському свідоцтві матері має бути прямо вказана польська національність бабусі.",
          ],
          en: [
            "The 1932 parish entry or mother's birth certificate must explicitly state Polish nationality (birth in Lwów alone is insufficient for Karta Polaka).",
          ],
        }),
        requiredDocumentChain: pick(locale, {
          ru: [
            "Выписка из римско-католической метрики 1932 г. (Львов / AGAD) или свидетельство о рождении матери с графой «полька»",
            "Свидетельство о браке матери (связь фамилий Ковальская → Соколова)",
            "Ваше свидетельство о рождении и загранпаспорт",
          ],
          uk: [
            "Витяг із римо-католицької метрики 1932 р. (Львів / AGAD) або свідоцтво про народження матері з графою «полька»",
            "Свідоцтво про шлюб матері (зв'язок прізвищ Ковальська → Соколова)",
            "Ваше свідоцтво про народження та закордонний паспорт",
          ],
          en: [
            "1932 Roman Catholic parish extract (Lviv / AGAD) or mother's birth certificate stating Polish nationality",
            "Mother's marriage certificate linking Kowalska → Sokolova",
            "Applicant's birth certificate and valid passport",
          ],
        }),
      },
      {
        country: "DE",
        programName: pick(locale, {
          ru: "Поздние переселенцы Германии (Spätaussiedler, §4 BVFG)",
          uk: "Пізні переселенці Німеччини (Spätaussiedler, §4 BVFG)",
          en: "German Late Resettlers (Spätaussiedler, §4 BVFG)",
        }),
        legalBasis: "§4, §6 Bundesvertriebenengesetz (BVFG)",
        estimatedChance: "medium",
        languageRequirement: pick(locale, {
          ru: "Goethe-Zertifikat B1 (все 4 модуля)",
          uk: "Goethe-Zertifikat B1 (усі 4 модулі)",
          en: "Goethe-Zertifikat B1 (all 4 modules)",
        }),
        estimatedTimeline: pick(locale, {
          ru: "18–30 месяцев рассмотрения заявления в BVA (Кёльн)",
          uk: "18–30 місяців розгляду заяви в BVA (Кельн)",
          en: "18–30 months BVA processing in Cologne",
        }),
        keyBlockers: pick(locale, {
          ru: [
            "Основной заявитель по §4 BVFG должен быть рождён до 1 января 1993 года.",
            "Требуется подтвердить отсутствие отказа от немецкой декларации в собственных документах.",
          ],
          uk: [
            "Основний заявник за §4 BVFG має бути народжений до 1 січня 1993 року.",
            "Потрібно підтвердити німецьку декларацію у власних документах або через іспит B1.",
          ],
          en: [
            "Principal §4 BVFG applicant must have been born before January 1, 1993.",
            "Requires clear proof of German ancestry from grandmother plus B1 declaration.",
          ],
        }),
        requiredDocumentChain: pick(locale, {
          ru: [
            "Справка о реабилитации/депортации семьи Шнайдер (1941, ИЦ МВД)",
            "Свидетельство о рождении отца с указанием национальности бабушки «немка»",
            "Сертификат Goethe-Zertifikat B1 и анкета Antrag S для BVA",
          ],
          uk: [
            "Довідка про реабілітацію/депортацію родини Шнайдер (1941)",
            "Свідоцтво про народження батька із зазначенням національності бабусі «німкеня»",
            "Сертифікат Goethe-Zertifikat B1 та анкета Antrag S для BVA",
          ],
          en: [
            "1941 deportation / rehabilitation certificate for the Schneider family",
            "Father's birth certificate listing grandmother's German nationality",
            "Goethe-Zertifikat B1 and BVA Antrag S application form",
          ],
        }),
      },
    ],
    roadmapSteps: [
      {
        phase: "1",
        timeframe: pick(locale, {
          ru: "Недели 1–2",
          uk: "Тижні 1–2",
          en: "Weeks 1–2",
        }),
        title: pick(locale, {
          ru: "Аудит домашних документов ЗАГС",
          uk: "Аудит домашніх документів РАЦС",
          en: "Audit Domestic Civil-Registry Chain",
        }),
        details: pick(locale, {
          ru: "Соберите оригиналы свидетельств о рождении и браке по линии «Вы → Мама → Дедушка/Бабушка». Проверьте графу «национальность» в советском свидетельстве матери (1962) — она может сразу закрыть польский или немецкий трек.",
          uk: "Зберіть оригінали свідоцтв про народження та шлюб по лінії «Ви → Мама → Дідусь/Бабуся». Перевірте графу «національність» у свідоцтві матері (1962).",
          en: "Collect birth and marriage certificates linking Applicant → Mother → Grandparents. Check the mother's 1962 Soviet birth certificate for recorded parents' nationality.",
        }),
        priority: "critical",
      },
      {
        phase: "2",
        timeframe: pick(locale, {
          ru: "Месяцы 1–3",
          uk: "Місяці 1–3",
          en: "Months 1–3",
        }),
        title: pick(locale, {
          ru: "Параллельные запросы в ДАЧО (Черновцы) и USC/ЦГИАЛ (Львов)",
          uk: "Паралельні запити до ДАЧО (Чернівці) та USC/ЦДІАЛ (Львів)",
          en: "Parallel Archive Requests to DAChO (Chernivtsi) & USC/TsDIAL (Lviv)",
        }),
        details: pick(locale, {
          ru: "Используйте готовые письма из раздела выше. Средний срок ответа архивов — 30–60 рабочих дней.",
          uk: "Використайте готові листи з розділу вище. Середній строк відповіді архівів — 30–60 робочих днів.",
          en: "Use the pre-drafted Polish and Ukrainian/Romanian letters above. Typical turnaround is 30–60 business days.",
        }),
        priority: "critical",
      },
      {
        phase: "3",
        timeframe: pick(locale, {
          ru: "Месяцы 3–5",
          uk: "Місяці 3–5",
          en: "Months 3–5",
        }),
        title: pick(locale, {
          ru: "Апостилирование и присяжный перевод пакета",
          uk: "Апостилювання та присяжний переклад пакета",
          en: "Apostille Legalization & Sworn Translation",
        }),
        details: pick(locale, {
          ru: "Проставьте гаагский апостиль на все дубликаты ЗАГС и архивные справки, после чего выполните нотариальный/присяжный перевод на язык выбранной страны.",
          uk: "Проставте гаазький апостиль на всі дублікати РАЦС і архівні довідки, після чого зробіть присяжний переклад.",
          en: "Obtain Hague Apostilles on all reissued certificates and archive extracts, then order sworn translations.",
        }),
        priority: "recommended",
      },
      {
        phase: "4",
        timeframe: pick(locale, {
          ru: "Месяц 6+",
          uk: "Місяць 6+",
          en: "Month 6+",
        }),
        title: pick(locale, {
          ru: "Подача досье в ANC (Румыния) или консульство Польши",
          uk: "Подача досьє в ANC (Румунія) або консульство Польщі",
          en: "File Dossier with ANC (Romania) or Polish Consulate",
        }),
        details: pick(locale, {
          ru: "Запишитесь на подачу в консульство по месту проживания или напрямую в Бухарест / воеводское управление Польши.",
          uk: "Запишіться на подачу в консульство за місцем проживання або безпосередньо в Бухарест / воєводське управління Польщі.",
          en: "Book your submission appointment at your local consulate or directly in Bucharest / Polish Voivodeship office.",
        }),
        priority: "recommended",
      },
    ],
    expertWarnings: pick(locale, {
      ru: [
        "Не заказывайте услуги «ускорителей» без проверки исходных архивных справок: 90% отказов в ANC происходят из-за несовпадения букв в фамилиях или поддельных справок.",
        "По польской линии обязательно сохраните оригинальный конверт и штамп архива — консулы часто проверяют происхождение выписок из ЦГИАЛ/AGAD.",
      ],
      uk: [
        "Не замовляйте послуги посередників без перевірки вихідних архівних довідок: більшість відмов в ANC стаються через розбіжності в написанні прізвищ.",
        "По польській лінії обов'язково зберігайте оригінальний конверт і печатку архіву — консули перевіряють автентичність витягів.",
      ],
      en: [
        "Avoid third-party 'fast-track' brokers before verifying primary archive extracts: most ANC rejections stem from surname spelling mismatches or unverified records.",
        "For the Polish track, keep original archive envelopes and wet stamps—consuls routinely verify authenticity of TsDIAL/AGAD extracts.",
      ],
    }),
    citations: [
      {
        title: "Legea cetățeniei române nr. 21/1991 (ANC Official Portal)",
        url: "https://cetatenie.just.ro/",
      },
      {
        title: "Ustawa o Karcie Polaka — Gov.pl",
        url: "https://www.gov.pl/web/dyplomacja/karta-polaka",
      },
      {
        title: "Bundesverwaltungsamt (BVA) — Spätaussiedleraufnahmeverfahren",
        url: "https://www.bva.bund.de/DE/Services/Buerger/Migration-Integration/Spaetaussiedler/spaetaussiedler_node.html",
      },
      {
        title: "AGAD Warszawa — Zespół 301 (Księgi metrykalne zabużańskie)",
        url: "https://agad.gov.pl/",
      },
    ],
  };

  const completedDeepJob: DeepResearchJobState = {
    status: "completed",
    targetTier: "full_dossier",
    progress: 100,
    stageLabel: pick(locale, {
      ru: "Демо-досье готово",
      uk: "Демо-досьє готове",
      en: "Demo dossier ready",
    }),
  };

  const scanData: TreeScanApiResponse = {
    scanId: "",
    tier: "basic",
    unlocked: true,
    teaser: {
      intent: "citizenship",
      entryMode: "wizard",
      matchedCountries: ["PL", "RO", "DE"],
      totalLeads: fullReport.leads.length,
      totalSourcesChecked: 15,
      borderMatchesCount: fullReport.borderFindings.length,
      archiveGuidesCount: fullReport.archiveGuides.length,
      enteredPeopleCount: Object.keys(tree).length,
      generationsFilled: 3,
      surnamesAnalyzed: fullReport.surnameVariants?.map((s) => s.surname) ?? [],
      usedAiSynthesis: true,
      lockedLeads: fullReport.leads.slice(0, 5).map((l) => ({
        id: l.id,
        country: l.country,
        matchStrength: l.matchStrength,
        maskedTitle: l.maskedTitle,
        era: l.era,
        sourceName: l.sourceName,
      })),
      borderFindingsPreview: fullReport.borderFindings.map((b) => ({
        country: b.country,
        era: b.era,
        borderName: b.borderName,
        birthPlace: b.birthPlace,
      })),
    },
    fullReport,
  };

  return {
    tree,
    scanData,
    fullReport,
    deepArchiveAddon,
    fullDossierAddon,
    completedDeepJob,
  };
}
