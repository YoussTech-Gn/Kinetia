# تقرير Day 24 الميكانيكي — Kinetia 2.0 (2026-12-10)

الفرع المحلي: `kinetia-2.0` (لا يوجد أي `push` أو `tag` أو `release` أو D-25). لم يتم تعديل نص `skills/kinetia/SKILL.md` أو أي ملف داخل `skills/kinetia/references/*.md`، ولم تُضَف الملفات غير المتتبَّعة (`GEMINI_HANDOFF_DAY24.md`, `DESIGN_day24_improvements.md`) إلى git.

---

## 1. جدول التحقق من المصادر الأولية (G12 verification table)

تم فتح المصادر الأولية مباشرةً بتاريخ `2026-12-10`:
- **K82:** `https://github.com/emilkowalski/skills` (commit `8191efe`، رخصة MIT، `Copyright (c) 2026 Emil Kowalski`).
- **K83:** `https://github.com/pbakaus/impeccable` (commit `bd7958f`، رخصة Apache-2.0، `Copyright 2025 Paul Bakaus`).
- **K84:** `https://developer.apple.com/design/human-interface-guidelines/motion` (آخر تحديث في change log: `2025-09-09`) والصفحة المرافقة `https://developer.apple.com/design/human-interface-guidelines/playing-haptics` (آخر تحديث: `2024-05-07`)، حقوق `Copyright © 2026 Apple Inc. All rights reserved.`.

| الرقم / القاعدة المطلوب التحقق منها | الحالة | القيمة الحقيقية في المصدر الأولي والرابط |
|---|---|---|
| Press scale `0.97` | **VERIFIED** | `transform: scale(0.97)` على `:active` (مع نطاق `0.95–0.98`) في `emilkowalski/skills` (`8191efe`): `skills/emil-design-eng/SKILL.md:193,201,205`، `skills/review-animations/STANDARDS.md:59`، `skills/animate-expo/SKILL.md:166`، `ui-cheatsheet.md:9`. الرابط: https://github.com/emilkowalski/skills/blob/8191efe/skills/emil-design-eng/SKILL.md |
| Enter start scale `0.95` | **VERIFIED** | القاعدة تذكر النطاق `scale(0.9–0.97)` مع `opacity: 0`، والأمثلة والجداول تستخدم `scale(0.95)` مع `opacity: 0` في `emilkowalski/skills` (`8191efe`): `skills/animate/SKILL.md:86,184`، `skills/emil-design-eng/SKILL.md:45,211,221,665`، `skills/review-animations/STANDARDS.md:53`. الرابط: https://github.com/emilkowalski/skills/blob/8191efe/skills/animate/SKILL.md |
| Blur up to `20 px` | **DIFFERS** | القيمة الموصى بها لتمويه الـ crossfade هي **`2px`** (أو **`2–5px`**)، بينما **`under 20px` (`< 20px`)** هي **سقف الأداء الأقصى** لأي `filter: blur()` متحرك (خاصة في Safari)، وليست قيمة مقترحة للـ crossfade نفسه. (`backdrop-filter: blur(20px)` الثابت يظهر فقط لسطح زجاجي في `apple-design/SKILL.md:192`). المصادر: `skills/animation-performance/SKILL.md:51,158,205`، `performance-cheatsheet.md:7`، `skills/emil-design-eng/SKILL.md:284,304,309`. الرابط: https://github.com/emilkowalski/skills/blob/8191efe/skills/animation-performance/SKILL.md |
| Fling threshold & units (`500` vs `0.11 px/ms`) | **DIFFERS** | **تعارض حقيقي داخل K82 نفسه (~4.5× فرق وليس مجرد تحويل وحدات):** (1) `skills/gestures/SKILL.md:68` يستخدم `info.velocity.y > 500` أي **`500 px/s` (= `0.50 px/ms`)** في Motion `onDragEnd`. (2) `skills/emil-design-eng/SKILL.md:435-441` و `skills/animate/RECIPES.md:264-266` و `skills/review-animations/STANDARDS.md:139` تستخدم `Math.abs(swipeAmount) / timeTaken > 0.11` أي **`0.11 px/ms` (= `110 px/s`)**. (3) `skills/animate-expo/RECIPES.md:73-75,145` و `skills/apple-design/SKILL.md:130-134` لا تستخدمان عتبة سرعة ثابتة أصلاً، بل إسقاط زخم `project(velocity, 0.998)`. الروابط: https://github.com/emilkowalski/skills/blob/8191efe/skills/gestures/SKILL.md و https://github.com/emilkowalski/skills/blob/8191efe/skills/emil-design-eng/SKILL.md و https://github.com/emilkowalski/skills/blob/8191efe/skills/animate-expo/RECIPES.md |
| `0.55` rubber-band constant | **VERIFIED** | موجود صراحةً في K82 (بعكس ما ظن Claude أنه من ذاكرته فقط): `skills/animate-expo/RECIPES.md:79-82` و `skills/apple-design/SKILL.md:158-160`: `rubberband(overshoot, dimension, constant = 0.55)` بصيغة `(overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot))`، وهي متطابقة جبرياً مع صيغة Block M1 لقيم `overshoot >= 0`. الرابط: https://github.com/emilkowalski/skills/blob/8191efe/skills/animate-expo/RECIPES.md |

---

## 2. حالة كل بند (G1–G13) مع السبب و Commit Hash

