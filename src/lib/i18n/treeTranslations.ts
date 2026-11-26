import type { Locale } from "@/lib/types";
import type { PersonRelation } from "@/lib/tree/treeTypes";

export interface TreeTranslations {
  header: {
    subtitle: string;
    badge: string;
    promisePill: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
  };
  relations: Record<PersonRelation, string>;
  fields: {
    firstName: string;
    firstNamePlaceholder: string;
    lastName: string;
    lastNamePlaceholder: string;
    middleName: string;
    middleNamePlaceholder: string;
  };
  tree: {
    addParents: string;
    removeParents: string;
    fillExample: string;
    clearTree: string;
    scrollHint: string;
    filledSummary: (peopleCount: number, generations: number) => string;
    hintSub: string;
    validationEmpty: string;
    searchButton: string;
    privacyNote: string;
  };
  search: {
    title: string;
    subtitle: string;
    checkingSurnames: string;
    steps: [string, string, string, string];
  };
  results: {
    foundBadge: string;
    foundTitle: string;
    foundSubtitle: (countriesList: string) => string;
    statRelatives: string;
    statRecords: string;
    statCountries: string;
    analyzedSummary: (peopleCount: number, generations: number) => string;
    lockedBadge: string;
    lockedTitle: string;
    lockedSubtitle: string;
    unlockCta: string;
    unlockedBannerTitle: string;
    unlockedBannerSub: string;
    linkedAncestorLabel: string;
    archiveSourceLabel: string;
    heritageHintLabel: string;
    editTreeBtn: string;
    newTreeBtn: string;
  };
  unlockModal: {
    badge: string;
    title: string;
    subtitle: string;
    includes: string[];
    payButton: string;
    processing: string;
    cancelButton: string;
    guarantee: string;
  };
  disclaimer: string;
}

