# Product Marketing Context — Roots Radar

## Product Overview
- **Name:** Roots Radar (`rootsradar.cc`)
- **Category:** Interactive B2C AI archival & genealogy research app (Next.js + live OSINT/archive search + AI deep research)
- **Languages:** Russian (`ru`, primary), Ukrainian (`uk`), English (`en`)
- **Core Job-to-be-Done:**
  1. **Citizenship / EU Residency by Descent (`intent: citizenship`):** Help people from ex-USSR / Eastern Europe check if their grandparents or great-grandparents born before 1945 qualify them for EU citizenship, residency, or repatriation (Poland, Germany, Romania, Latvia, Lithuania, Israel, Moldova, etc.) and obtain official archive documents.
  2. **Genealogy & Family History (`intent: genealogy`):** Help users build a family tree, discover surname origins/archival spellings, explore ancestral towns, find real historical archive records (OpenList, GWAR WWI, WikiTree, indexed European archives), and export GEDCOM `.ged`.

## Current Funnel & Pricing (`feat/guided-onboarding-results`)
- **Entry (`/`):** App-First guided onboarding (`AppOnboardingFlow.tsx`):
  - Choice of 2 goals: Citizenship/Residency vs Genealogy.
  - Citizenship path: Benefits warm-up check → Choice of entry mode (Specific ancestor lead 3-step quick search vs Step-by-step full tree wizard).
  - Genealogy path: Visual family tree builder + optional research focus.
- **Free Value-First Report (`/tree` & `/report/[scanId]`):**
  - 100% free interactive map (ancestors + geocoded open-archive pins + 1918–1945 borders), pathways/benefits OR genealogy timeline + town contexts, Surname Code with copyable archival spellings, up to 5 real leads with A/B/C source trust badges, 3 pre-filled open archive portals, GEDCOM export.
  - Bottom conversational bridge: *"Нашли ли вы нужного человека?"* → *"Есть ли старые документы или догадки?"* → inline upgrade screen (`DeepUpgradeView.tsx`).
- **Paid One-Time Packages (via Lava.top — EUR/RUB/USD, EU cards, Apple Pay, PayPal, MIR, SBP):**
  - **€5 — Deep Archive + Letters (`deep_archive`):** Exact regional/foreign archive fonds & metric-book fate, ready-to-send official archive request letters (PL/DE/RO/RU), all remaining leads + 6 gated archive portals, AI Vision OCR for up to 2 old certificates + family hypothesis check.
  - **€15 — Full Citizenship / Genealogy Dossier (`full_dossier`):** Everything in €5 + 2026 legal eligibility audit (blockers, language rules, timelines), 6–12 month step-by-step roadmap, printable PDF dossier, up to 5 old certificates OCR. Upgrade from €5 → €15 costs only the +€10 difference.

## Key Audience Objections & Buying Triggers
- **Top fears before paying:**
  1. "Will AI just output generic fluff I could Google myself?" (Needs concrete previews + honest refund guarantee.)
  2. "I found a record online — how do I turn this into an official stamped archive certificate accepted by a consulate?" (Peak conversion trigger!)
  3. "I have old Soviet papers with faded handwriting / spelling discrepancies — does that disqualify me?" (Strong trigger for OCR upload.)
- **Price benchmark / Next best alternative:** Private genealogist or repatriation lawyer charges €150–€500 for initial archive research & drafting formal foreign-language archive requests (1–2 weeks turnaround).

## Voice & Tone
- Clear, helpful, grounded, respectful of family history and legal accuracy.
- No fake urgency, no fake reviews, no course-bro hype, no clickbait promises of guaranteed citizenship.