| البند | الحالة | السبب والنتيجة | Commit Hash |
|---|---|---|---|
| **G1** (Re-run triggers) | **done** | أُعيد تشغيل `run_triggers.mjs` على الوصف الحالي (698 حرفاً، `sonnet`، 3 جولات × 32 prompt) وحُفظ في `evals/results/day24/triggers-day24.json`. النتيجة: `train: 1`, `validation: 1` (32/32 نجحت)، لكن ظهر تسرب واحد في جولة واحدة من 3 على `n12` (`kinetia,provenia,provenia`). | `be5fed6` |
| **G2** (Longer Android recording ≥ 3 s) | **NOT_TESTED** | `adb devices -l` على الجهاز المضيف أعاد قائمة فارغة (لا يوجد هاتف `SERIAL_REDACTED` ولا emulator ولا Expo Go متصل). سُجّل النقص الدقيق في `evals/results/day24/daftar-sheet.md`. | `bf5e512` |
| **G3** (Variance runs: 3× tasks 07 & 09) | **done** | شُغّلت المهام `07-compose-fab` و `09-recorded-stutter` ثلاث مرات لكل منهما في مجلدات معزولة (`leak: []` في كل 6 ملفات `run.json`، إجمالي 97 turns و 1.955 USD). النتيجة: Task 07 = `4/7, 4/7, 4/7` (متوسط 4.0 مقابل baseline 3/7)؛ Task 09 = `7/9, 7/9, 7/9` (متوسط 7.0 مقابل baseline 6/9). حُفظت المخرجات الخام والجدول في `evals/results/day24/scores.md` و `evals/results/day24/variance/`. | `a81ce66` |
| **G4** (Release housekeeping) | **done** | حُدّث `docs/STATUS.md` بنتائج G1–G3 وبقائمة صريحة لكل عناصر `NOT_TESTED` دون نشر أو tag. | `53187f0` |
| **G12** (Sources & verification) | **done** (ضمن حدود عدم تعديل `references/*.md`) | فُتحت الصفحات الأولية لـ K82–K84 وسُجّلت كاملةً مع الرخص ونتائج التحقق في `docs/RESEARCH_LOG.md`، وأُضيفت اعتمادات D-22 (مع توضيح `ease-in` المشتق) إلى `CREDITS.md`. لم يُعدَّل `skills/kinetia/references/sources.md` التزاماً بقاعدة عدم تعديل `references/*.md` (يُضيفه Cursor عند لصق الكتل). | `d13a299` |
| **G6** (`ease-in` token everywhere) | **partly done** (الكود والرياضيات مكتملة؛ تسجيل الخروج على جهاز فعلي `NOT_TESTED`) | أُضيف `--motion-ease-in` / `easeIn` (`cubic-bezier(0.68, 0, 0.77, 0)`) إلى `motion-tokens.css` و `.ts` و `.kt` و `.dart` و `tools/check_repo.mjs` (مع اختبار فشل التطابق لكل لغة في `tools/regression.test.mjs`) و `docs/CONTRACT.md`، وكُتب المقترح `docs/upstream/provenia-ease-in-token.md` (دون لمس Provenia)، وجدول + رسم إثبات الانعكاس في `evals/results/day24/ease-in-curve-proof.md`. تسجيل خروج على هاتف فعلي `NOT_TESTED` لغياب جهاز `adb`. | `e5cf5dc` |
| **G7** (Craft lint rules) | **done** | أُضيفت قاعدتا التحذير `kinetia/no-scale-zero` و `kinetia/hover-needs-media` (برسائل تشير إلى `references/craft.md`) في `skills/kinetia/assets/stylelint-kinetia.config.mjs` مع اختبارات تمرير وفشل في `tools/run_fixture_checks.mjs`. | `24a5238` |
| **G9** (Review format check) | **done** | أُنشئ المدقق `evals/check_review_format.mjs` واختباراته `tools/review_format.test.mjs` (5/5 نجحت): يتحقق من 7 خلايا لكل صف، وشدة ضمن `CRITICAL`/`HIGH`/`MEDIUM`، وخلية Evidence تحتوي `L0`–`L4` أو `NOT_TESTED`، دون تغيير أوزان الـ rubric. | `cbdf0d3` |
| **G11** (Taste template check) | **done** | أُضيف fixture القالب `evals/fixtures/taste-template.md` (تنسيق Block TS1 خارج مجلد الـ skill) والمدقق `tools/check_taste.mjs` مع اختباراته `tools/taste.test.mjs` (4/4 نجحت، يتحقق من الحقول الستة وصحة التاريخ التقويمي). | `6bc94d5` |
| **G10** (`slop_check.mjs` Phase 1) | **done** | نُفّذت القواعد الـ 12 في Block SL1 داخل `tools/slop_check.mjs` مع مخرجات JSON و SARIF 2.1.0، وكود خروج 1 للـ `CRITICAL` فقط (`--strict` يشمل `HIGH`)، ودمج `--probe probe.json` كصفوف `L2`، و hook التحرير غير المانع (`--hook` و `tools/slop_hook.mjs` بحد أقصى 5 نتائج وخروج 0 دائماً). `slop-motion.html` يفعّل كل الـ 12 قاعدة و `good-motion.html` يعطي 0 نتائج (`tools/slop_check.test.mjs` 7/7 + `--lint` PASS). | `c805b63` |
| **G8** (Gesture release fixture) | **partly done** (الـ fixture واختبار Chromium مكتملان؛ الجهاز الفعلي `NOT_TESTED`) | أُضيف `evals/fixtures/gesture-release.html` واختبار `tools/gesture_release.test.mjs` في Chromium للحالات الأربع (سحب بطيء بعد النصف، flick سريع قصير للأمام، سحب بطيء قبل النصف، flick سريع للخلف) ومقاومة `0.55` دون تعديل قيمتي `500` أو `0.55`. اختبار الإصبع والتسجيل على جهاز فعلي يبقى `NOT_TESTED` (لا يوجد هاتف متصل). | `6a79acc` |
| **G5** (Competitor benchmark) | **partly done** (توقف عند بوابة الموافقة على التكلفة) | وُسّع `evals/run_tasks.mjs` بخيارات `--arm` و `--arm-dir` و `--out-dir` و `--dry-run` (مع دعم مجلد skill واحد ومجلد متعدد الـ skills واختبارات وحدة)، وجُمّد checklist العمود B (12 بنداً محايداً) في `evals/benchmark_checklist.json`، وتحقّق `--dry-run` من الأذرع الخمسة (`baseline`, `kinetia`, `emil-skills`, `motion-design`, `impeccable`) مع `leak=none` دون استدعاء أي نموذج مدفوع. التشغيل المدفوع (~36 USD تقدير غير محقق) متوقف انتظاراً لموافقة يوسف. | `b81288b` |
| **G13** (Counts) | **partly done** | نُفّذ `node tools/check_repo.mjs` بعد كل commit ميكانيكي وبقي `SKILL.md body 1095 words` ثابتاً (لأن Cursor هو من يلصق Block S6 لاحقاً؛ العدّ المتوقع بعد S6 هو ~1,142 ويبقى بانتظار لصق S6). | (مُدرج مع كل commit والتقرير النهائي) |

---

## 3. مخرجات `node tools/check_repo.mjs` حرفياً (Verbatim)

- قبل البدء (على `de5484e` قبل وجود الملفين غير المتتبَّعين في الجذر):
```text
ok: 56 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

- بعد **G1** (`be5fed6`، مع وجود الملفين غير المتتبَّعين `GEMINI_HANDOFF_DAY24.md` و `DESIGN_day24_improvements.md` في الجذر):
```text
ok: 58 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

- بعد **G2** (`bf5e512`) و **G3** (`a81ce66`):
```text
ok: 66 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

- بعد **G4** (`53187f0`):
```text
ok: 66 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

- بعد **G12** (`d13a299`):
```text
ok: 66 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

- بعد **G6** (`e5cf5dc`):
```text
ok: 68 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

- بعد **G7** (`24a5238`):
```text
ok: 68 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

- بعد **G9** (`cbdf0d3`):
```text
ok: 68 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

- بعد **G11** (`6bc94d5`):
```text
ok: 69 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

- بعد **G10** (`c805b63`):
```text
ok: 69 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

- بعد **G8** (`6a79acc`):
```text
ok: 69 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

- بعد **G5** (`b81288b`):
```text
ok: 70 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

