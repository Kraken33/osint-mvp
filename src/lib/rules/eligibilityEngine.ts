import type {
  ArchiveLetterTemplate,
  ConfidenceLevel,
  CountryCode,
  EligibilityPathway,
  HistoricalBorderMatch,
  OpenListSummary,
  ScanInput,
  SurnameSignal,
  SurnameVariantGroup,
} from "@/lib/types";

interface EvaluationContext {
  input: ScanInput;
  borders: HistoricalBorderMatch[];
  surnameSignals: SurnameSignal[];
  openList: OpenListSummary;
  variantGroups: SurnameVariantGroup[];
}

function hasBorder(borders: HistoricalBorderMatch[], id: HistoricalBorderMatch["id"]): boolean {
  return borders.some((b) => b.id === id);
}

function hasSignalFor(signals: SurnameSignal[], country: CountryCode): boolean {
  return signals.some((s) => s.countries.includes(country));
}

function hasOpenListFor(openList: OpenListSummary, country: CountryCode): boolean {
  return openList.detectedCountries.includes(country);
}

export function evaluateEligibility(ctx: EvaluationContext): EligibilityPathway[] {
  const { input, borders, surnameSignals, openList } = ctx;
  const clues = input.clues ?? {};
  const pathways: EligibilityPathway[] = [];

  const deSignal = hasSignalFor(surnameSignals, "DE");
  const ilSignal = hasSignalFor(surnameSignals, "IL");
  const deOpenList = hasOpenListFor(openList, "DE");
  const ilOpenList = hasOpenListFor(openList, "IL");
  const volgaBorder = hasBorder(borders, "VOLGA_GERMAN_REGION");
  const deBorder = hasBorder(borders, "DE_1918_1945");
  const paleBorder = hasBorder(borders, "PALE_SETTLEMENT");

  // 1. GERMANY — Spätaussiedler (BVFG § 4 / § 27)
  if (clues.germanRoots || deSignal || deOpenList || volgaBorder) {
    let score = 55;
    if (clues.germanRoots) score += 20;
    if (deSignal) score += 15;
    if (deOpenList || volgaBorder) score += 10;
    const confidence: ConfidenceLevel = score >= 75 ? "high" : "medium";

    pathways.push({
      id: "de_spataussiedler",
      country: "DE",
      isPrimaryFocus: true,
      confidence,
      score: Math.min(score, 95),
      title: {
        en: "Germany — Ethnic German Repatriation (Spätaussiedler, BVFG § 4 / § 27)",
        ru: "Германия — Поздние переселенцы (Spätaussiedler, BVFG § 4 / § 27)",
        uk: "Німеччина — Пізні переселенці (Spätaussiedler, BVFG § 4 / § 27)",
      },
      legalBasis: "§ 4, § 15, § 27 BVFG",
      summary: {
        en: "Grants direct German citizenship upon arrival for descendants of ethnic Germans from former USSR states (including Volga Germans and wartime deportees).",
        ru: "Даёт прямое гражданство Германии сразу по прибытии потомкам этнических немцев из стран бывшего СССР (включая поволжских и депортированных немцев).",
        uk: "Надає пряме громадянство Німеччини одразу після прибуття нащадкам етнічних німців із країн колишнього СРСР.",
      },
      languageRequirement: {
        en: "B1 German certificate OR family-transmitted language test at consulate (BVA).",
        ru: "Сертификат немецкого B1 или языковой тест в консульстве/BVA.",
        uk: "Сертифікат німецької B1 або мовний тест у консульстві/BVA.",
      },
      blockers: {
        en: [
          "Applicant must be born before Jan 1, 1993 to file as main § 4 applicant (younger descendants apply under § 7 / § 27 via living parent/grandparent).",
          "Requires clear proof of continuous German ethnicity declaration in Soviet/post-Soviet records.",
        ],
        ru: [
          "Основной заявитель по § 4 должен быть рождён до 01.01.1993 (более молодые включаются через родителя/бабушку по § 7 / § 27).",
          "Нужно документальное подтверждение немецкой национальности в советских документах.",
        ],
        uk: [
          "Основний заявник за § 4 має бути народжений до 01.01.1993 (молодші включаються через батьків/бабусю за § 7 / § 27).",
          "Потрібне документальне підтвердження німецької національності в радянських документах.",
        ],
      },
      requiredDocuments: {
        en: [
          "Birth certificates showing German ethnicity ('немец/немка') in Soviet ZAGS records",
          "Rehabilitation / special settlement certificates (справка о реабилитации) if deported",
          "Soviet military ID or internal passport extracts",
        ],
        ru: [
          "Свидетельства о рождении с графой «национальность: немец/немка» (ЗАГС)",
          "Справка о реабилитации / трудпоселении (при депортации)",
          "Военный билет или выписки из домовых книг/паспортного стола",
        ],
        uk: [
          "Свідоцтва про народження з графою «національність: німець» (РАЦС)",
          "Довідка про реабілітацію / спецпоселення (у разі депортації)",
          "Військовий квиток або витяги з будинкових книг",
        ],
      },
      nextSteps: {
        en: [
          "Check OpenList & regional archives for 1941 deportation / rehabilitation files.",
          "Request duplicate ZAGS birth certificates with ethnicity lines.",
        ],
        ru: [
          "Проверьте OpenList и областные архивы на наличие дел о депортации 1941 г. и реабилитации.",
          "Запросите в ЗАГС архивные справки о рождении с указанием национальности родителей.",
        ],
        uk: [
          "Перевірте OpenList та обласні архіви щодо справ про депортацію 1941 р. й реабілітацію.",
          "Замовте в РАЦС архівні витяги про народження із зазначенням національності.",
        ],
      },
    });
  }

  // 2. GERMANY — Jüdische Zuwanderung (§ 23 Abs. 2 AufenthG)
  if (clues.jewishRoots || ilSignal || ilOpenList) {
    let score = 50;
    if (clues.jewishRoots) score += 20;
    if (ilSignal) score += 15;
    if (ilOpenList) score += 10;
    if (clues.alreadyIsraeliCitizen) score -= 25;

    const blockersEn = [
      "Excludes Baltic countries (Estonia, Latvia, Lithuania).",
      "Must prove Jewish heritage via documents issued before 1990 (or 1945 in special tracks).",
    ];
    const blockersRu = [
      "Не распространяется на граждан стран Балтии (Литва, Латвия, Эстония).",
      "Еврейское происхождение должно подтверждаться документами, выданными до 1990 г.",
    ];
    const blockersUk = [
      "Не поширюється на громадян країн Балтії.",
      "Єврейське походження має підтверджуватися документами, виданими до 1990 р.",
    ];

    if (clues.alreadyIsraeliCitizen) {
      blockersEn.unshift(
        "CRITICAL — Third-Country Rule: Having already immigrated to Israel under the Law of Return normally blocks German Jewish quota admission."
      );
      blockersRu.unshift(
        "ВАЖНО — Правило третьей страны: Если вы уже репатриировались в Израиль (гражданство/ПМЖ), Германия обычно отказывает по программе § 23 AufenthG."
      );
      blockersUk.unshift(
        "ВАЖЛИВО — Правило третьої країни: Наявність громадянства/ПМП Ізраїлю зазвичай блокує в'їзд за програмою § 23 AufenthG."
      );
    }

    pathways.push({
      id: "de_jewish_quota",
      country: "DE",
      isPrimaryFocus: true,
      confidence: clues.alreadyIsraeliCitizen ? "low" : score >= 70 ? "high" : "medium",
      score: Math.max(25, Math.min(score, 90)),
      title: {
        en: "Germany — Post-Soviet Jewish Immigration (§ 23 Abs. 2 AufenthG)",
        ru: "Германия — Еврейская иммиграция из стран бывшего СССР (§ 23 Abs. 2 AufenthG)",
        uk: "Німеччина — Єврейська імміграція з колишнього СРСР (§ 23 Abs. 2 AufenthG)",
      },
      legalBasis: "§ 23 Abs. 2 AufenthG (BAMF / ZWST)",
      summary: {
        en: "Grants immediate permanent residency (Niederlassungserlaubnis) in Germany to post-Soviet citizens with at least one Jewish parent/grandparent (subject to integration score).",
        ru: "Предоставляет бессрочный ВНЖ (ПМЖ / Niederlassungserlaubnis) в Германии выходцам из бывшего СССР с еврейскими корнями (минимум один родитель/бабушка-дедушка).",
        uk: "Надає безстроковий ПМП (Niederlassungserlaubnis) у Німеччині вихідцям із колишнього СРСР з єврейським корінням.",
      },
      languageRequirement: {
        en: "German A1 certificate (Goethe/ÖSD) + positive integration prognosis points.",
        ru: "Сертификат немецкого языка A1 + проходной балл интеграционного прогноза.",
        uk: "Сертифікат німецької мови A1 + прохідний бал інтеграційного прогнозу.",
      },
      blockers: { en: blockersEn, ru: blockersRu, uk: blockersUk },
      requiredDocuments: {
        en: [
          "Original pre-1990 Soviet birth certificate or passport showing Jewish nationality",
          "Jewish community (ZWST) integration assessment",
          "Proof of citizenship in a qualifying FSU state",
        ],
        ru: [
          "Оригиналы советских документов до 1990 г. (свидетельство о рождении, военный билет) с графой «еврей/еврейка»",
          "Рекомендация еврейской общины Германии (ZWST)",
          "Сертификат A1 и подтверждение гражданства страны СНГ/Украины",
        ],
        uk: [
          "Оригінали радянських документів до 1990 р. з графою «єврей/єврейка»",
          "Оцінка інтеграції єврейської громади Німеччини (ZWST)",
          "Сертифікат A1 та підтвердження громадянства",
        ],
      },
      nextSteps: {
        en: [
          "Search Pamyat Naroda, Yad Vashem & regional archives for pre-1990 ethnicity records.",
          "Check BAMF integration point calculator before applying via German mission.",
        ],
        ru: [
          "Найдите довоенные/советские документы с отметкой о национальности через «Память народа» и ЗАГС.",
          "Проверьте баллы интеграционного прогноза BAMF.",
        ],
        uk: [
          "Знайдіть радянські документи з відміткою про національність через «Пам'ять народу» та РАЦС.",
          "Перевірте бали інтеграційного прогнозу BAMF.",
        ],
      },
    });
  }

  // 3. GERMANY — Restitution (Art. 116(2) GG / § 15 StAG)
  if (deBorder || ((clues.sovietDeportationOrWwii || clues.jewishRoots) && deSignal)) {
    pathways.push({
      id: "de_restitution",
      country: "DE",
      isPrimaryFocus: true,
      confidence: deBorder ? "high" : "medium",
      score: deBorder ? 85 : 65,
      title: {
        en: "Germany — Nazi Persecution Restitution (Art. 116(2) GG / § 15 StAG)",
        ru: "Германия — Реституция гражданства жертвам преследований (Art. 116(2) GG / § 15 StAG)",
        uk: "Німеччина — Реституція громадянства жертвам переслідувань (Art. 116(2) GG / § 15 StAG)",
      },
      legalBasis: "Art. 116 Abs. 2 GG & § 15 StAG",
      summary: {
        en: "Fee-free direct EU passport with NO generational limit and NO language test if an ancestor lived in pre-1945 German territory and lost citizenship or fled Nazi persecution.",
        ru: "Бесплатное прямое гражданство Германии БЕЗ ограничения поколений и БЕЗ языкового экзамена, если предок проживал в границах Германии до 1945 г. и пострадал от нацистского режима.",
        uk: "Безкоштовне пряме громадянство Німеччини БЕЗ обмеження поколінь і БЕЗ мовного іспиту, якщо предок мешкав на німецьких землях до 1945 р. та постраждав від нацизму.",
      },
      languageRequirement: {
        en: "None required.",
        ru: "Языковой экзамен НЕ требуется.",
        uk: "Мовний іспит НЕ вимагається.",
      },
      blockers: {
        en: ["Must connect ancestor to pre-1945 German Reich residence/citizenship and persecution between 1933–1945."],
        ru: ["Необходимо подтвердить проживание/гражданство Германии до 1945 г. и факт преследования в 1933–1945 гг."],
        uk: ["Потрібно підтвердити проживання/громадянство Німеччини до 1945 р. та факт переслідувань у 1933–1945 рр."],
      },
      requiredDocuments: {
        en: [
          "Arolsen Archives / Bundesarchiv persecution or DP camp records",
          "German municipal registration (Melderegister) or birth record pre-1945",
          "Full birth/marriage lineage chain to applicant",
        ],
        ru: [
          "Записи из Arolsen Archives / Bundesarchiv о преследовании или лагерях перемещённых лиц",
          "Немецкие адресные книги / акты о рождении до 1945 г.",
          "Полная цепочка свидетельств о рождении и браке до заявителя",
        ],
        uk: [
          "Записи з Arolsen Archives / Bundesarchiv про переслідування",
          "Німецькі реєстри / акти про народження до 1945 р.",
          "Повний ланцюжок свідоцтв про народження та шлюб",
        ],
      },
      nextSteps: {
        en: [
          "Run the Arolsen Archives & CompGen 1890 links in your Hunt Pack below.",
        ],
        ru: [
          "Проверьте фамилию в Arolsen Archives и на карте CompGen 1890 в блоке OSINT-поиска ниже.",
        ],
        uk: [
          "Перевірте прізвище в Arolsen Archives та на карті CompGen 1890 у блоці OSINT-пошуку нижче.",
        ],
      },
    });
  }

  // 4. GERMANY — Descent & Gender Discrimination Fix (§ 4 / § 5 StAG)
  if (deBorder || (clues.germanRoots && deSignal)) {
    pathways.push({
      id: "de_descent_stag5",
      country: "DE",
      isPrimaryFocus: true,
      confidence: deBorder ? "medium" : "low",
      score: deBorder ? 70 : 52,
      title: {
        en: "Germany — Citizenship by Descent & Gender-Repair (§ 4 / § 5 StAG)",
        ru: "Германия — Гражданство по происхождению и § 5 StAG (до 2031 г.)",
        uk: "Німеччина — Громадянство за походженням і § 5 StAG (до 2031 р.)",
      },
      legalBasis: "§ 4 & § 5 StAG",
      summary: {
        en: "Covers children/grandchildren of German citizens—especially descendants of German mothers/grandmothers who could not pass citizenship before Jan 1, 1975.",
        ru: "Охватывает потомков граждан Германии, включая случаи, когда гражданство не передавалось по материнской линии до 01.01.1975.",
        uk: "Охоплює нащадків громадян Німеччини, зокрема випадки передачі громадянства за материнською лінією до 01.01.1975.",
      },
      deadline: {
        en: "HARD DEADLINE: August 19, 2031 for § 5 StAG declarations.",
        ru: "ЖЁСТКИЙ ДЕДЛАЙН: 19 августа 2031 года для заявлений по § 5 StAG.",
        uk: "ЖОРСТКИЙ ДЕДЛАЙН: 19 серпня 2031 року для заяв за § 5 StAG.",
      },
      languageRequirement: {
        en: "None required for § 5 StAG declaration.",
        ru: "Знание языка для § 5 StAG НЕ требуется.",
        uk: "Знання мови для § 5 StAG НЕ вимагається.",
      },
      blockers: {
        en: ["Chain breaks if the German ancestor voluntarily naturalized abroad before the next generation was born."],
        ru: ["Цепочка прерывается, если предок добровольно принял другое гражданство до рождения следующего поколения."],
        uk: ["Ланцюжок переривається, якщо предок добровільно набув інше громадянство до народження дитини."],
      },
      requiredDocuments: {
        en: ["German ancestor's passport / Staatsangehörigkeitsausweis / pre-1945 birth certificate"],
        ru: ["Немецкий паспорт предка, свидетельство о гражданстве или выписка из реестра до 1945 г."],
        uk: ["Німецький паспорт предка або витяг із реєстру до 1945 р."],
      },
      nextSteps: {
        en: ["Verify whether ancestor naturalized in USSR/abroad and check § 5 StAG eligibility before 2031."],
        ru: ["Уточните даты смены гражданства предка и проверьте право на подачу до августа 2031 г."],
        uk: ["Уточніть дати зміни громадянства предка та перевірте право на подання до серпня 2031 р."],
      },
    });
  }

  // 5. ISRAEL — Law of Return
  if (clues.jewishRoots || ilSignal || ilOpenList || (paleBorder && ilSignal)) {
    let score = 58;
    if (clues.jewishRoots) score += 22;
    if (ilSignal) score += 12;
    if (ilOpenList) score += 8;
    if (paleBorder) score += 5;

    pathways.push({
      id: "il_law_of_return",
      country: "IL",
      isPrimaryFocus: true,
      confidence: score >= 75 ? "high" : "medium",
      score: Math.min(score, 96),
      title: {
        en: "Israel — Law of Return (Aliyah up to 3rd Generation)",
        ru: "Израиль — Закон о возвращении (Алия до 3-го поколения)",
        uk: "Ізраїль — Закон про повернення (Алія до 3-го покоління)",
      },
      legalBasis: "Law of Return (1950, § 4A)",
      summary: {
        en: "Direct Israeli citizenship + Sal Klita integration package for anyone with at least one Jewish grandparent (and their spouse/minor children).",
        ru: "Прямое гражданство Израиля (Даркон/Лессе-Пассе) и корзина абсорбции для каждого, у кого есть хотя бы один еврейский дедушка или бабушка (и их супругов/детей).",
        uk: "Пряме громадянство Ізраїлю та пакет абсорбції для кожного, хто має щонайменше одного єврейського дідуся або бабусю.",
      },
      languageRequirement: {
        en: "No Hebrew required before receiving citizenship.",
        ru: "Знание иврита до получения гражданства НЕ требуется.",
        uk: "Знання івриту до отримання громадянства НЕ вимагається.",
      },
      blockers: {
        en: [
          "Applicant must not have voluntarily converted to another religion.",
          "Consulate (Nativ) requires original Soviet-era documents rather than newly re-issued duplicates alone.",
        ],
        ru: [
          "Заявитель не должен добровольно переходить в другую религию.",
          "Консульство (Натив) требует оригиналы советских документов, а не только свежие дубликаты.",
        ],
        uk: [
          "Заявник не повинен добровільно приймати іншу релігію.",
          "Консульство (Натів) вимагає оригінали радянських документів.",
        ],
      },
      requiredDocuments: {
        en: [
          "Original Soviet green birth certificate of parent/grandparent stating 'еврей/еврейка'",
          "WWII evacuation lists, Pamyat Naroda cards, or Yad Vashem testimonies",
          "Household books (домовая книга), factory personnel files (отдел кадров), or cemetery records",
        ],
        ru: [
          "Оригиналы советских свидетельств о рождении/браке с указанием национальности «еврей/еврейка»",
          "Списки эвакуации ВОВ, карточки «Память народа» или листы Яд Вашем",
          "Домовые книги, личные дела с работы (отдел кадров), фото могил предков",
        ],
        uk: [
          "Оригінали радянських свідоцтв про народження/шлюб із записом «єврей/єврейка»",
          "Списки евакуації ДСВ, картки «Пам'ять народу» або листи Яд Вашем",
          "Будинкові книги, особові справи з роботи, архіви кладовищ",
        ],
      },
      nextSteps: {
        en: [
          "Cross-check surname variants with Daitch-Mokotoff Soundex on Yad Vashem, JewishGen & Pamyat Naroda.",
        ],
        ru: [
          "Пробейте фамилию с кодом Daitch-Mokotoff через Яд Вашем, JewishGen и «Память народа» ниже.",
        ],
        uk: [
          "Перевірте прізвище за кодом Daitch-Mokotoff у Яд Вашем, JewishGen та «Пам'ять народу» нижче.",
        ],
      },
    });
  }

  // 6. EU BONUS RADAR — Romania (Article 11)
  if (hasBorder(borders, "RO_1918_1940") || hasSignalFor(surnameSignals, "RO") || hasOpenListFor(openList, "RO")) {
    pathways.push({
      id: "ro_article_11",
      country: "RO",
      isPrimaryFocus: false,
      confidence: hasBorder(borders, "RO_1918_1940") ? "high" : "medium",
      score: hasBorder(borders, "RO_1918_1940") ? 88 : 66,
      title: {
        en: "Romania (EU Bonus) — Citizenship Restoration (Article 11)",
        ru: "Румыния (Бонус ЕС) — Восстановление гражданства (Статья 11)",
        uk: "Румунія (Бонус ЄС) — Відновлення громадянства (Стаття 11)",
      },
      legalBasis: "Law No. 21/1991 Art. 11 (2025/2026 Amendments)",
      summary: {
        en: "Direct EU passport up to 3rd degree (great-grandchildren) for families from 1918–1940 Greater Romania (Moldova/Bessarabia, Chernivtsi, Southern Odesa/Budjak).",
        ru: "Прямой паспорт ЕС до 3-го колена (правнуки) для потомков жителей Бессарабии и Буковины (1918–1940 гг.: Молдова, Черновицкая обл., юг Одесской обл.).",
        uk: "Прямий паспорт ЄС до 3-го коліна (правнуки) для нащадків мешканців Бессарабії та Буковини (1918–1940 рр.: Молдова, Чернівецька обл., південь Одещини).",
      },
      deadline: {
        en: "2025–2026 Law Update: B1 Romanian certificate grace extensions run into March 2027.",
        ru: "Обновление 2025–2026: переходные сроки донесения сертификата B1 продлены до марта 2027 г.",
        uk: "Оновлення 2025–2026: перехідні строки подання сертифіката B1 подовжені до березня 2027 р.",
      },
      languageRequirement: {
        en: "MANDATORY B1 Romanian certificate (ILR / ICR) unless aged 65+ or minor dependent.",
        ru: "ОБЯЗАТЕЛЕН сертификат румынского B1 (ILR / ICR), кроме заявителей 65+ и несовершеннолетних.",
        uk: "ОБОВ'ЯЗКОВИЙ сертифікат румунської B1 (ILR / ICR), крім осіб 65+ і неповнолітніх.",
      },
      blockers: {
        en: ["Civil status documents must be freshly re-issued (< 2 years old), apostilled & translated."],
        ru: ["Свидетельства ЗАГС должны быть свежевыданными (не старше 2 лет) с апостилем."],
        uk: ["Свідоцтва РАЦС мають бути свіжовиданими (до 2 років) з апостилем."],
      },
      requiredDocuments: {
        en: [
          "1918–1940 ancestor birth/marriage extract from Bessarabia or Northern Bukovina archives",
          "Fresh (<2 yrs) apostilled birth & marriage chain to applicant",
          "B1 Romanian language certificate + clean criminal record",
        ],
        ru: [
          "Архивная выписка о рождении/браке предка в Бессарабии или Буковине (1918–1940)",
          "Свежие (<2 лет) апостилированные свидетельства ЗАГС по всей цепочке",
          "Сертификат румынского B1 + справка о несудимости",
        ],
        uk: [
          "Архівний витяг про народження/шлюб предка в Бессарабії або Буковині (1918–1940)",
          "Свіжі (<2 років) апостильовані свідоцтва РАЦС по всьому ланцюжку",
          "Сертифікат румунської B1 + довідка про несудимість",
        ],
      },
      nextSteps: {
        en: ["Request 1918–1940 parish/civil extract from Chernivtsi, Odesa, or Chișinău state archive."],
        ru: ["Запросите метрику 1918–1940 гг. в областном архиве Черновцов, Одессы или Кишинёва."],
        uk: ["Замовте метрику 1918–1940 рр. в обласному архіві Чернівців, Одеси або Кишинева."],
      },
    });
  }

  // 7. EU BONUS RADAR — Poland (Descent + Karta Polaka)
  if (
    hasBorder(borders, "PL_1920_1939") ||
    hasSignalFor(surnameSignals, "PL") ||
    hasOpenListFor(openList, "PL") ||
    clues.polishOrRomanianRoots
  ) {
    pathways.push({
      id: "pl_descent_karta",
      country: "PL",
      isPrimaryFocus: false,
      confidence: hasBorder(borders, "PL_1920_1939") ? "high" : "medium",
      score: hasBorder(borders, "PL_1920_1939") ? 84 : 62,
      title: {
        en: "Poland (EU Bonus) — Interwar Descent OR Karta Polaka",
        ru: "Польша (Бонус ЕС) — Гражданство 1920–1939 или Карта Поляка",
        uk: "Польща (Бонус ЄС) — Громадянство 1920–1939 або Карта Поляка",
      },
      legalBasis: "Polish Citizenship Act / Ustawa o Karcie Polaka",
      summary: {
        en: "Two routes: (1) Direct citizenship if ancestor was a Polish citizen after Jan 20, 1920 (incl. Lviv/Brest/Grodno/Vilnius); (2) Karta Polaka for ethnic Poles → EU citizenship after 1 year in Poland.",
        ru: "Два пути: (1) прямое гражданство через предка — гражданина Польши после 20.01.1920 (Львов, Брест, Гродно, Вильнюс); (2) Карта Поляка → ПМЖ и паспорт ЕС через 1 год жизни в Польше.",
        uk: "Два шляхи: (1) пряме громадянство через предка — громадянина Польщі після 20.01.1920 (Львів, Брест, Гродно); (2) Карта Поляка → паспорт ЄС за 1 рік у Польщі.",
      },
      languageRequirement: {
        en: "Direct descent: No language test. Karta Polaka: Conversational Polish (~B1) interview.",
        ru: "Прямое гражданство: без экзамена. Карта Поляка: собеседование на польском (~B1).",
        uk: "Пряме громадянство: без іспиту. Карта Поляка: співбесіда польською (~B1).",
      },
      blockers: {
        en: ["1944–1946 USSR-Poland population exchange treaties can complicate direct citizenship if ancestor opted for Soviet citizenship (Karta Polaka still remains open)."],
        ru: ["Договоры об обмене населением 1944–1946 гг. иногда прерывают прямое гражданство, но Карта Поляка остаётся доступной."],
        uk: ["Угоди про переселення 1944–1946 рр. іноді переривають пряме громадянство, проте Карта Поляка лишається доступною."],
      },
      requiredDocuments: {
        en: [
          "1920–1939 Polish voter lists, military draft, school or parish records",
          "Soviet documents listing Polish ethnicity ('поляк/полька') for Karta Polaka",
        ],
        ru: [
          "Польские списки избирателей, военные/школьные/костёльные записи 1920–1939 гг.",
          "Советские документы с отметкой «поляк/полька» (для Карты Поляка)",
        ],
        uk: [
          "Польські списки виборців, військові/шкільні/костельні записи 1920–1939 рр.",
          "Радянські документи з відміткою «поляк/полька» (для Карти Поляка)",
        ],
      },
      nextSteps: {
        en: ["Check interwar Central State Historical Archives in Lviv or Belarusian/Lithuanian archives."],
        ru: ["Запросите межвоенные фонды (ЦГИАЛ во Львове или архивы Бреста/Гродно)."],
        uk: ["Замовте міжвоєнні фонди у ЦДІАЛ (Львів) або відповідних обласних архівах."],
      },
    });
  }

  // 8. EU BONUS RADAR — Hungary
  if (hasBorder(borders, "HU_KINGDOM") || hasSignalFor(surnameSignals, "HU") || hasOpenListFor(openList, "HU")) {
    pathways.push({
      id: "hu_simplified",
      country: "HU",
      isPrimaryFocus: false,
      confidence: hasBorder(borders, "HU_KINGDOM") ? "high" : "medium",
      score: hasBorder(borders, "HU_KINGDOM") ? 86 : 64,
      title: {
        en: "Hungary (EU Bonus) — Simplified Naturalization",
        ru: "Венгрия (Бонус ЕС) — Упрощённая натурализация",
        uk: "Угорщина (Бонус ЄС) — Спрощена натуралізація",
      },
      legalBasis: "Hungarian Citizenship Act § 4(3)",
      summary: {
        en: "No residency required for descendants of ancestors from Hungary or historical Kingdom territories (including Transcarpathia / Zakarpattia).",
        ru: "Гражданство ЕС без проживания в стране для потомков жителей исторической Венгрии (включая Закарпатье).",
        uk: "Громадянство ЄС без проживання в країні для нащадків мешканців історичної Угорщини (зокрема Закарпаття).",
      },
      languageRequirement: {
        en: "Conversational Hungarian interview (no written test).",
        ru: "Разговорное собеседование на венгерском языке (без письменного экзамена).",
        uk: "Розмовна співбесіда угорською мовою (без письмового іспиту).",
      },
      blockers: { en: ["In-person Hungarian interview is strictly enforced."], ru: ["Собеседование на венгерском языке обязательно."], uk: ["Співбесіда угорською мовою є обов'язковою."] },
      requiredDocuments: {
        en: ["Birth/marriage chain back to ancestor born in Kingdom of Hungary / Transcarpathia"],
        ru: ["Цепочка ЗАГС до предка, рождённого в Венгрии / Закарпатье"],
        uk: ["Ланцюжок РАЦС до предка, народженого в Угорщині / Закарпатті"],
      },
      nextSteps: {
        en: ["Pull Zakarpattia State Archive (Berehove/Uzhhorod) pre-1920 or 1939–1944 records."],
        ru: ["Запросите записи в Государственном архиве Закарпатской области (Ужгород/Берегово)."],
        uk: ["Замовте записи в Державному архіві Закарпатської області (Ужгород/Берегове)."],
      },
    });
  }

  // 9. EU BONUS RADAR — Lithuania & Latvia
  if (hasBorder(borders, "LT_1918_1940") || hasSignalFor(surnameSignals, "LT") || hasOpenListFor(openList, "LT")) {
    pathways.push({
      id: "lt_restoration",
      country: "LT",
      isPrimaryFocus: false,
      confidence: hasBorder(borders, "LT_1918_1940") ? "high" : "medium",
      score: 78,
      title: {
        en: "Lithuania (EU Bonus) — 1918–1940 Citizenship Restoration",
        ru: "Литва (Бонус ЕС) — Восстановление гражданства (1918–1940)",
        uk: "Литва (Бонус ЄС) — Відновлення громадянства (1918–1940)",
      },
      legalBasis: "Law on Citizenship Art. 7 & Art. 9",
      summary: {
        en: "Allows dual EU citizenship up to 3rd degree if ancestor held Lithuanian citizenship (1918–1940) and fled or was deported before March 11, 1990.",
        ru: "Допускает двойное гражданство ЕС до 3-го колена, если предок был гражданином Литвы в 1918–1940 гг. и выехал/был депортирован до 11.03.1990.",
        uk: "Допускає подвійне громадянство ЄС до 3-го коліна, якщо предок був громадянином Литви у 1918–1940 рр.",
      },
      languageRequirement: { en: "None required.", ru: "Языковой экзамен не требуется.", uk: "Мовний іспит не вимагається." },
      blockers: { en: ["Strict proof of 1918–1940 Lithuanian citizenship + pre-1990 departure."], ru: ["Нужно подтвердить гражданство Литвы в 1918–1940 гг. и выезд/депортацию до 1990 г."], uk: ["Потрібно підтвердити громадянство Литви у 1918–1940 рр."] },
      requiredDocuments: { en: ["Lithuanian Central State Archive (LCVA) 1918–1940 passport card"], ru: ["Карточка паспорта Литвы из архива LCVA (1918–1940)"], uk: ["Картка паспорта Литви з архіву LCVA (1918–1940)"] },
      nextSteps: { en: ["Search Lithuanian Central State Archives (LCVA) for pre-1940 internal passports."], ru: ["Подайте запрос в Центральный государственный архив Литвы (LCVA)."], uk: ["Подайте запит до Центрального державного архіву Литви (LCVA)."] },
    });
  }

  if (hasBorder(borders, "LV_1918_1940") || hasSignalFor(surnameSignals, "LV") || hasOpenListFor(openList, "LV")) {
    pathways.push({
      id: "lv_restoration",
      country: "LV",
      isPrimaryFocus: false,
      confidence: hasBorder(borders, "LV_1918_1940") ? "high" : "medium",
      score: 76,
      title: {
        en: "Latvia (EU Bonus) — Exile / 1940 Citizenship Restoration",
        ru: "Латвия (Бонус ЕС) — Гражданство потомков граждан 1940 г.",
        uk: "Латвія (Бонус ЄС) — Громадянство нащадків громадян 1940 р.",
      },
      legalBasis: "Latvian Citizenship Law § 2 & § 9",
      summary: {
        en: "Descendants of Latvian citizens as of June 17, 1940 (including WWII/Soviet exiles) may restore Latvian EU citizenship.",
        ru: "Потомки граждан Латвии на 17.06.1940 г. могут восстановить гражданство ЕС.",
        uk: "Нащадки громадян Латвії станом на 17.06.1940 р. можуть відновити громадянство ЄС.",
      },
      languageRequirement: { en: "Exempt for exile-descendant track; required for standard repatriation.", ru: "Для линии изгнанников тест не нужен; для общей репатриации — базовый латышский.", uk: "Для лінії вигнанців тест не потрібен." },
      blockers: { en: ["Dual citizenship is restricted outside exile/EU-friendly exceptions."], ru: ["Двойное гражданство ограничено вне исключений для изгнанников 1940–1990 гг."], uk: ["Подвійне громадянство обмежене поза винятками для вигнанців."] },
      requiredDocuments: { en: ["Latvian State Historical Archives (LVVA) 1919–1940 house register / passport file"], ru: ["Выписка из Исторического архива Латвии (LVVA) за 1919–1940 гг."], uk: ["Витяг з Історичного архіву Латвії (LVVA) за 1919–1940 рр."] },
      nextSteps: { en: ["Request 1935 census / Riga house book record from LVVA."], ru: ["Запросите перепись 1935 г. или домовую книгу в архиве LVVA."], uk: ["Замовте перепис 1935 р. або будинкову книгу в архіві LVVA."] },
    });
  }

  // 10. EU BONUS RADAR — Bulgaria & Greece
  if (hasSignalFor(surnameSignals, "BG") || hasOpenListFor(openList, "BG")) {
    pathways.push({
      id: "bg_origin",
      country: "BG",
      isPrimaryFocus: false,
      confidence: "medium",
      score: 65,
      title: {
        en: "Bulgaria (EU Bonus) — Citizenship by Origin",
        ru: "Болгария (Бонус ЕС) — Гражданство по происхождению",
        uk: "Болгарія (Бонус ЄС) — Громадянство за походженням",
      },
      legalBasis: "Bulgarian Citizenship Act Art. 15",
      summary: {
        en: "Available up to 3rd degree (great-grandchild) for ethnic Bulgarians from Odesa/Bessarabia, Zaporizhzhia, or Moldova.",
        ru: "Доступно до 3-го колена для этнических болгар из Одесской/Запорожской областей и Молдовы.",
        uk: "Доступно до 3-го коліна для етнічних болгар із Одещини, Запоріжжя та Молдови.",
      },
      languageRequirement: { en: "Interview conducted in Bulgarian (interpreter permitted in some cases).", ru: "Собеседование (в ряде случаев допускается переводчик).", uk: "Співбесіда (у низці випадків допускається перекладач)." },
      blockers: { en: ["Requires clear ethnicity mention ('болгарин/болгарка') in ancestor civil documents."], ru: ["Нужна отметка о национальности «болгарин» в документах ЗАГС."], uk: ["Потрібна відмітка про національність «болгарин» у документах РАЦС."] },
      requiredDocuments: { en: ["Birth/marriage chain showing Bulgarian nationality up to great-grandparent"], ru: ["Цепочка ЗАГС с указанием болгарской национальности"], uk: ["Ланцюжок РАЦС із зазначенням болгарської національності"] },
      nextSteps: { en: ["Verify ethnicity entries in regional ZAGS / Bolhrad-Izmail records."], ru: ["Проверьте записи ЗАГС по Бессарабии/Таврии."], uk: ["Перевірте записи РАЦС по Бессарабії/Таврії."] },
    });
  }

  if (hasSignalFor(surnameSignals, "GR") || hasOpenListFor(openList, "GR")) {
    pathways.push({
      id: "gr_pontic",
      country: "GR",
      isPrimaryFocus: false,
      confidence: "medium",
      score: 67,
      title: {
        en: "Greece (EU Bonus) — Pontic Greek Diaspora (Article 15)",
        ru: "Греция (Бонус ЕС) — Репатриация понтийских греков СССР (ст. 15)",
        uk: "Греція (Бонус ЄС) — Репатріація понтійських греків СРСР (ст. 15)",
      },
      legalBasis: "Greek Citizenship Code Art. 15 (Law 3284/2004)",
      summary: {
        en: "Special repatriation track for ethnic Greeks from the former USSR (Mariupol/Azov, Crimea, Georgia, Caucasus, Kazakhstan).",
        ru: "Специальная программа гражданства Греции для понтийских греков из бывшего СССР (Приазовье, Крым, Грузия, Кавказ).",
        uk: "Спеціальна програма громадянства Греції для понтійських греків із колишнього СРСР (Приазов'я, Крим, Грузія).",
      },
      languageRequirement: { en: "Consular interview assessing Greek origin & cultural ties.", ru: "Консульская проверка этнической и культурной принадлежности.", uk: "Консульська перевірка етнічної та культурної приналежності." },
      blockers: { en: ["High evidentiary bar for Soviet civil records."], ru: ["Высокие требования к подтверждению греческой национальности в СССР."], uk: ["Високі вимоги до підтвердження грецької національності в СРСР."] },
      requiredDocuments: { en: ["Soviet birth certificates/passports stating Greek ethnicity ('грек/гречанка')"], ru: ["Советские документы с национальностью «грек/гречанка»"], uk: ["Радянські документи з національністю «грек/гречанка»"] },
      nextSteps: { en: ["Gather pre-1991 Soviet civil records and consult the Greek Consulate."], ru: ["Соберите советские актовые записи до 1991 г."], uk: ["Зберіть радянські актові записи до 1991 р."] },
    });
  }

  // Sort: Primary DE/IL first, then highest score
  return pathways.sort((a, b) => {
    if (a.isPrimaryFocus !== b.isPrimaryFocus) return a.isPrimaryFocus ? -1 : 1;
    return b.score - a.score;
  });
}

