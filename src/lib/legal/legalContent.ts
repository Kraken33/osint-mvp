import { LEGAL_CONFIG } from "@/lib/legal/legalConfig";
import type { Locale } from "@/lib/types";

export type LegalDocKey = "terms" | "privacy" | "refund" | "impressum";

export interface LegalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

export interface LegalDocument {
  title: string;
  subtitle: string;
  updatedLabel: string;
  sections: LegalSection[];
}

export interface FooterLabels {
  pricing: string;
  terms: string;
  privacy: string;
  refund: string;
  impressum: string;
  contact: string;
  backHome: string;
  rights: string;
}

export const FOOTER_LABELS: Record<Locale, FooterLabels> = {
  en: {
    pricing: "Pricing",
    terms: "Terms of Service",
    privacy: "Privacy Policy",
    refund: "Refund Policy",
    impressum: "Legal Notice (Impressum)",
    contact: "Support",
    backHome: "Back to Roots Radar",
    rights: `© ${new Date().getFullYear()} ${LEGAL_CONFIG.brandName}. All rights reserved.`,
  },
  ru: {
    pricing: "Тарифы",
    terms: "Условия использования",
    privacy: "Политика конфиденциальности",
    refund: "Политика возвратов",
    impressum: "Реквизиты (Impressum)",
    contact: "Поддержка",
    backHome: "На главную Roots Radar",
    rights: `© ${new Date().getFullYear()} ${LEGAL_CONFIG.brandName}. Все права защищены.`,
  },
  uk: {
    pricing: "Тарифи",
    terms: "Умови використання",
    privacy: "Політика конфіденційності",
    refund: "Політика повернення",
    impressum: "Реквізити (Impressum)",
    contact: "Підтримка",
    backHome: "На головну Roots Radar",
    rights: `© ${new Date().getFullYear()} ${LEGAL_CONFIG.brandName}. Усі права захищено.`,
  },
};