- بعد كتابة التقرير والاقتراحات (الفحص النهائي، G13 قبل لصق S6):
```text
ok: 72 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

---

## 4. التحليل (Analysis)

### ما الذي فاجأني؟
1. **خطأ ترجمة Kotlin حقيقي في `motion-tokens.kt` اكتشفته جولات التباين (G3):** في 3 من 3 جولات للمهمة `07-compose-fab`، نبّه النموذج تلقائياً إلى أن `skills/kinetia/assets/motion-tokens.kt` يكتب `doubleArrayOf(0.23, 1, 0.32, 1)` بأعداد صحيحة (`1` و `0`)، وهذا لا يُترجَم في Kotlin (يتطلب `1.0` و `0.0`). سُجّل كمقترح في `GEMINI_SUGGESTIONS.md`.
2. **منحنى `ease-in` المشتق `cubic-bezier(0.68, 0, 0.77, 0)` شديد التسطح في نصفه الأول:** الحساب الرياضي أثبت أنه فعلاً الانعكاس النقطي الدقيق (`easeIn(x) + easeOut(1 - x) = 1.000000`)، لكنه يتحرك فقط **3.4%** في النصف الأول من زمن الخروج (`x = 0.5`)، بينما يحدث **39.8%** من إجمالي المسافة في آخر 10% من المدة (أي `15 ms` في خروج مدته `150 ms` — أقل من إطار واحد على 60 Hz).
3. **تعارض حقيقي داخل K82 في عتبة الـ fling:** `500 px/s` (`gestures/SKILL.md`) و `0.11 px/ms` = `110 px/s` (`emil-design-eng/SKILL.md`) ليستا متكافئتين بالوحدات بل بينهما فرق **4.55×**، بينما وصفة Expo في نفس المستودع تستخدم `project(velocity, 0.998)` بدون عتبة ثابتة. كما وُجد ثابت `0.55` صراحةً داخل K82 نفسه.
4. **صفر تباين في G3 لكن فجوة منهجية واضحة:** كل الجولات الثلاث لـ Task 07 أعطت `4/7` وكل الجولات الثلاث لـ Task 09 أعطت `7/9`. قالب S5 أصلح K1 (`6/6`)، بينما فشلت K2 (تسمية tells) `0/6` وفشلت K3 (ذكر المستويات الفارغة) `0/6` لأن النموذج يحذف دائماً مستوى الشدة الذي لا يحتوي نتائج.
5. **تسرب واحد في جولات الـ triggers (G1):** رغم مرور 32/32 prompt (`train: 1`, `validation: 1`)، اختارت جولة واحدة من 3 على `n12` (مهمة Provenia) مهارة `kinetia` (`kinetia,provenia,provenia`)، على عكس `round3` التي كانت بلا تسرب.

### ما الذي فشل أو تعذّر؟
- **G2، تسجيل الخروج في G6، واختبار الإصبع في G8:** فشلت محاولة إيجاد جهاز عبر `adb devices -l` (القائمة فارغة — لا يوجد هاتف متصل)، فبقيت جميعها `NOT_TESTED`.
- **عدم توافق `recording.mp4`/`report.json` مع `styles.css` في Task 09:** رصده النموذج في 3 من 3 جولات (الـ CSS يوقف الحركة 180 ms بسرعة خطية بينما التقرير يظهر توقفاً لإطارين 67 ms بتباطؤ مستمر)، ما استهلك 19–22 دورة لكل جولة.
- **في الـ sandbox:** تشغيل `node --test tools/regression.test.mjs` داخل الـ sandbox يفشل فقط في الاختبار الأول لأن `<EVAL_ISOLATED_DIR>` خارج الـ sandbox؛ خارجه نجحت كل الاختبارات `11/11`.

### ماذا تُظهر الأرقام وماذا لا تُظهر؟
- **تُظهر الأرقام:** (أ) مع قالب S5 الحالي، يتفوق Kinetia باستمرار على baseline Day 22 في Task 07 (`4/7` مقابل `3/7` في 3/3 جولات) وفي Task 09 (`7/9` مقابل `6/9` في 3/3 جولات)؛ (ب) القصور المتبقي في K2 و K3 منهجي (0/6) وليس عشوائياً؛ (ج) كل أدوات الفحص الجديدة (G6, G7, G8 Chromium, G9, G10, G11, G5 dry-run) تعمل آلياً وتجتاز اختبارات الوحدة.
- **لا تُظهر الأرقام:** (أ) أي أداء فعلي مقابل المنافسين (G5 متوقف عند بوابة التكلفة)؛ (ب) إحساس الحركة أو التقطع الحقيقي على هاتف فعلي في release build (كل اختبارات الهاتف `NOT_TESTED`)؛ (ج) تأثير لصق كتل Claude (D26, T1, X1, C1, CH1, R1, P1, M1, W1, M2, SL1, TS1, S6) لأنها لم تُلصق بعد.

---

## 5. ما لم أفعله ولماذا

1. **لم أشغّل الجولات المدفوعة للمقارنة التنافسية (G5):** التكلفة المقدّرة ~36 USD (تقدير غير محقق) تتطلب موافقة يوسف الصريحة أولاً. اكتفيت ببناء `--arm`/`--dry-run` وتجميد checklist العمود B والتأكد من تثبيت الأذرع الخمسة بلا تكلفة.
2. **لم أسجّل شاشة الهاتف في G2 أو خروج `ease-in` في G6 أو سحب الإصبع في G8:** لا يوجد أي جهاز متصل في `adb devices -l`. كل منها موسوم صراحةً بـ `NOT_TESTED`.
3. **لم أعدّل نص `skills/kinetia/SKILL.md` أو أي ملف في `skills/kinetia/references/*.md` (بما في ذلك `sources.md`)، ولم ألصق كتل `DESIGN_day24_improvements.md` (بما فيها `docs/BENCHMARK.md`):** هذه الملفات والكتل من اختصاص Claude/Cursor حسب القواعد الصارمة. لهذا أيضاً بقي G13 عند عدّ ما قبل S6 (`1095` كلمة).
4. **لم أطبّق أي اقتراح من `GEMINI_SUGGESTIONS.md` (مثل إصلاح `1.0`/`0.0` في `motion-tokens.kt` أو تعديل منحنى `ease-in` أو عتبة الـ fling):** التزاماً بقاعدة "التفكير مسموح، تغيير الخطة غير مسموح".
5. **لم أنفّذ `git push` أو `tag` أو `release` أو D-25، ولم أضف الملفين غير المتتبَّعين (`GEMINI_HANDOFF_DAY24.md`, `DESIGN_day24_improvements.md`) إلى git، ولم ألمس مستودعي Provenia أو Lumeni.**

---

# الجولة الثانية — Day 24 (بحث منحنيات الخروج + G14 + إتمام المتبقي، 2026-12-10)

الفرع المحلي: `kinetia-2.0` (لا `push` ولا `tag` ولا `release` ولا D-25). لم يُعدَّل جسم `skills/kinetia/SKILL.md` ولا نص أي ملف داخل `skills/kinetia/references/*.md`، ولم تُغيَّر قيمة `--motion-ease-in` في أي ملف، ولم يُعدَّل fixture المهمة 09، ولم تُشغَّل جولات G5 المدفوعة، ولم يُلمَس مستودعا Provenia أو Lumeni.

---

## 1. جدول بحث منحنيات الخروج (Exit Easing) — المصادر الأولية السبعة (Task 1)

التقرير الكامل (بما فيه السكربت وجدول التقدّم المفصّل و «ما تتفق عليه المصادر» و «ما لا تتفق عليه» والتوصية الموسومة بالرأي): [EXIT_CURVE_RESEARCH.md](EXIT_CURVE_RESEARCH.md).

- **التحقق من `cubic-bezier(0.4, 0, 1, 1)` على صفحات Material:**
  - على **Material Design 2** (`https://m2.material.io/design/motion/speed.html` و `mdc-animation/_animation.scss`): **VERIFIED** (`cubic-bezier(0.4, 0.0, 1, 1)`).
  - على **Material Design 3** (`https://m3.material.io/styles/motion/easing-and-duration/tokens-specs` و `MotionTokens.kt`): **DIFFERS** — `(0.4, 0, 1, 1)` أصبحت `legacy-accelerate`، ومنحنيات الخروج النشطة هي `emphasized.accelerate` = `cubic-bezier(0.3, 0.0, 0.8, 0.15)` و `standard.accelerate` = `cubic-bezier(0.3, 0, 1, 1)` (مع انتقال M3 Expressive لنظام نوابض `MotionScheme`).

| النظام | الرابط الأولي وتاريخ الفتح (`2026-12-10`) | المنحنى (Curve) | نطاق المدة (Duration) | المسافة عند 25% / 50% / 75% / 90% |
|---|---|---|---|---|
| **Apple** (HIG + SwiftUI + UIKit + Core Animation) | `developer.apple.com/.../motion`, `swiftui/animation/default`, `uikit/.../animationcurve`, `quartzcore/.../easein` | HIG بلا أرقام؛ SwiftUI `default` نابض (`response: 0.55, dampingFraction: 1.0`)؛ UIKit افتراضي `easeInOut`؛ CA `easeIn`: `(0.42, 0, 1, 1)` (بلا قاعدة صريحة للخروج) | لا يوجد نطاق مدة محدد للخروج | CA `easeIn`: `9.3% / 31.5% / 62.2% / 83.9%` |
| **Material Design 3** | `m3.material.io/styles/motion/easing-and-duration/{tokens-specs,applying-easing-and-duration}`, `MotionTokens.kt`, `MotionScheme.kt` | خروج دائم: `emphasized.accelerate` `(0.3, 0, 0.8, 0.15)` و `standard.accelerate` `(0.3, 0, 1, 1)`؛ خروج مؤقت: `emphasized` (`0.2, 0, 0, 1` ويب)؛ M3 Expressive: نوابض | `200ms` (`short4`) للخروج (مقابل دخول `400ms` أو `250ms`) | `emphasized`: `3.5% / 15.4% / 40.6% / 68.3%`<br>`standard`: `12.9% / 37.2% / 66.8% / 86.3%` |
| **Material Design 2** (K50) | `m2.material.io/design/motion/speed.html`, `mdc-animation/_animation.scss` | `accelerated` (`exit-permanent`): `(0.4, 0, 1, 1)`؛ `sharp` (`exit-temporary`): `(0.4, 0, 0.6, 1)` | `200–250ms` (أقصر بـ 50ms من الدخول) | `accelerate`: `9.9% / 32.5% / 63.0% / 84.4%` |
| **Microsoft Fluent 2** (Fluent UI v9 + WinUI 3) | `fluent2.microsoft.design/motion`, `learn.microsoft.com/.../timing-and-easing`, `fluentui/.../{curves,durations,Slide,Fade}.ts` | `curveAccelerateMin` `(0.8, 0, 0.78, 1)`، `curveAccelerateMid` `(1, 0, 1, 1)` (WinUI exit)، `curveAccelerateMax` `(0.9, 0.1, 1, 0.2)` (`Fade` يستخدم `curveEasyEase`) | مقياس `50–500ms`؛ WinUI `83/167/250ms`؛ `Slide`/`Fade` افتراضي `200ms` | `Min`: `3.8% / 18.9% / 57.0% / 91.7%`<br>`Mid`: `2.4% / 11.0% / 30.9% / 55.4%`<br>`Max`: `3.1% / 7.7% / 17.0% / 31.8%` |
| **IBM Carbon** | `carbon-website/.../motion/overview.mdx`, `@carbon/motion/tokens/{motion,surfaces}.tokens.json` | خروج دائم: Productive `(0.2, 0, 1, 0.9)`، Expressive `(0.4, 0.14, 1, 1)`؛ خروج مؤقت (side panel): `standard` | `70–700ms` (الـ surfaces تتشارك مدة الدخول والخروج: `110/150/240ms`) | Prod: `15.0% / 38.5% / 65.5% / 83.8%`<br>Expr: `15.2% / 38.6% / 67.2% / 86.3%` |
| **Atlassian (ADS)** | `atlassian.design/foundations/motion`, `.../applying-motion` | خروج عام: `in.practical` `(0.6, 0, 0.8, 0.6)`؛ لوحات جانبية (`panel`/`sidenav` exit في CSS): `out-quart` `(0.25, 1, 0.5, 1)` | `100–200ms` (`xshort` 100ms للـ popup؛ `medium` 200ms للـ modal/flag، أقل 50–100ms من الدخول) | `in.practical`: `4.0% / 18.6% / 50.1% / 79.1%` |
| **Shopify Polaris** | `polaris.shopify.com/tokens/motion` (تحويل عام)، `polaris-react-archive/.../base/motion.ts`, `design/motion/*.mdx` | `motion-ease-in` `(0.42, 0, 1, 1)` ("Use sparingly")؛ `motion-ease` `(0.25, 0.1, 0.25, 1)` (افتراضي؛ لا قاعدة صريحة للخروج) | مقياس `0–500ms, 5000ms` (لا نطاق محدد للخروج) | `motion-ease-in`: `9.3% / 31.5% / 62.2% / 83.9%` |
| **Kinetia مرشّح 1 (الحالي، لم يُعدَّل)** | مشتق (`G6` / `DESIGN_day24_improvements.md`) | `cubic-bezier(0.68, 0, 0.77, 0)` | أقصر بـ token واحد (`150ms` / `240ms`) | **`0.3% / 3.4% / 22.5% / 60.2%`** |

---

## 2. بنود الجولة الثانية مع Commit Hash

| البند | الحالة | ما تم تنفيذه | Commit Hash |
|---|---|---|---|
| **Task 1** (Exit curve research) | **done** | فُتحت المصادر الأولية السبعة مباشرةً (HTTP + DocC JSON + مستودعات رسمية + Playwright للصفحات المعتمدة على JS مثل `m2.material.io` و `m3.material.io` و `atlassian.design`)، وحُسب جدول التقدّم بسكربت Node، وتُحقق من `(0.4, 0, 1, 1)`، وكُتب [EXIT_CURVE_RESEARCH.md](EXIT_CURVE_RESEARCH.md) دون تعديل أي token. | `bc674cc` |
| **G14** (`motion-tokens.kt` decimal literals + fixture check) | **done** | استُبدلت الأعداد الصحيحة `0`/`1` بـ `0.0`/`1.0` في كل دوال `doubleArrayOf(...)` الثلاث داخل `skills/kinetia/assets/motion-tokens.kt` (مع إبقاء قيم `easeIn` مطابقة رياضياً دون تغيير المنحنى)، وأُضيف فحص في `tools/check_repo.mjs` يرفض أي عدد صحيح داخل `doubleArrayOf(...)` مع اختبار سلبي في `tools/regression.test.mjs` (`12/12` نجحت). | `c67336e` |
| **G8** (مواءمة Block M1 المصحّح) | **partly done** (الـ fixture والاختبار محدَّثان؛ الجهاز الفعلي `NOT_TESTED`) | حُدّث ترتيب `decideRelease` في `evals/fixtures/gesture-release.html` ليطابق Block M1 المصحّح حرفياً: (1) `touchSlop` (`< 8px` → `tap`) أولاً، (2) سرعة الـ fling (`±500 px/s`) ثانياً مهما كانت المسافة، (3) نصف المسافة ثالثاً. وأُضيف في `tools/gesture_release.test.mjs` اختبار يثبت أن flick سريع للخلف **بعد تجاوز النصف** (`150 → 110 px`) يرجع إلى `0` واختبار الـ tap تحت الـ slop (`500` و `0.55` بلا تعديل). أُعيد فحص `adb devices -l`: فارغ → اختبار الإصبع الفعلي لا يزال `NOT_TESTED`. | `3e6d60f` |
| **G9** (مواءمة Block R1 المصحّح) | **done** | أُضيف حقل `r1Extras` وخيار `--strict-r1` الاختياري في `evals/check_review_format.mjs` للتحقق من ذكر مستويات الشدة الثلاثة (بما فيها `HIGH: none` إلخ) وسطر `Tells:` دون كسر السلوك الافتراضي لـ G9، مع اختبارات وحدة في `tools/review_format.test.mjs` (`6/6` نجحت). | `43cbf83` |
| **G4** (تحديث `docs/STATUS.md`) | **done** | حُدّث `docs/STATUS.md` ليعكس اكتمال العمل الميكانيكي لـ G1–G14 وبحث `EXIT_CURVE_RESEARCH.md` والقائمة الكاملة لعناصر `NOT_TESTED`. | `482f20d` |

---

## 3. مخرجات `node tools/check_repo.mjs` حرفياً (Verbatim) — الجولة الثانية

- بعد **Task 1** (`bc674cc`):
```text
ok: 73 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

- بعد **G14** (`c67336e`):
```text
ok: 73 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

- بعد **G8** (`3e6d60f`):
```text
ok: 73 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

- بعد **G9** (`43cbf83`):
```text
ok: 73 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

- بعد **G4** (`482f20d`):
```text
ok: 73 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

- الفحص النهائي بعد تحديث التقرير والاقتراحات (G13 قبل لصق S6):
```text
ok: 73 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

---

## 4. التحليل (Analysis) — الجولة الثانية

### ما الذي فاجأني؟
1. **إجماع الأنظمة السبعة ضد الانعكاس النقطي الحاد:** لم يستخدم أي نظام تصميم كبير انعكاساً نقطياً لمنحنى ease-out حاد لخروج العناصر. حتى Microsoft Fluent الذي يصف منحنياته بـ «extreme» يقطع `11.0%` عند منتصف المدة في `curveAccelerateMid` و `7.7%` في `curveAccelerateMax`، بينما مرشّحنا الحالي `(0.68, 0, 0.77, 0)` يقطع `3.4%` فقط عند المنتصف و `0.3%` فقط عند الربع الأول.
2. **تمييز «الخروج المؤقت» (Side panel / Drawer) في 4 من 5 أنظمة ذات منحنيات خروج:** لم تقتصر هذه القاعدة على Material 3 (`Exit temporarily` → `emphasized`) و Material 2 (`exit-temporary` → `sharp`) و IBM Carbon (استثناء side panel → `standard`)، بل ظهرت أيضاً عملياً في CSS tokens الخاصة بـ Atlassian (`--ds-panel-exit-*` و `--ds-sidenav-exit-*` تستخدم `cubic-bezier(0.25, 1, 0.5, 1)` أي `ease-out`، بينما `modal`/`popup`/`flag` تستخدم `in.practical`).
3. **تعارض ترقيم `D-26` قبل اللصق:** `docs/DECISIONS.md` يحتوي بالفعل على `D-26` (2026-12-09، عزل مجلدات eval)، لذا يحتاج `BLOCK D26` في `DESIGN_day24_improvements.md` إلى الترقيم `D-27` عند لصقه (سُجّل في `GEMINI_SUGGESTIONS.md` رقم 8).

### ما الذي فشل أو تعذّر؟
- **لا يوجد هاتف متصل (`adb devices -l` أعاد قائمة فارغة):** بقيت تسجيلات الجهاز في G2 (`operation-sheet.tsx` ≥ 3 s) و G6 (خروج `ease-in`) و G8 (اختبار الإصبع) في حالة `NOT_TESTED`.
- **صفحة `polaris.shopify.com/tokens/motion` تحوّلت إلى صفحة مراجع web components بلا أرقام:** تم الرجوع إلى المستودع الرسمي `Shopify/polaris-react-archive` (`polaris-tokens/src/themes/base/motion.ts` و `design/motion/*.mdx`) للحصول على الأرقام والاقتباسات الحرفية.
- **صفحات `m2.material.io` و `m3.material.io` تتطلب JavaScript:** تم فتحها مباشرةً عبر Playwright Chromium المحلي وقراءة نصها الحرفي بالإضافة إلى التحقق من مستودعات Google الرسمية (`material-components-web`, `material-web`, `androidx/compose/material3`).

### ماذا تُظهر الأرقام وماذا لا تُظهر؟
- **تُظهر الأرقام:** (أ) `cubic-bezier(0.4, 0, 1, 1)` موثّق فعلاً في Material 2 (`VERIFIED`)، بينما استبدلته Material 3 بـ `(0.3, 0, 0.8, 0.15)` و `(0.3, 0, 1, 1)`؛ (ب) `cubic-bezier(0.68, 0, 0.77, 0)` هو الأكثر تسطحاً عند الانطلاق بين كل المنحنيات الـ 13 المحسوبة؛ (ج) كل الاختبارات الميكانيكية الجديدة والقديمة (`regression` 12/12، `review_format` 6/6، `taste` 4/4، `slop_check` 7/7، `interrupt_probe` 10/10، `gesture_release` 1/1 في Chromium، `--lint` PASS) تمرّ بالكامل.
- **لا تُظهر الأرقام:** (أ) كيف يبدو `(0.68, 0, 0.77, 0)` مقابل `(0.4, 0, 1, 1)` أو `(0.3, 0, 0.8, 0.15)` على شاشة هاتف فعلية 60/120 Hz؛ (ب) نتائج المقارنة التنافسية المدفوعة (G5)؛ (ج) عدد كلمات `SKILL.md` الفعلي بعد لصق Block S6.

---

## 5. ما لم أفعله ولماذا (الجولة الثانية)

1. **لم أغيّر قيمة `--motion-ease-in` في أي ملف token أو عقد:** التزاماً بالتعليمات الصريحة؛ يوسف يقرر بعد قراءة `EXIT_CURVE_RESEARCH.md` وتسجيل جهاز فعلي.
2. **لم أبدأ تشغيل Benchmark المدفوع (G5):** بانتظار موافقة يوسف على التكلفة المقدّرة (~36 USD).
3. **لم أعدّل fixture المهمة 09 (`09-recorded-stutter`):** التزاماً بالتعليمات لأن ذلك يبطل المقارنة مع baseline Day 22.
4. **لم أعدّل جسم `skills/kinetia/SKILL.md` ولا نص أي ملف في `skills/kinetia/references/*.md` (بما فيها `sources.md`)، ولم ألصق كتل `DESIGN_day24_improvements.md` (بما فيها `D-27` / `S6`):** ملكية Claude/Cursor حسب القواعد الصارمة.
5. **لم أسجّل أي لقطة هاتف (G2 / G6 / G8 hardware):** `adb devices -l` بلا أجهزة متصلة.
6. **لم أطبّق الاقتراحات 7–9 في `GEMINI_SUGGESTIONS.md`، ولم أنفّذ `git push` أو `tag` أو `release` أو D-25، ولم ألمس Provenia أو Lumeni.**

---

# G15 — تحديث `--motion-ease-in` إلى منحنى Apple Core Animation `easeIn` (`2026-12-10`)

بناءً على قرار يوسف (G15)، تم استبدال منحنى الانعكاس المشتق `cubic-bezier(0.68, 0, 0.77, 0)` بمنحنى Apple Core Animation `CAMediaTimingFunctionName.easeIn` **`cubic-bezier(0.42, 0, 1, 1)`** (دون أي تعديل أو tuning للمنحنى، ودون لمس `SKILL.md` أو `references/*.md` أو Provenia/Lumeni):

- **ملفات الـ tokens الأربع:** حُدّثت القيمة في `skills/kinetia/assets/motion-tokens.css` (`--motion-ease-in`)، و `motion-tokens.ts` (`easeIn`)، و `motion-tokens.kt` (`doubleArrayOf(0.42, 0.0, 1.0, 1.0)` بأعداد عشرية كما في G14)، و `motion-tokens.dart` (`[0.42, 0, 1, 1]`).
- **اختبارات التطابق:** حُدّثت اختبارات `easeIn` و الأعداد العشرية في `tools/regression.test.mjs`؛ اجتازت الحزمة كاملة **`12/12`** (`node --test tools/regression.test.mjs`) بما في ذلك فشل التطابق عند تغيير أي لغة وفشل الأعداد الصحيحة في `.kt`، واجتاز `node tools/run_fixture_checks.mjs --lint`.
- **العقد والمقترح:** حُدّث `docs/CONTRACT.md` للإشارة إلى Apple Core Animation `easeIn` (`K85` في `docs/RESEARCH_LOG.md`، مطابق لـ Shopify Polaris `motion-ease-in`)، وحُدّث `docs/upstream/provenia-ease-in-token.md` لاقتراح `cubic-bezier(0.42, 0, 1, 1)` مع الاستشهاد بـ `EXIT_CURVE_RESEARCH.md` و `ease-in-curve-proof.md`.
- **جدول التقدّم:** استُبدل `evals/results/day24/ease-in-curve-proof.md` بجدول التقدّم للمنحنى الجديد مقابل `--motion-ease-out` (`25%: 9.3%`, `50%: 31.5%`, `75%: 62.2%`, `90%: 83.9%`؛ أُزيل ادّعاء الانعكاس النقطي).
- **المصادر والاعتمادات (D-22):** أُضيف المصدر **`S13 (K85): Apple Core Animation CAMediaTimingFunctionName.easeIn`** إلى `docs/RESEARCH_LOG.md` وأُضيف `Apple Core Animation` إلى `CREDITS.md` (مع تحديث سطر `Emil Kowalski`). لم يُعدَّل `skills/kinetia/references/sources.md` (يلصق Cursor الكتل لاحقاً).
- **تسجيل الخروج على جهاز فعلي:** **`NOT_TESTED`** (`adb devices -l` أعاد قائمة فارغة وقت تنفيذ G15).
- **مخرجات `node tools/check_repo.mjs` حرفياً:**
```text
ok: 73 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

---

# G2 (تحديث بعد توصيل الهاتف) — تسجيل ورقة العملية ≥ 3 ثوانٍ (`2026-12-10`)

- **الهاتف (`adb devices -l`):** `SERIAL_REDACTED` (`product:Pacman`, `model:A142`, `1084×2412`)، على **Expo Go 58.0.6 dev mode** يحمّل `<DAFTAR_DIR>\daftar-blind2` من Metro محلياً (port `8081`، مستودع Daftar نظيف ولم يُعدَّل).
- **اختبار `record_android.sh` كما هو:** تشغيل `skills/kinetia/scripts/record_android.sh <out> 976 2266` أعطى `SH_EXIT=0` ومدة `ffprobe = 0.521256 s` (أقل من 3 ثوانٍ ولا يُحتسب لأن السكربت ينقر النقطة `(976, 2266)` مرتين بفاصل 80 ms فقط ولا يغلق الورقة).
- **التسجيل الكامل لفتح وإغلاق `operation-sheet.tsx` (≥ 3 ثوانٍ):**
  - نُفّذ في جلسة `adb shell` واحدة (`screenrecord --time-limit 7`، فتح عند `(976, 2266)` بعد `0.5s`، إبقاء مفتوحاً `3.0s`، إغلاق بنقر الخلفية المعتمة `(540, 200)` عند `3.5s`).
  - الملفات المحفوظة في `evals/results/day24/`: `daftar-sheet.mp4` (`1,032,617` بايت)، `daftar-sheet.events.json` (`offset: UNVERIFIED`)، `report.json`، `sheet.png` (`1,265,085` بايت، 93 إطاراً)، `sheet.index.json`، و [daftar-sheet.md](daftar-sheet.md).
  - **مدة `ffprobe`:** **`3.561689 s`** (≥ 3 s).
  - **التحقق البصري في `sheet.png`:** الإطار 0 (الشاشة الرئيسية) ← الإطار 1 (صعود ورقة `Nouvelle opération`) ← الإطارات 2–90 (الورقة ظاهرة بالكامل في الإطار) ← الإطار 91 (نزول الورقة) ← الإطار 92 (عودة الشاشة الرئيسية).
  - **نتيجة المحلّل (`analyze_recording.mjs --sheet`، exit `0`):** `no freeze or stutter in window 450-3533 ms` (`capture_adequate: PASS`, `single_motion: SKIPPED` لفترة الثبات `2950 ms` بين الفتح والإغلاق، `still_runs: PASS`, `artifact_integrity: PASS`). في نافذتي الفتح (`450–517 ms`) والإغلاق (`3467–3533 ms`) منفصلتين: 5 إطارات نشطة و0 إطارات جامدة في كل منهما (`capture_adequate: SKIPPED` لقلة الإطارات < 8).
  - **تنبيه Expo Go dev mode:** هذا تسجيل dev mode وليس release build (يمكن أن يفسّر أي تقطّع، ولا يثبت وحده وجود jank حقيقي أو غيابه).
  - **`NOT_TESTED` صراحةً:** نسخة release APK، تشغيل `reduced-motion`، تشغيل `RTL`، ورقة الكمية (`quantity bottom sheet`)، المقاطعة منتصف الحركة (`--interrupt-at`)، وتسجيل خروج `--motion-ease-in` (G6/G15) وإصبع G8.
  - **ملاحظة خصوصية قبل أي push مستقبلي:** `daftar-sheet.mp4` و `sheet.png` يُظهران بيانات الدفتر على الشاشة (محفوظة محلياً فقط، لا push).

---

# الجولة الثالثة — Day 24: تحقيق قِصَر نافذة الحركة (Task A + Task B + Task C، 2026-12-10)

الفرع المحلي: `kinetia-2.0` (لا `push` ولا `tag` ولا `release` ولا D-25). مستودع Daftar (`<DAFTAR_DIR>\daftar-blind2`) بقي للقراءة فقط (`git status` نظيف تماماً)، لم تُعدَّل إعدادات الهاتف ولا جسم `SKILL.md` ولا نصوص `references/*.md` ولا `analyze_recording.mjs`، ولم يُلمَس Provenia أو Lumeni. التوثيق المفصّل: [daftar-sheet-investigation.md](daftar-sheet-investigation.md).

## 1. نتائج Task A — لماذا كانت نافذة الحركة 5 إطارات (~67 ms) فقط؟

1. **كود الفتح والإغلاق الفعلي في Daftar (قراءة فقط):**
   - `<DAFTAR_DIR>\daftar-blind2\src\components\v4\operation-sheet.tsx:34`: يستدعي `<Sheet visible={operation !== null} onClose={closeOperation} title={t('newOperation')}>`.
   - `<DAFTAR_DIR>\daftar-blind2\src\components\v4\primitives.tsx:109`: يبني `<Sheet>` عبر مكوّن React Native المدمج **`<Modal visible={visible} transparent animationType="slide" statusBarTranslucent onRequestClose={onClose}>`** مع خلفية معتمة تُغلقه عند النقر (`line 111`).
   - **هل يستخدم Kinetia tokens (`380 ms` أو `motionEase` أو `motionSprings`)؟** **لا.** لا توجد أي مدة أو easing أو spring في JS (ولا أي تطابق لـ `motion-ease-in`/`easeIn`/`motion-tokens`/`kinetia` في كل `src/`)، بل يعتمد كلياً على حركة `Modal` الأصلية في Android.
2. **معاملات سرعة الحركة على الهاتف `SERIAL_REDACTED` (لم تُعدَّل):**
   - `window_animation_scale` = **`0.5`** (ليست `1.0`!)
   - `transition_animation_scale` = **`0.5`** (ليست `1.0`!)
   - `animator_duration_scale` = **`0.5`** (ليست `1.0`!)
   - جميعها مضبوطة على **`0.5`**، مما يختصر مدة حركة الـ Modal الأصلية إلى النصف (~`108 ms` فتح / ~`114 ms` إغلاق).
3. **معدل تحديث الشاشة (`adb shell dumpsys display`) وإطارات التسجيل:**
   - الوضع النشط `mActiveModeId=2`: دقة `1084×2412`، معدل التحديث **`120.00001 Hz`** (`vsync=120.00001`, `renderFrameRate=120.00001`).
   - فحص `ffprobe -show_frames` على `daftar-sheet.mp4` أثبت أن الهاتف **لم يُسقط إطارات**: شُفِّر **`14` إطاراً متتالياً (~8.3 ms)** خلال الفتح (`0.4332–0.5409 s`) و **`15` إطاراً متتالياً (~8.3 ms)** خلال الإغلاق (`3.4388–3.5532 s`).
4. **كيف يحدّد `analyze_recording.mjs` نهاية نافذة الحركة وتأثير خفض العتبة:**
   - يقيّد `chooseFps()` (`analyze_recording.mjs:14,105-111`) معدل إعادة أخذ العينات بـ **`DEFAULTS.maxFps = 60`**، ما ينصّف إطارات شاشة 120 Hz إلى ~6 إطارات.
   - تُحدَّد النافذة (`lines 244-258`) حيث `activity[i] > 0.15 * percentile(above, 0.9)` (`DEFAULTS.motionThreshold = 0.15`)، ويشترط `capture_adequate` (`line 280`) أن يكون `windowFrames >= 8` (`DEFAULTS.minWindowFrames = 8`).
   - **القياس الفعلي لخفض `--motion-threshold` (قراءة فقط على `daftar-sheet.mp4` عند `60 fps`):** `0.15` → `5/5` إطارات (`SKIPPED`)؛ `0.05` → `6/5` (`SKIPPED`)؛ `0.01` → `6/6` (`SKIPPED`)؛ `0.001` → `6/6` (`SKIPPED`). خفض العتبة 150× يضيف إطاراً واحداً فقط ولا يبلغ `8`.
   - **قياس مرجعي عند `120 fps` (`--fps 120` بالعتبة الافتراضية `0.15`، قراءة فقط دون تعديل المحلّل):** الفتح `11` إطاراً (`442–525 ms`, `capture_adequate: PASS`, `still_runs: PASS`) والإغلاق `10` إطارات (`3458–3533 ms`, `PASS`).

## 2. جدول Task B — 5 محاولات تسجيل أكثف (فتح + ثبات ~0.6 s + إغلاق)

نفس الهاتف (`SERIAL_REDACTED`، `window_animation_scale=0.5`، `120 Hz`، Expo Go 58.0.6 dev mode) ونفس التسلسل (`sleep 0.4; tap 976 2266; sleep 0.6; tap 540 200; sleep 0.8`) مع تغيير معاملات `screenrecord` فقط، وبإعدادات المحلّل الافتراضية دون أي تعديل للعتبات:

| المحاولة | إعداد الالتقاط (`screenrecord --time-limit 4 ...`) | مدة `ffprobe` | الإطارات المشفّرة | نافذة الفتح (`--window`) | فتح: نشط / جامد / `capture_adequate` | نافذة الإغلاق (`--window`) | إغلاق: نشط / جامد / `capture_adequate` |
|---|---|---:|---:|---|---|---|---|
| **Take 1** | `default` (`1084×2412`) | `1.031 s` | `35` | `0.19-0.43` | `5` / `0` / `SKIPPED` (`290–357 ms`) | `0.84-1.03` | `6` / `0` / `SKIPPED` (`923–1007 ms`) |
| **Take 2** | `--bit-rate 12000000` (`1084×2412`) | `1.070 s` | `37` | `0.24-0.48` | `6` / `0` / `SKIPPED` (`323–407 ms`) | `0.89-1.07` | `5` / `0` / `SKIPPED` (`973–1040 ms`) |
| **Take 3** | `--size 540x1206` (`540×1206`) | `0.798 s` | `36` | `0.04-0.26` | `5` / `0` / `SKIPPED` (`123–190 ms`) | `0.62-0.80` | `5` / `0` / `SKIPPED` (`703–770 ms`) |
| **Take 4** | `--size 540x1206 --bit-rate 12000000` | `1.009 s` | `36` | `0.24-0.48` | `6` / `0` / `SKIPPED` (`323–407 ms`) | `0.84-1.01` | `4` / `0` / `SKIPPED` (`923–973 ms`) |
| **Take 5 (الأفضل → v2)** | **`--bit-rate 4000000` (`1084×2412`)** | **`1.080 s`** | **`37`** | **`0.27-0.51`** | **`7` / `0` / `SKIPPED` (`353–453 ms`)** | **`0.87-1.08`** | **`6` / `0` / `SKIPPED` (`953–1037 ms`)** |

- **لم تصل أي محاولة إلى 8 إطارات نشطة للنافذة الواحدة** عند إعدادات المحلّل الافتراضية (`maxFps = 60`, `motionThreshold = 0.15`). أفضل نتيجة هي **Take 5 (`7` فتح / `6` إغلاق، `0` إطارات جامدة داخل كل نافذة منفصلة)**.
- حُفظت Take 5 محلياً باسم `evals/results/day24/daftar-sheet-v2.mp4` مع `daftar-sheet-v2.events.json` و `report.json` و `sheet.png` (`42` إطاراً بـ `step=1`، تُظهر صعود الورقة ثم الثبات القصير المقصود ~0.5 s ثم النزول) و `sheet.index.json`. حُذفت فيديوهات Takes 1–4 من القرص مباشرةً (للخصوصية).
- تنبيه على `report.json` لكامل المقطع `v2`: خرج المحلّل بـ `1` (`still frames 28-56 (467-933 ms)`) لأن وقفة الثبات المقصودة بين الفتح والإغلاق (`517 ms`) أقل من `maxGapMs = 600 ms` فعدّها المحلّل توقفاً داخل حركة واحدة؛ في حين أن نافذتي الفتح والإغلاق منفصلتين تحتويان `0` إطارات جامدة. لا نزعم أن الـ jank حقيقي أو زائف.

## 3. Task C — خروج بمنحنى `--motion-ease-in` الجديد (`cubic-bezier(0.42, 0, 1, 1)`)

- الحالة: **`NOT_TESTED`**. السبب المتحقق منه: لا توجد أي شاشة في `<DAFTAR_DIR>\daftar-blind2\src` تستخدم `--motion-ease-in` أو `easeIn` أو Kinetia tokens (`0` نتائج بحث)، ومستودع Daftar للقراءة فقط ولا يجوز تعديله.
- أُضيف في [GEMINI_SUGGESTIONS.md](GEMINI_SUGGESTIONS.md) المقترح **#11** لبناء صفحة fixture مستقلة مصغّرة داخل مستودع Kinetia (`evals/fixtures/ease-in-exit.html`) بلا بيانات خاصة لتسجيل ومقارنة `--motion-ease-in` على الهاتف لاحقاً، إلى جانب المقترحين **#12** (`120 fps` في `analyze_recording.mjs` عند تسجيل شاشات 120 Hz) و **#13** (تسجيل معاملات سرعة Android ومعدل الشاشة في `record_android.sh`).

## 4. Commit Hashes ومخرجات `node tools/check_repo.mjs` حرفياً

| المهمة | Commit Hash | مخرجات `node tools/check_repo.mjs` حرفياً |
|---|---|---|
| **Task A** (`daftar-sheet-investigation.md`) | `13c71d9` | `ok: 74 markdown files, version 2.0.0` / `note: SKILL.md body 1095 words, description 698 chars` |
| **Task B** (5 takes + `daftar-sheet-v2.*`) | `9952eff` | `ok: 74 markdown files, version 2.0.0` / `note: SKILL.md body 1095 words, description 698 chars` |
| **Task C + Suggestions + Report** | *(commit هذه الجولة)* | `ok: 74 markdown files, version 2.0.0` / `note: SKILL.md body 1095 words, description 698 chars` |

## 5. ما لم أفعله ولماذا (الجولة الثالثة)

1. **لم أغيّر `window_animation_scale` أو `transition_animation_scale` أو `animator_duration_scale` على الهاتف (بقيت `0.5` كما هي):** التزاماً بتعليمات Task A.
2. **لم أعدّل `skills/kinetia/scripts/analyze_recording.mjs` ولم أضبط أي عتبة لتمرير `capture_adequate`:** اقترحت تحسين 120 Hz فقط في `GEMINI_SUGGESTIONS.md` (#12).
3. **لم أعدّل أو ألمس `<DAFTAR_DIR>\daftar-blind2` (`git status` نظيف)، ولم أختبر `--motion-ease-in` عليه (Task C = `NOT_TESTED`):** اقترحت fixture مستقلاً في Kinetia (#11).
4. **لم أحتفظ بفيديوهات Takes 1–4 على القرص (للخصوصية)، ولم أعدّل `SKILL.md` أو `references/*.md`، ولم أنفّذ `git push` أو `tag` أو `release` أو D-25، ولم ألمس Provenia أو Lumeni.**

---

# تنفيذ الاقتراحات 11 و 12 و 13 (`2026-12-10`)

الفرع المحلي: `kinetia-2.0` (لا `push` ولا `tag` ولا `release` ولا D-25). لم يُعدَّل جسم `skills/kinetia/SKILL.md` ولا نصوص `skills/kinetia/references/*.md` ولا Daftar أو Provenia أو Lumeni.

| البند | الحالة | ما تم تنفيذه ونتائج الاختبار | Commit Hash |
|---|---|---|---|
| **#11** (`evals/fixtures/ease-in-exit.html`) | **done** | أُنشئت صفحة fixture مستقلة خالية من البيانات الخاصة تربط `skills/kinetia/assets/motion-tokens.css` مباشرةً: دخول `--motion-duration-base` (`240 ms`) بـ `--motion-ease-out`، وخروج `--motion-duration-fast` (`150 ms`) بـ `--motion-ease-in` (`0.42, 0, 1, 1`) مع قائمة مقارنة M2 `(0.4, 0, 1, 1)` و M3 `(0.3, 0, 0.8, 0.15)`. أُضيفت إلى `tools/run_fixture_checks.mjs --lint` (`PASS`، 0 أخطاء/تحذيرات)، واجتازت `interrupt_probe.mjs` (`reduced-motion: PASS`, `interruption: PASS`, 3/3 جولات). التسجيل على الهاتف الفعلي لهذه الصفحة يبقى `NOT_TESTED` حتى يُطلب تشغيله. | `ded869c` |
| **#12** (`analyze_recording.mjs` — كشف 90/120 Hz) | **done** | أُضيف `highRefreshMaxFps: 120` (مع `--high-refresh-max-fps` و `parameterSnapshot`) ودالة `probeActiveFps()` التي تقرأ فواصل الحزم النشطة (`packet=pts_time`، `2–50 ms`) وتختار `120` أو `90 fps` تلقائياً فقط عندما تثبت الفواصل الوسيطة ذلك (`≤ 10 ms` / `≤ 13 ms`)، دون رفع تردد مقاطع 60 Hz أبداً. اجتازت `tools/analyze_recording.test.mjs` **`22/22`** (بما فيه اختبارا 120 fps و 60 fps). وعلى المقاطع الحقيقية بدون `--fps`: أعطى `daftar-sheet.mp4` تلقائياً `120 fps` (`11` فتح / `10` إغلاق، `capture_adequate: PASS`, `still_runs: PASS`) وأعطى `daftar-sheet-v2.mp4` تلقائياً `120 fps` (`12` فتح / `10` إغلاق، `PASS`). | `d7dd17b` |
| **#13** (`record_android.sh` — تسجيل scales و fps) | **done** | حُدّث `skills/kinetia/scripts/record_android.sh` لقراءة `window_animation_scale` و `transition_animation_scale` و `animator_duration_scale` و `display_fps` (`dumpsys display` مع fallback إلى `"unknown"`), وإصدار تحذير على `stderr` عند اختلاف أي scale عن `1.0`، وحفظ كائن `device` في `*.events.json` دون كسر الاستدعاء القديم ذي الـ 3 معاملات. أُضيفت اختبارات `tools/record_android.test.mjs` مع `adb` وهمي واجتازت **`3/3`**. | `2962372` |

- **مخرجات `node tools/check_repo.mjs` حرفياً بعد كل بند:**
```text
ok: 74 markdown files, version 2.0.0
note: SKILL.md body 1095 words, description 698 chars
```

---

# تسجيل وتحليل `ease-in-exit.html` على الهاتف الفعلي (`2026-12-10`)

- **الجهاز والبيئة:** الهاتف الفعلي `SERIAL_REDACTED` (`Pacman` / `A142`, `1084×2412`, `120.00001 Hz`) عبر Android Chrome مفتوحاً على `http://127.0.0.1:8088/evals/fixtures/ease-in-exit.html` (عبر `adb reverse tcp:8088 tcp:8088` وخادم محلي مؤقت أُوقف بعد التسجيل؛ انتقالات CSS في Chrome لا تتأثر بـ `window_animation_scale=0.5`؛ الصفحة بلا أي بيانات خاصة).
- **الملفات المحفوظة في `evals/results/day24/ease-in-exit/`:** `ease-in-exit-phone.mp4` (`1.432 s`، `63` إطاراً، `675,983` بايت)، `ease-in-exit-phone.events.json`، `report.json`، `enter-report.json`، `exit-report.json`، `sheet.png`، و `sheet.index.json`.
- **نتائج المحلّل (`analyze_recording.mjs` — كشف `120 fps` تلقائياً دون تعديل أي عتبة):**
  - **الخروج (`--window 1.10-1.40 --expect-ms 150`، `--motion-duration-fast 150ms` + `--motion-ease-in` `0.42, 0, 1, 1`):**
    - مخرج المحلّل (`exit 0`): `no freeze or stutter in window 1158-1283 ms`
    - `capture_adequate`: **`PASS`** (`analysisFps: 120`, **`windowFrames: 16`** إطاراً متتالياً بلا أي انقطاع)
    - `single_motion`: **`PASS`** (`longestGapMs: 8.33 ms` — خطوة إطار واحد فقط على 120 Hz)
    - `still_runs`: **`PASS`** (`runs: []`, `isolatedStillFrames: 0`)
    - `duration`: **`PASS`** (`settleMs: 108.3 ms` مقابل `expectMs: 150 ms`, `windowMs: 125 ms`)
    - منحنى النشاط المقاس في الإطارات (`1158→1217 ms`): `0.0166 → 0.0204 → 0.0257 → 0.0300 → 0.0348 → 0.0364 → 0.0389 → 0.0404` — تسارع واضح وسلس منذ الإطار الأول دون أي تجمّد ابتدائي، مؤكد بصرياً في الصفّين الأخيرين من `sheet.png`.
  - **الدخول (`--window 0.20-0.55 --expect-ms 240`، `--motion-duration-base 240ms` + `--motion-ease-out` `0.23, 1, 0.32, 1`):**
    - `capture_adequate`: **`PASS`** (`29` إطاراً على `120 fps`)، `single_motion`: **`PASS`**، `duration`: **`PASS`** (`settleMs: 141.7 ms` مقابل `expectMs: 240 ms`)، `still_runs`: **`FAIL`** (`frames 31-34`, `458-483 ms`, `33.3 ms` في الذيل التقاربي البطيء لـ `ease-out` قبل آخر إطار استقرار `492 ms`).
- **ما يبقى `NOT_TESTED`:** خروج Reanimated أصلي (native) على الهاتف، `reduced-motion` على الهاتف، والمقاطعة منتصف الحركة على الهاتف.