export function buildArchiveLetters(
  input: ScanInput,
  variantGroups: SurnameVariantGroup[]
): ArchiveLetterTemplate[] {
  const cyrName = variantGroups[0]?.cyrillic ?? input.surnames[0] ?? "[ФАМИЛИЯ]";
  const latName = variantGroups[0]?.latinPrimary ?? "[SURNAME]";
  const place = input.birthplace?.trim() || "[МЕСТО РОЖДЕНИЯ / BIRTHPLACE]";
  const year = input.birthYear ?? 1935;

  return [
    {
      id: "letter_ru_zags",
      targetAuthority: "ЗАГС / Областной государственный архив (ГАО / ДА)",
      languageLabel: "RU / Post-Soviet Archive Request",
      title: {
        en: "Post-Soviet ZAGS / Regional Archive Inquiry (with Ethnicity Line)",
        ru: "Запрос в ЗАГС / Областной архив о рождении и графе «национальность»",
        uk: "Запит до РАЦС / Обласного архіву про народження та графу «національність»",
      },
      body: `В Государственный архив / Отдел ЗАГС по месту рождения: ${place}
От: [Ваше ФИО], [Адрес, Email, Телефон]

ЗАЯВЛЕНИЕ О ВЫДАЧЕ АРХИВНОЙ СПРАВКИ (ПОДТВЕРЖДЕНИЕ РОДСТВА И НАЦИОНАЛЬНОСТИ)

Прошу провести поиск актовой записи о рождении / браке в отношении моего предка:
• Фамилия, имя, отчество: ${cyrName} [Имя Отчество]
• Предполагаемый год рождения: ок. ${year} г.
• Место рождения / проживания: ${place}

Прошу выдать полную архивную справку (выписку из актовой записи / копию похозяйственной книги) с обязательным указанием всех сведений из графы «Национальность» родителей и места их рождения/регистрации для установления семейной истории и оформления документов.

Прилагаю копии документов, подтверждающих прямую родственную связь: [список свидетельств о рождении/браке].`,
    },
    {
      id: "letter_de_archive",
      targetAuthority: "Standesamt / Bundesarchiv / Arolsen Archives",
      languageLabel: "DE / German Authority Request",
      title: {
        en: "German Standesamt / Bundesarchiv / Arolsen Inquiry",
        ru: "Запрос в немецкий архив (Standesamt / Bundesarchiv / Arolsen)",
        uk: "Запит до німецького архіву (Standesamt / Bundesarchiv / Arolsen)",
      },
      body: `An das Standesamt / Bundesarchiv / Arolsen Archives
Betreff: Recherche nach Personenstandsurkunden und Staatsangehörigkeitsnachweisen (${latName})

Sehr geehrte Damen und Herren,

im Rahmen der Klärung meiner Familiengeschichte sowie möglicher Ansprüche nach dem StAG / BVFG / Art. 116 GG bitte ich um Auskunft zu meinem Vorfahren:
• Nachname (inkl. Schreibvarianten): ${latName} (${variantGroups[0]?.variants.join(", ") ?? latName})
• Geburtsjahr (ca.): ${year}
• Herkunftsort: ${place}

Ich bitte höflich um Überprüfung vorhandener Geburts-, Heirats-, Melde- oder Verfolgungsregister sowie um Mitteilung der anfallenden Gebühren für beglaubigte Kopien. Nachweise der direkten Abstammung füge ich bei.

Mit freundlichen Grüßen
[Ihr Name]
[E-Mail / Telefon]`,
    },
  ];
}
