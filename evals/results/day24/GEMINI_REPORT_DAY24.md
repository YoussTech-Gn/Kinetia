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