export const TREE_TRANSLATIONS: Record<Locale, TreeTranslations> = {
  en: {
    header: {
      subtitle: "Family Roots Explorer",
      badge: "PROTOTYPE",
      promisePill: "Free Search • €5 to Unlock",
    },
    hero: {
      badge: "Simple Roots Tree • Up to 4 Generations",
      title: "Build your family roots and discover hidden relatives",
      subtitle:
        "Enter your name, click “Add Parents” to grow your roots as far back as you know, and let us check historical records across Europe.",
    },
    relations: {
      self: "You",
      mother: "Mother",
      father: "Father",
      maternal_gm: "Maternal Grandmother",
      maternal_gf: "Maternal Grandfather",
      paternal_gm: "Paternal Grandmother",
      paternal_gf: "Paternal Grandfather",
      great_gm: "Great-Grandmother",
      great_gf: "Great-Grandfather",
    },
    fields: {
      firstName: "First name",
      firstNamePlaceholder: "e.g. Alex",
      lastName: "Last name",
      lastNamePlaceholder: "e.g. Kowalski",
      middleName: "Middle name (optional)",
      middleNamePlaceholder: "Patronymic / middle",
    },
    tree: {
      addParents: "+ Add Parents",
      removeParents: "Remove parents",
      fillExample: "Fill Example Family",
      clearTree: "Clear",
      scrollHint: "Scroll sideways to view all branches",
      filledSummary: (peopleCount, generations) =>
        `${peopleCount} ${peopleCount === 1 ? "person" : "people"} entered • ${generations} ${generations === 1 ? "generation" : "generations"}`,
      hintSub: "Fill in as much as you know — partial names are fine.",
      validationEmpty:
        "Please enter at least one first or last name before searching.",
      searchButton: "Search My Roots (Free)",
      privacyNote: "No account required • Takes ~4 seconds",
    },
    search: {
      title: "Searching historical archives & family records...",
      subtitle:
        "Checking parish registries, interwar border records, and European family lines.",
      checkingSurnames: "Matching surnames:",
      steps: [
        "Analyzing family names and spelling variations...",
        "Scanning Polish, Baltic, and Central European registries...",
        "Cross-checking 1918–1945 civil and parish records...",
        "Matching potential relatives and heritage leads...",
      ],
    },
    results: {
      foundBadge: "INTERESTING MATCHES FOUND",
      foundTitle: "We found interesting information about your roots!",
      foundSubtitle: (countriesList) =>
        `Our search uncovered potential relatives and historical family records connected to ${countriesList}.`,
      statRelatives: "Potential Relatives",
      statRecords: "Archive Records",
      statCountries: "Countries Found",
      analyzedSummary: (peopleCount, generations) =>
        `Based on ${peopleCount} ${peopleCount === 1 ? "person" : "people"} across ${generations} ${generations === 1 ? "generation" : "generations"}`,
      lockedBadge: "DETAILS LOCKED",
      lockedTitle: "Unlock your found relatives & archive details for €5",
      lockedSubtitle:
        "See full relative names, cities, exact historical records, and how each branch connects to your family tree.",
      unlockCta: "Unlock Information — €5",
      unlockedBannerTitle: "Information Unlocked (Demo Mode — €0 charged)",
      unlockedBannerSub:
        "Here is your sample family discovery report based on the roots you entered.",
      linkedAncestorLabel: "Connected to your tree",
      archiveSourceLabel: "Archive record",
      heritageHintLabel: "Heritage & EU clue",
      editTreeBtn: "Edit My Roots Tree",
      newTreeBtn: "Start New Tree",
    },
    unlockModal: {
      badge: "ONE-TIME UNLOCK • €5",
      title: "Unlock Found Relatives & Archive Details",
      subtitle:
        "We found promising family connections in these countries. Unlock once to reveal every detail.",
      includes: [
        "Full names and cities of potential relatives found in archives",
        "Exact connection to the parents or grandparents in your tree",
        "Historical archive sources & approximate time periods",
        "Possible EU heritage / ancestry clues worth exploring",
      ],
      payButton: "Pay €5 & Unlock (Demo Mode)",
      processing: "Unlocking details...",
      cancelButton: "Keep Locked",
      guarantee:
        "Prototype Demo: clicking unlock reveals sample results immediately without real card billing.",
    },
    disclaimer:
      "Validation prototype with simulated archive discovery. No real payment is processed in demo mode.",
  },
  ru: {
    header: {
      subtitle: "Карта семейных корней",
      badge: "ПРОТОТИП",
      promisePill: "Бесплатный поиск • €5 за открытие",
    },
    hero: {
      badge: "Дерево корней • до 4 поколений",
      title: "Соберите дерево корней и узнайте, где жили ваши предки",
      subtitle:
        "Введите своё имя, нажмите «Добавить родителей» и заполните тех родных, кого помните — мы поищем возможные связи в архивах Европы.",
    },
    relations: {
      self: "Вы",
      mother: "Мама",
      father: "Папа",
      maternal_gm: "Бабушка (по маме)",
      maternal_gf: "Дедушка (по маме)",
      paternal_gm: "Бабушка (по папе)",
      paternal_gf: "Дедушка (по папе)",
      great_gm: "Прабабушка",
      great_gf: "Прадедушка",
    },
    fields: {
      firstName: "Имя",
      firstNamePlaceholder: "напр. Алексей",
      lastName: "Фамилия",
      lastNamePlaceholder: "напр. Ковальский",
      middleName: "Отчество (необязательно)",
      middleNamePlaceholder: "Отчество",
    },
    tree: {
      addParents: "+ Добавить родителей",
      removeParents: "Убрать родителей",
      fillExample: "Заполнить пример семьи",
      clearTree: "Очистить",
      scrollHint: "Прокрутите вбок, чтобы увидеть все ветки",
      filledSummary: (peopleCount, generations) =>
        `Заполнено: ${peopleCount} чел. • Поколений: ${generations}`,
      hintSub: "Заполните столько, сколько знаете — даже частичные данные подойдут.",
      validationEmpty:
        "Пожалуйста, введите хотя бы одно имя или фамилию, чтобы начать поиск.",
      searchButton: "Найти корни и родных (Бесплатно)",
      privacyNote: "Без регистрации • Займёт ~4 секунды",
    },
    search: {
      title: "Ищем упоминания в европейских архивах...",
      subtitle:
        "Проверяем метрические книги, архивы 1918–1945 гг. и пересечения фамильных веток.",
      checkingSurnames: "Проверяем фамилии:",
      steps: [
        "Обрабатываем имена и варианты написания фамилий...",
        "Сканируем архивы Польши, стран Балтии и Центральной Европы...",
        "Сверяем записи ЗАГС и приходских книг 1918–1945 гг...",
        "Сопоставляем найденных родственников с вашим деревом...",
      ],
    },
    results: {
      foundBadge: "НАЙДЕНЫ ИНТЕРЕСНЫЕ ДАННЫЕ",
      foundTitle: "Мы нашли интересную информацию о ваших корнях!",
      foundSubtitle: (countriesList) =>
        `Поиск выявил возможных родственников и архивные упоминания вашей семьи в следующих странах: ${countriesList}.`,
      statRelatives: "Возможных родных",
      statRecords: "Записей в архивах",
      statCountries: "Стран найдено",
      analyzedSummary: (peopleCount, generations) =>
        `Проверено по вашим данным: ${peopleCount} чел., поколений: ${generations}`,
      lockedBadge: "ДЕТАЛИ СКРЫТЫ",
      lockedTitle: "Откройте найденных родственников и детали за €5",
      lockedSubtitle:
        "Разовая разблокировка покажет имена, города, названия архивов и с кем из вашего дерева связана каждая ветка.",
      unlockCta: "Открыть информацию — €5",
      unlockedBannerTitle: "Информация открыта (Демо-режим — списано €0)",
      unlockedBannerSub:
        "Ниже показан пример отчёта по корням, сформированный на основе вашего дерева.",
      linkedAncestorLabel: "Связь с вашим деревом",
      archiveSourceLabel: "Источник архива",
      heritageHintLabel: "Зацепка по корням / ЕС",
      editTreeBtn: "Редактировать дерево",
      newTreeBtn: "Начать заново",
    },
    unlockModal: {
      badge: "РАЗОВОЕ ОТКРЫТИЕ • €5",
      title: "Открыть найденных родственников и детали",
      subtitle:
        "Мы нашли перспективные совпадения в этих странах. Откройте полный список один раз.",
      includes: [
        "Полные имена и города возможных родственников из архивных записей",
        "Точная привязка к родителям или бабушкам/дедушкам в вашем дереве",
        "Названия архивов и исторический период каждой находки",
        "Подсказки по возможному происхождению и программам репатриации",
      ],
      payButton: "Оплатить €5 и открыть (Демо)",
      processing: "Открываем данные...",
      cancelButton: "Оставить закрытым",
      guarantee:
        "Демо-режим прототипа: отчёт открывается сразу без привязки карты и реальной оплаты.",
    },
    disclaimer:
      "Прототип для проверки идеи с симуляцией архивного поиска. Реальные списания не производятся.",
  },
  uk: {
    header: {
      subtitle: "Мапа родинного коріння",
      badge: "ПРОТОТИП",
      promisePill: "Безкоштовний пошук • €5 за відкриття",
    },
    hero: {
      badge: "Дерево коріння • до 4 поколінь",
      title: "Зберіть дерево коріння та дізнайтеся, де жили ваші предки",
      subtitle:
        "Введіть своє ім'я, натисніть «Додати батьків» і заповніть тих рідних, кого знаєте — ми пошукаємо можливі зв'язки в архівах Європи.",
    },
    relations: {
      self: "Ви",
      mother: "Мама",
      father: "Тато",
      maternal_gm: "Бабуся (по мамі)",
      maternal_gf: "Дідусь (по мамі)",
      paternal_gm: "Бабуся (по татові)",
      paternal_gf: "Дідусь (по татові)",
      great_gm: "Прабабуся",
      great_gf: "Прадідусь",
    },
    fields: {
      firstName: "Ім'я",
      firstNamePlaceholder: "напр. Олексій",
      lastName: "Прізвище",
      lastNamePlaceholder: "напр. Ковальський",
      middleName: "По батькові (необов'язково)",
      middleNamePlaceholder: "По батькові",
    },
    tree: {
      addParents: "+ Додати батьків",
      removeParents: "Прибрати батьків",
      fillExample: "Заповнити приклад родини",
      clearTree: "Очистити",
      scrollHint: "Прокрутіть убік, щоб побачити всі гілки",
      filledSummary: (peopleCount, generations) =>
        `Заповнено: ${peopleCount} ос. • Поколінь: ${generations}`,
      hintSub: "Заповніть стільки, скільки знаєте — навіть часткові дані підійдуть.",
      validationEmpty:
        "Будь ласка, введіть хоча б одне ім'я або прізвище, щоб почати пошук.",
      searchButton: "Знайти коріння та рідних (Безкоштовно)",
      privacyNote: "Без реєстрації • Займе ~4 секунди",
    },
    search: {
      title: "Шукаємо згадки в європейських архівах...",
      subtitle:
        "Перевіряємо метричні книги, архіви 1918–1945 рр. та збіги прізвищ.",
      checkingSurnames: "Перевіряємо прізвища:",
      steps: [
        "Аналізуємо імена та варіанти написання прізвищ...",
        "Скануємо архіви Польщі, країн Балтії та Центральної Європи...",
        "Звіряємо записи РАЦС та парафіяльних книг 1918–1945 рр...",
        "Зіставляємо знайдених родичів із вашим деревом...",
      ],
    },
    results: {
      foundBadge: "ЗНАЙДЕНО ЦІКАВІ ДАНІ",
      foundTitle: "Ми знайшли цікаву інформацію про ваше коріння!",
      foundSubtitle: (countriesList) =>
        `Пошук виявив можливих родичів та архівні згадки вашої родини в таких країнах: ${countriesList}.`,
      statRelatives: "Можливих рідних",
      statRecords: "Записів в архівах",
      statCountries: "Країн знайдено",
      analyzedSummary: (peopleCount, generations) =>
        `Перевірено за вашими даними: ${peopleCount} ос., поколінь: ${generations}`,
      lockedBadge: "ДЕТАЛІ ПРИХОВАНО",
      lockedTitle: "Відкрийте знайдених родичів та деталі за €5",
      lockedSubtitle:
        "Разове розблокування покаже імена, міста, назви архівів і з ким із вашого дерева пов'язана кожна гілка.",
      unlockCta: "Відкрити інформацію — €5",
      unlockedBannerTitle: "Інформацію відкрито (Демо-режим — списано €0)",
      unlockedBannerSub:
        "Нижче наведено приклад звіту про коріння, сформований на основі вашого дерева.",
      linkedAncestorLabel: "Зв'язок із вашим деревом",
      archiveSourceLabel: "Джерело архіву",
      heritageHintLabel: "Зачіпка щодо коріння / ЄС",
      editTreeBtn: "Редагувати дерево",
      newTreeBtn: "Почати знову",
    },
    unlockModal: {
      badge: "РАЗОВЕ ВІДКРИТТЯ • €5",
      title: "Відкрити знайдених родичів та деталі",
      subtitle:
        "Ми знайшли перспективні збіги в цих країнах. Відкрийте повний список один раз.",
      includes: [
        "Повні імена та міста можливих родичів з архівних записів",
        "Точний зв'язок із батьками чи бабусями/дідусями у вашому дереві",
        "Назви архівів та історичний період кожної знахідки",
        "Підказки щодо можливого походження та програм громадянства",
      ],
      payButton: "Сплатити €5 і відкрити (Демо)",
      processing: "Відкриваємо дані...",
      cancelButton: "Залишити закритим",
      guarantee:
        "Демо-режим прототипу: звіт відкривається одразу без прив'язки картки та реальної оплати.",
    },
    disclaimer:
      "Прототип для перевірки ідеї із симуляцією архівного пошуку. Реальні списання не проводяться.",
  },
};