export function getLegalDocument(
  key: LegalDocKey,
  locale: Locale
): LegalDocument {
  const {
    brandName,
    siteUrl,
    supportEmail,
    operatorName,
    operatorAddress,
    operatorCountry,
    vatOrTaxNote,
    effectiveDate,
  } = LEGAL_CONFIG;

  if (key === "terms") {
    if (locale === "ru") {
      return {
        title: "Условия использования (Публичная оферта)",
        subtitle: `Правила использования информационно-аналитического сервиса ${brandName}.`,
        updatedLabel: `Дата последнего обновления: ${effectiveDate}`,
        sections: [
          {
            heading: "1. О сервисе и характер информации",
            paragraphs: [
              `${brandName} (${siteUrl}) — это онлайн-сервис автоматизированного поиска по открытым историческим источникам (OSINT), историческим границам и архивным указателям с применением AI-анализа.`,
              `ВАЖНО: ${brandName} НЕ является юридической фирмой, миграционным агентством или государственным органом. Все отчёты, подборки ссылок, черновики архивных запросов и дорожные карты носят исключительно информационно-исследовательский характер, не являются юридической консультацией и НЕ гарантируют наличие записей в архивах или получение гражданства / ВНЖ какой-либо страны.`,
            ],
          },
          {
            heading: "2. Бесплатный отчёт и платные цифровые продукты",
            paragraphs: [
              "Базовый живой поиск по открытым базам и историческим границам предоставляется бесплатно (€0).",
              "Расширенные цифровые досье предоставляются по модели разовой оплаты без автопродления и скрытых подписок:",
            ],
            bullets: [
              "Deep Archive (€5, разово) — разблокировка всех найденных ссылок, точные архивные ориентиры, подготовленные запросы в архивы, шаблоны писем (DE/PL/RO/RU) и AI-разбор до 2 загруженных справок/фото документов.",
              "Full Citizenship Dossier (€15, разово; либо доплата +€10 при апгрейде с Deep Archive) — включает всё из Deep Archive плюс расширенный многоступенчатый поиск, аудит оснований по выбранным странам, чёткий пошаговый маршрут действий, печатную версию (PDF) и проверку до 5 загруженных документов.",
            ],
          },
          {
            heading: "3. Оплата, налоги и доставка цифрового контента",
            paragraphs: [
              "Оплата производится через авторизованных платёжных провайдеров (включая Merchant of Record, где применимо). Применимые налоги (включая VAT/НДС) рассчитываются и отображаются на этапе оформления оплаты.",
              "Доступ к цифровому отчёту и запуск автоматического глубокого исследования начинаются немедленно после подтверждения оплаты. Постоянная ссылка на отчёт доступна по адресу /report/[id].",
            ],
          },
          {
            heading: "4. Загружаемые пользователем документы и данные",
            paragraphs: [
              "Вы подтверждаете, что имеете законное право предоставлять введённые имена родственников и загружаемые сканы/фотографии исторических документов для автоматической обработки (OCR и сопоставление с архивами).",
              "Запрещено загружать материалы, нарушающие законодательство, права третьих лиц или содержащие вредоносный код, а также использовать автоматический скрапинг или попытки обхода ограничений доступа.",
            ],
          },
          {
            heading: "5. Ограничение ответственности",
            paragraphs: [
              "Сервис предоставляется по принципу «как есть» (AS IS). Мы проверяем кликабельные ссылки на открытые источники, однако не контролируем доступность сторонних архивных сайтов и не отвечаем за решения консульств, ведомств или государственных архивов.",
              "Окончательную проверку права на репатриацию, гражданство или ВНЖ необходимо проводить через официальные государственные архивы и/или лицензированного юриста соответствующей юрисдикции.",
            ],
          },
          {
            heading: "6. Контакты и применимое право",
            paragraphs: [
              `По всем вопросам, связанным с настоящими Условиями, обращайтесь в службу поддержки: ${supportEmail}.`,
              `Оператор сервиса: ${operatorName}, ${operatorAddress} (${operatorCountry}). Применимое право — законодательство Федеративной Республики Германия с учётом императивных норм защиты прав потребителей страны проживания пользователя.`,
            ],
          },
        ],
      };
    }

    if (locale === "uk") {
      return {
        title: "Умови використання (Публічна оферта)",
        subtitle: `Правила користування інформаційно-аналітичним сервісом ${brandName}.`,
        updatedLabel: `Останнє оновлення: ${effectiveDate}`,
        sections: [
          {
            heading: "1. Про сервіс та характер інформації",
            paragraphs: [
              `${brandName} (${siteUrl}) — це онлайн-сервіс автоматизованого пошуку за відкритими історичними джерелами (OSINT), історичними кордонами та архівними покажчиками з використанням AI-аналізу.`,
              `ВАЖЛИВО: ${brandName} НЕ є юридичною компанією, міграційним агентством чи державним органом. Усі звіти, посилання, шаблони запитів і дорожні карти мають виключно інформаційно-дослідницький характер, не є юридичною консультацією та НЕ гарантують наявність записів в архівах або отримання громадянства / посвідки на проживання.`,
            ],
          },
          {
            heading: "2. Безкоштовний звіт і платні цифрові продукти",
            paragraphs: [
              "Базовий живий пошук за відкритими базами та історичними кордонами надається безкоштовно (€0).",
              "Розширені цифрові досьє надаються за моделлю разової оплати без автоподовження і прихованих підписок:",
            ],
            bullets: [
              "Deep Archive (€5, разово) — відкриття всіх знайдених джерел, точні архівні орієнтири, підготовлені пошукові посилання, шаблони листів (DE/PL/RO/RU) та AI-аналіз до 2 завантажених довідок.",
              "Full Citizenship Dossier (€15, разово; або доплата +€10 з Deep Archive) — усе з Deep Archive плюс розширений багатоступеневий пошук, аудит підстав за країнами, чіткий покроковий маршрут дій, друкована PDF-версія та перевірка до 5 завантажених документів.",
            ],
          },
          {
            heading: "3. Оплата, податки та надання цифрового контенту",
            paragraphs: [
              "Оплата здійснюється через авторизованих платіжних провайдерів (включно з Merchant of Record, де застосовно). Податки (ПДВ/VAT) розраховуються на сторінці оплати.",
              "Надання цифрового звіту та автоматичне глибоке дослідження запускаються одразу після підтвердження платежу.",
            ],
          },
          {
            heading: "4. Відповідальність і контакти",
            paragraphs: [
              "Сервіс надається «як є» (AS IS). Для офіційного підтвердження спорідненості та права на громадянство завжди звертайтеся до державних архівів або ліцензованих юристів.",
              `Підтримка: ${supportEmail}. Оператор: ${operatorName}, ${operatorAddress} (${operatorCountry}).`,
            ],
          },
        ],
      };
    }

    return {
      title: "Terms of Service",
      subtitle: `Terms governing your use of the ${brandName} online archival research platform.`,
      updatedLabel: `Last updated: ${effectiveDate}`,
      sections: [
        {
          heading: "1. Nature of the Service & Non-Legal Disclaimer",
          paragraphs: [
            `${brandName} (${siteUrl}) provides automated open-source historical intelligence (OSINT), pre-1945 border matching, and AI-assisted archival research reports.`,
            `IMPORTANT: ${brandName} is NOT a law firm, immigration consultancy, or government agency. All reports, archive leads, inquiry letter templates, and eligibility roadmaps are provided strictly for informational and historical research purposes. They do NOT constitute legal advice and do NOT guarantee archival record availability, citizenship, or residence permit approval.`,
          ],
        },
        {
          heading: "2. Pricing & One-Time Digital Products",
          paragraphs: [
            "Our initial live archive scan and historical border preview are free (€0).",
            "Paid digital research dossiers are billed as one-time purchases with NO recurring subscriptions or automatic renewals:",
          ],
          bullets: [
            "Deep Archive (€5 one-time) — unlocks all verified archive leads, gated archive deep-links, town/metric-book archival investigation, ready-to-send archive inquiry letters (DE/PL/RO/RU), and AI OCR analysis for up to 2 uploaded certificates.",
            "Full Citizenship Dossier (€15 one-time, or +€10 upgrade from Deep Archive) — includes everything in Deep Archive plus expanded multi-stage cross-checked search, legal pathway audit, risk/blocker review, step-by-step action roadmap, printable PDF layout, and consular readiness review for up to 5 uploaded documents.",
          ],
        },
        {
          heading: "3. Payment Processing & Immediate Digital Delivery",
          paragraphs: [
            "Payments are processed securely by our authorized payment providers (including our Merchant of Record where applicable). Applicable VAT or sales taxes are calculated and displayed at checkout.",
            "Because Deep Archive and Full Citizenship Dossier reports are personalized digital products generated automatically upon payment, digital generation and delivery begin immediately after checkout confirmation.",
          ],
        },
        {
          heading: "4. User Inputs & Uploaded Documents",
          paragraphs: [
            "You represent that you have the right to submit the family names, historical notes, and optional document scans (JPG/PNG/WebP/PDF) you upload for automated analysis.",
            "You agree not to misuse the service, attempt to bypass payment or access controls, scrape the platform, or upload unlawful or malicious files.",
          ],
        },
        {
          heading: "5. Limitation of Liability",
          paragraphs: [
            `The service is provided "as is" and "as available." While we restrict citations to real indexed sources, we do not control third-party archive websites and cannot guarantee the completeness or accuracy of historical records.`,
            "Always verify kinship, record authenticity, and statutory eligibility directly with official state archives or a licensed immigration attorney.",
          ],
        },
        {
          heading: "6. Contact & Governing Law",
          paragraphs: [
            `Questions regarding these Terms may be sent to ${supportEmail}.`,
            `Operator: ${operatorName}, ${operatorAddress} (${operatorCountry}). These Terms are governed by the laws of the Federal Republic of Germany, without prejudice to mandatory consumer protection laws of your country of residence.`,
          ],
        },
      ],
    };
  }

  if (key === "privacy") {
    if (locale === "ru") {
      return {
        title: "Политика конфиденциальности (GDPR)",
        subtitle: `Как ${brandName} собирает, обрабатывает и защищает ваши данные.`,
        updatedLabel: `Дата последнего обновления: ${effectiveDate}`,
        sections: [
          {
            heading: "1. Оператор персональных данных (Controller)",
            paragraphs: [
              `Оператором данных в рамках Общего регламента ЕС по защите данных (GDPR) является: ${operatorName}, ${operatorAddress}, ${operatorCountry}.`,
              `Контакт по вопросам приватности и удаления данных: ${supportEmail}.`,
            ],
          },
          {
            heading: "2. Какие данные мы обрабатываем",
            paragraphs: [
              "Мы собираем только те данные, которые необходимы для проведения архивного поиска и предоставления вам отчёта:",
            ],
            bullets: [
              "Данные семейного дерева: имена/фамилии, годы и места рождения, которые вы добровольно вводите для поиска.",
              "Контактный email (опционально): для отправки постоянной ссылки на отчёт, чеков и поддержки.",
              "Загружаемые документы и заметки (опционально, для платных тарифов): изображения/PDF справок передаются на защищённую OCR-обработку и не публикуются в открытом доступе.",
              "Техническая и продуктовая аналитика: обезличенные события воронки и записи взаимодействия с интерфейсом (PostHog с обязательным маскированием всех полей ввода текста и персональных данных).",
            ],
          },
          {
            heading: "3. Правовые основания обработки (ст. 6 GDPR)",
            paragraphs: [
              "Обработка данных дерева, отчёта и загруженных справок осуществляется для исполнения договора с вами (ст. 6(1)(b) GDPR) и на основании вашего явного согласия (ст. 6(1)(a) GDPR). Техническая аналитика и защита от злоупотреблений основаны на законном интересе (ст. 6(1)(f) GDPR).",
            ],
          },
          {
            heading: "4. Сторонние обработчики (Sub-processors)",
            paragraphs: [
              "Для работы сервиса мы используем надёжных технологических провайдеров:",
            ],
            bullets: [
              "Supabase — защищённое хранение сохранённых отчётов и заказов (с контролем доступа RLS).",
              "Google Gemini API / поисковые API (Serper, OpenList, WikiTree) — выполнение архивного поиска и OCR-анализа загруженных документов.",
              "Платёжные провайдеры (Polar.sh / Stripe / Lava.top и др.) — обработка оплат. Мы никогда не видим и не храним полные данные вашей банковской карты.",
              "PostHog — продуктовая аналитика (поля ввода пользователей автоматически маскируются).",
            ],
          },
          {
            heading: "5. Сроки хранения и ваши права",
            paragraphs: [
              "Сохранённые отчёты хранятся для доступа по вашей персональной ссылке /report/[id] до получения запроса на удаление. Файлы справок обрабатываются в рамках генерации вашего исследования и не передаются третьим лицам в маркетинговых целях.",
              `Вы вправе в любой момент запросить доступ к своим данным, их исправление, выгрузку или полное удаление (ст. 15–22 GDPR), написав на ${supportEmail} с указанием ссылки/ID отчёта или email. Мы обрабатываем такие запросы в течение 7 рабочих дней.`,
            ],
          },
        ],
      };
    }

    if (locale === "uk") {
      return {
        title: "Політика конфіденційності (GDPR)",
        subtitle: `Як ${brandName} збирає, обробляє та захищає ваші дані.`,
        updatedLabel: `Останнє оновлення: ${effectiveDate}`,
        sections: [
          {
            heading: "1. Контролер даних",
            paragraphs: [
              `Контролером персональних даних згідно з GDPR є: ${operatorName}, ${operatorAddress}, ${operatorCountry}. Контакт: ${supportEmail}.`,
            ],
          },
          {
            heading: "2. Які дані ми обробляємо",
            paragraphs: [
              "Ми обробляємо лише дані, необхідні для формування вашого архівного звіту:",
            ],
            bullets: [
              "Імена, прізвища, роки та місця народження предків, які ви добровільно вводите.",
              "Email (за бажанням) — для збереження посилання на звіт та підтримки.",
              "Завантажені довідки/PDF (за бажанням у платних тарифах) — використовуються виключно для AI OCR-аналізу вашого досьє.",
              "Продуктова аналітика (PostHog із автоматичним маскуванням усіх полів введення).",
            ],
          },
          {
            heading: "3. Обробники даних та платежі",
            paragraphs: [
              "Ми використовуємо Supabase (зберігання звітів), Google Gemini API та відкриті пошукові API для дослідження, а також авторизованих платіжних провайдерів. Дані платіжних карток на наших серверах не зберігаються.",
            ],
          },
          {
            heading: "4. Ваші права (GDPR)",
            paragraphs: [
              `Ви маєте право на доступ, виправлення або повне видалення вашого звіту й даних у будь-який момент — напишіть на ${supportEmail} із посиланням або ID звіту.`,
            ],
          },
        ],
      };
    }

    return {
      title: "Privacy Policy",
      subtitle: `How ${brandName} collects, uses, and protects your information under EU GDPR.`,
      updatedLabel: `Last updated: ${effectiveDate}`,
      sections: [
        {
          heading: "1. Data Controller",
          paragraphs: [
            `The data controller responsible for processing personal data under the EU General Data Protection Regulation (GDPR) is: ${operatorName}, ${operatorAddress}, ${operatorCountry}.`,
            `Privacy & data deletion requests: ${supportEmail}.`,
          ],
        },
        {
          heading: "2. Data We Collect",
          paragraphs: [
            "We collect only the information needed to run your historical archive scan and deliver your report:",
          ],
          bullets: [
            "Family tree inputs: ancestor names, birthplaces, and approximate years you voluntarily provide.",
            "Email address (optional): used to deliver your permanent report link, receipts, and customer support.",
            "Uploaded historical documents & notes (optional, paid tiers): images or PDFs submitted for automated Vision OCR extraction and archival cross-checking.",
            "Product analytics: funnel events and privacy-masked session diagnostics (PostHog with all text inputs masked by default).",
          ],
        },
        {
          heading: "3. Legal Basis (Art. 6 GDPR)",
          paragraphs: [
            "We process your family tree inputs, uploaded certificates, and order data to perform the requested digital research service (Art. 6(1)(b) GDPR) and based on your consent (Art. 6(1)(a) GDPR). Security logging and aggregate funnel analytics rely on legitimate interest (Art. 6(1)(f) GDPR).",
          ],
        },
        {
          heading: "4. Sub-Processors & Payment Security",
          paragraphs: [
            "We rely on trusted infrastructure providers to operate the service:",
          ],
          bullets: [
            "Supabase — secure database storage for saved reports and orders with Row-Level Security.",
            "Google Gemini API & archive search APIs (Serper, OpenList, WikiTree) — live archival indexing and OCR extraction.",
            "Authorized Payment Providers / Merchant of Record — secure checkout processing. We never collect or store full credit card numbers.",
            "PostHog — privacy-first product analytics with input masking enabled.",
          ],
        },
        {
          heading: "5. Retention & Your GDPR Rights",
          paragraphs: [
            "Saved reports remain accessible via your private /report/[id] link until you request deletion. Uploaded files are used strictly to generate your report and are never sold or shared for advertising.",
            `Under GDPR Articles 15–22, you have the right to access, rectify, export, or erase your data at any time. Email ${supportEmail} with your report ID or email address and we will complete deletion within 7 business days.`,
          ],
        },
      ],
    };
  }

  if (key === "refund") {
    if (locale === "ru") {
      return {
        title: "Политика возвратов (Refund Policy)",
        subtitle: `Понятные и честные правила возврата средств за цифровые отчёты ${brandName}.`,
        updatedLabel: `Дата последнего обновления: ${effectiveDate}`,
        sections: [
          {
            heading: "1. Разовая оплата без подписок",
            paragraphs: [
              `Все платные тарифы ${brandName} (Deep Archive €5, Full Citizenship Dossier €15, апгрейд +€10) являются разовыми покупками. У нас нет скрытых подписок и автоматических повторных списаний, поэтому отменять подписку не требуется.`,
            ],
          },
          {
            heading: "2. Цифровой контент и право на отказ (ЕС)",
            paragraphs: [
              "Наши платные отчёты представляют собой персонализированный цифровой контент, который начинает формироваться автоматически (с запуском платного AI-исследования и архивных запросов) сразу после подтверждения оплаты.",
              "В соответствии со ст. 16(m) Директивы ЕС о правах потребителей (2011/83/EU), при запуске мгновенного формирования цифрового отчёта с вашего согласия стандартное 14-дневное право на немотивированный отказ после доставки отчёта не применяется.",
            ],
          },
          {
            heading: "3. Когда мы гарантированно делаем полный возврат (14 дней)",
            paragraphs: [
              "Мы стремимся к честному сервису и гарантируем 100% возврат средств в течение 14 календарных дней с момента покупки в следующих случаях:",
            ],
            bullets: [
              "Гарантия качества отчёта: если в оплаченном отчёте не оказалось конкретных архивных фондов и персональных писем именно по введённым вами данным.",
              "Технический сбой: платный отчёт не сформировался, завис или не открылся, и поддержка не смогла исправить это в течение 48 часов.",
              "Двойное списание или ошибочный повторный платёж за один и тот же отчёт.",
              "Несанкционированная транзакция.",
              "Если отчёт не был сгенерирован или доставлен по нашей вине.",
            ],
          },
          {
            heading: "4. Как запросить возврат",
            paragraphs: [
              `Напишите на ${supportEmail} в течение 14 дней с даты оплаты, указав email покупки, номер заказа (или ссылку /report/[id]) и краткое описание причины.`,
              "Мы рассматриваем заявки в течение 2 рабочих дней. Одобренный возврат зачисляется на исходный способ оплаты в течение 5–10 рабочих дней (в зависимости от банка или платёжного провайдера).",
            ],
          },
        ],
      };
    }

    if (locale === "uk") {
      return {
        title: "Політика повернення коштів (Refund Policy)",
        subtitle: `Прозорі умови повернення оплати за цифрові досьє ${brandName}.`,
        updatedLabel: `Останнє оновлення: ${effectiveDate}`,
        sections: [
          {
            heading: "1. Разова оплата без підписок",
            paragraphs: [
              `Усі платні пакети ${brandName} (€5 / €15 / апгрейд +€10) — це разові покупки без автоподовження та прихованих списань.`,
            ],
          },
          {
            heading: "2. Цифровий контент і 14-денна гарантія",
            paragraphs: [
              "Персоналізований цифровий звіт формується одразу після оплати (ст. 16(m) Директиви ЄС 2011/83/EU). Водночас ми гарантуємо повне повернення коштів протягом 14 днів, якщо:",
            ],
            bullets: [
              "Гарантія якості звіту: якщо в оплаченому звіті не виявилося конкретних архівних фондів і персональних листів саме за введеними вами даними.",
              "Звіт не сформувався через технічний збій, і підтримка не змогла відновити його протягом 48 годин.",
              "Відбулося подвійне або помилкове списання.",
              "Транзакція була несанкціонованою.",
            ],
          },
          {
            heading: "3. Як оформити повернення",
            paragraphs: [
              `Напишіть на ${supportEmail} протягом 14 днів із зазначенням email покупки та посилання/ID звіту. Заявки розглядаються до 2 робочих днів; кошти повертаються на початковий метод оплати протягом 5–10 робочих днів.`,
            ],
          },
        ],
      };
    }

    return {
      title: "Refund & Cancellation Policy",
      subtitle: `Clear, fair refund rules for ${brandName} one-time digital research dossiers.`,
      updatedLabel: `Last updated: ${effectiveDate}`,
      sections: [
        {
          heading: "1. One-Time Purchases (No Subscriptions)",
          paragraphs: [
            `All paid tiers on ${brandName} (Deep Archive €5, Full Citizenship Dossier €15, and +€10 upgrade) are one-time digital purchases. There are no recurring billing cycles or subscriptions to cancel.`,
          ],
        },
        {
          heading: "2. Immediate Digital Delivery (EU Consumer Rights)",
          paragraphs: [
            "Paid dossiers are personalized digital research products generated immediately upon checkout confirmation using live archival queries and AI processing.",
            "In accordance with Article 16(m) of the EU Consumer Rights Directive (2011/83/EU), where performance of digital content delivery begins immediately with your prior consent, the statutory 14-day no-reason withdrawal right ends once generation and delivery have commenced.",
          ],
        },
        {
          heading: "3. 14-Day Refund Guarantee",
          paragraphs: [
            "We stand behind our product and provide a full 100% refund within 14 days of purchase in any of the following cases:",
          ],
          bullets: [
            "Report quality guarantee: your paid dossier did not contain concrete regional archive fonds and personalized inquiry letters tailored to your entered data.",
            "Technical failure: your paid report failed to generate or remained inaccessible and our support team could not resolve it within 48 hours.",
            "Duplicate or accidental double charge for the same report.",
            "Unauthorized payment.",
            "Non-delivery of the purchased digital report.",
          ],
        },
        {
          heading: "4. How to Request a Refund",
          paragraphs: [
            `Email ${supportEmail} within 14 days of your transaction with your checkout email, order ID (or /report/[id] link), and a brief note on the issue.`,
            "We review requests within 2 business days. Approved refunds are returned to your original payment method within 5–10 business days, depending on your card issuer or payment provider.",
          ],
        },
      ],
    };
  }

  // Impressum (German § 5 DDG Legal Notice)
  if (locale === "ru") {
    return {
      title: "Реквизиты и правовая информация (Impressum)",
      subtitle: "Обязательные сведения об операторе сервиса в соответствии с § 5 DDG (Германия).",
      updatedLabel: `Актуально на: ${effectiveDate}`,
      sections: [
        {
          heading: "Сведения согласно § 5 DDG (Digitale-Dienste-Gesetz)",
          paragraphs: [
            `Оператор сервиса: ${operatorName}`,
            `Почтовый адрес: ${operatorAddress}`,
            `Страна: ${operatorCountry}`,
          ],
        },
        {
          heading: "Контакты",
          paragraphs: [
            `Электронная почта: ${supportEmail}`,
            `Веб-сайт: ${siteUrl}`,
          ],
        },
        {
          heading: "Налоговый статус / НДС",
          paragraphs: [vatOrTaxNote],
        },
        {
          heading: "Ответственный за содержание (§ 18 Abs. 2 MStV)",
          paragraphs: [`${operatorName}, ${operatorAddress}`],
        },
        {
          heading: "Урегулирование потребительских споров",
          paragraphs: [
            "Мы стремимся решать любые вопросы напрямую через службу поддержки. Мы не обязаны и не участвуем в процедурах внесудебного урегулирования споров в потребительских арбитражных органах (§ 36 VSBG).",
          ],
        },
      ],
    };
  }

  if (locale === "uk") {
    return {
      title: "Реквізити та правова інформація (Impressum)",
      subtitle: "Обов'язкові відомості про оператора відповідно до § 5 DDG (Німеччина).",
      updatedLabel: `Актуально на: ${effectiveDate}`,
      sections: [
        {
          heading: "Відомості згідно з § 5 DDG",
          paragraphs: [
            `Оператор сервісу: ${operatorName}`,
            `Адреса: ${operatorAddress}`,
            `Країна: ${operatorCountry}`,
          ],
        },
        {
          heading: "Контакти",
          paragraphs: [
            `Електронна пошта: ${supportEmail}`,
            `Вебсайт: ${siteUrl}`,
          ],
        },
        {
          heading: "Податковий статус / ПДВ",
          paragraphs: [vatOrTaxNote],
        },
        {
          heading: "Відповідальний за зміст (§ 18 Abs. 2 MStV)",
          paragraphs: [`${operatorName}, ${operatorAddress}`],
        },
      ],
    };
  }

  return {
    title: "Legal Notice (Impressum)",
    subtitle: "Information pursuant to § 5 DDG (German Digital Services Act).",
    updatedLabel: `Effective: ${effectiveDate}`,
    sections: [
      {
        heading: "Service Operator (§ 5 DDG)",
        paragraphs: [
          `Operator: ${operatorName}`,
          `Address: ${operatorAddress}`,
          `Country: ${operatorCountry}`,
        ],
      },
      {
        heading: "Contact",
        paragraphs: [
          `Email: ${supportEmail}`,
          `Website: ${siteUrl}`,
        ],
      },
      {
        heading: "VAT / Tax Status",
        paragraphs: [vatOrTaxNote],
      },
      {
        heading: "Person Responsible for Editorial Content (§ 18 Abs. 2 MStV)",
        paragraphs: [`${operatorName}, ${operatorAddress}`],
      },
      {
        heading: "Consumer Dispute Resolution",
        paragraphs: [
          "We are committed to resolving customer inquiries directly via support email. We are neither obliged nor willing to participate in dispute resolution proceedings before a consumer arbitration board (§ 36 VSBG).",
        ],
      },
    ],
  };
}
