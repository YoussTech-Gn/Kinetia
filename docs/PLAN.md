<!-- Faithful copy of the source-of-truth build plan: https://claude.ai/artifact/Vdiosfu35WTj8dVn8zt9Gj (copied 2026-12-03, rev 13). Do not edit the plan body here; record deviations in docs/DECISIONS.md and progress in docs/STATUS.md. -->

# Kinetia: خطة البناء الكاملة من الألف إلى الياء

2026-12-03 · @Youssef

هذه الخطة تبني Kinetia v1.0.0 في 12 يوم عمل، وتطبّق كل التصحيحات من [تقرير التحليل](https://claude.ai/artifact/99DJ26aD1Sc589zeHyyMMP). كل ملف مذكور هنا له هدف ومحتوى وفحص قبول. اقرأ الأقسام بالترتيب، ثم اعمل من الجدول اليومي.

## 1. الهوية

**Kinetia** (من اليونانية kinesis = حركة) هي الـ skill الثالثة في عائلة YoussTech: Provenia تصمّم، Lumeni تراجع، Kinetia تحرّك وتثبت. الاسم صالح حسب قواعد Agent Skills: أحرف صغيرة، أقل من 64 حرفاً، بدون كلمة محجوزة.

**الجملة الواحدة:** Kinetia تقرر هل يجب أن يتحرك شيء، ثم تبني الحركة، ثم تثبت أنها لا تنكسر عند المقاطعة ومع reduced-motion وفي RTL.

### الـ frontmatter النهائي (مسودة تُحسّن في اليوم 4)

```yaml
---
name: kinetia
description: Designs, implements, and verifies interface motion for websites and web apps (CSS, Tailwind v4, React, Next.js, Motion, GSAP) and React Native or Expo apps (Reanimated 4, Gesture Handler). Use when adding, tuning, debugging, or reviewing animations, transitions, springs, gestures, scroll effects, or reduced-motion and RTL motion behavior, including deciding that no animation is better. Not for visual redesigns, design systems, or layouts with no motion question (use Provenia), and not for full UX or accessibility audits (use Lumeni).
license: MIT
metadata:
  version: "1.0.0"
---
```

لماذا هكذا: بضمير الغائب (توصية Anthropic)، يقول "ماذا" ثم "متى"، يذكر الكلمات التي يكتبها الناس فعلاً (animation, transition, spring)، ويحدد الحدود مع الأختين بالاسم. الطول نحو 560 حرفاً من أصل 1,024.

| Kinetia تفعل | Kinetia لا تفعل |
|---|---|
| تقرر بوجود حركة أو عدمها، وتبرر القرار | لا تختار الألوان والخطوط والتخطيط (Provenia) |
| تكتب Motion Spec Record لكل حركة | لا تصدر تقرير UX أو WCAG شامل (Lumeni) |
| تنفّذ بمكتبات المشروع الموجودة | لا تثبّت مكتبة جديدة بدون إذن |
| تشغّل linter + interrupt_probe وتكتب حالة كل فحص | لا تدّعي "مُتحقق" بدون تشغيل حقيقي |
| ويب + React Native/Expo | لا SwiftUI أو Compose الأصليين في v1 |

## 2. هيكل الـ repo

القرار: نتبع شكل **Provenia** (`skills/<name>/`) وليس شكل Lumeni (SKILL.md في الجذر). السبب: كل ما يحتاجه الـ agent (المراجع، السكربتات، الإعدادات) يعيش داخل مجلد واحد يُنسخ كما هو، وما يحتاجه المطوّر فقط (evals، CI) يبقى خارجه. وهذا يجعل التثبيت بـ `--path skills/kinetia` يعمل كما يعمل مع Provenia.

```text
kinetia/                                  # GitHub: YoussTech-Gn/kinetia
├── skills/kinetia/                      # ← هذا المجلد فقط هو الـ skill
│   ├── SKILL.md                         # ≤ 1,200 كلمة: اكتشف ← قرر ← صِف ← نفّذ ← أثبت
│   ├── references/
│   │   ├── web.md                       # Baseline المصحح، Tailwind v4، Motion، GSAP، ViewTransition
│   │   ├── mobile.md                    # Expo/RN، Reanimated 4، Gesture Handler، RTL
│   │   ├── tokens.md                    # عقد الـ tokens: نسخة CSS + نسخة TS
│   │   ├── physics.md                   # pivot، springs ζ، stagger، ميزانية الإطارات
│   │   ├── diagnose.md                  # جدول التشخيص + أمثلة قبل/بعد
│   │   ├── spec-record.md               # قالب Motion Spec Record + مثال زر الحفظ
│   │   └── sources.md                   # كل مصدر بمعرّف (K01…) وتاريخ تحقق
│   ├── scripts/
│   │   ├── interrupt_probe.mjs          # الأداة المميزة (Playwright)
│   │   └── package.json                 # playwright كـ devDependency اختياري
│   └── assets/
│       ├── stylelint-kinetia.config.mjs # يُنسخ لمشروع المستخدم
│       ├── motion-tokens.css            # قالب جاهز
│       └── motion-tokens.ts             # قالب جاهز لـ Expo
├── evals/
│   ├── triggers.json                    # 20 طلباً + train/validation
│   ├── tasks/                           # 5 مهام حقيقية + baseline/ + with-skill/
│   ├── fixtures/{bad-motion,good-motion}.html
│   └── results/README.md
├── tools/
│   ├── check_repo.mjs                   # منسوخ من Lumeni + فحوص Kinetia
│   └── interrupt_probe.test.mjs         # اختبار المنطق بدون متصفح
├── docs/
│   ├── CONTRACT.md                      # العقد مع Provenia و Lumeni
│   ├── RESEARCH_LOG.md                  # ماذا تحققنا منه ومتى
│   └── SHARING.md                       # مسودات الإعلان (نفس أسلوب Provenia)
├── examples/                            # 3 طلبات جاهزة للنسخ
├── .github/workflows/ci.yml
├── README.md  AGENTS.md  CHANGELOG.md  LICENSE (MIT)  llms.txt  CITATION.cff
```

عدد الملفات التي يحملها الـ agent: 13. الـ agent يقرأ SKILL.md دائماً، ويفتح ملف مرجع واحد أو اثنين فقط حسب المهمة (مثلاً مشروع Expo ← `mobile.md` + `tokens.md`). كل المراجع على عمق مستوى واحد من SKILL.md، كما توصي إرشادات Anthropic.

## 3. محتوى كل ملف

### SKILL.md: 7 أقسام في أقل من 1,200 كلمة

| # | القسم | ما يقوله للـ agent | ميزانية الكلمات |
|---|---|---|---|
| 0 | المقدمة | جملتان: الهدف، وأن "لا حركة" قرار مشروع | 60 |
| 1 | اكتشف | اقرأ `package.json` و`app.json`: ويب أم Expo؟ Tailwind؟ Motion؟ GSAP؟ إصدار Expo SDK؟ هل توجد tokens من Provenia؟ ثم افتح المرجع المناسب فقط | 150 |
| 2 | قرر | 3 أسئلة: كم مرة يحدث الفعل؟ ما العلاقة المكانية التي ستضيع بدون حركة؟ هل التغيير الفوري أوضح؟ + المبادئ الأربعة (Origin، Continuity، Momentum، Interruptibility) | 200 |
| 3 | صِف | املأ Motion Spec Record (رابط لـ `spec-record.md`) قبل كتابة الكود | 120 |
| 4 | نفّذ | استخدم tokens العقد، والمكتبة الموجودة، وجدول "الحاجة ← الأداة" (CSS transition، WAAPI، Motion، GSAP، Reanimated CSS، withSpring) | 250 |
| 5 | القواعد | 3 حظر حقيقي + 3 إعدادات افتراضية (تفاصيلها في القسم 5 من هذه الخطة) | 200 |
| 6 | أثبت | شغّل linter ← interrupt_probe ← playwright-cli أو chrome-devtools-mcp للـ trace؛ للموبايل checklist المحاكي. اكتب لكل فحص VERIFIED / PARTIAL / NOT_TESTED (نفس مصطلحات Provenia) | 180 |

المجموع نحو 1,160 كلمة. الـ Disney principles والمعادلات لا تدخل SKILL.md أبداً، مكانها المراجع.

### ملفات المراجع

- **`web.md`**: جدول Baseline المصحح (كل سطر: الحالة، المصدر، تاريخ التحقق، البديل)، ونماذج جاهزة: dialog/popover بـ `@starting-style`، accordion بـ `grid-template-rows: 0fr → 1fr`، progress بـ `animation-timeline`. ثم Tailwind v4 (`starting:`، `tw-animate-css`)، Motion (`LazyMotion` + `m`: من 43KB إلى ~5KB)، GSAP (`useGSAP`، `gsap.matchMedia()` للـ reduced-motion، سطر الترخيص)، React 19.3 `<ViewTransition>` (stable) مع تحذير Next.js experimental.
- **`mobile.md`**: فحص البيئة (Expo SDK ≥ 55 أو RN ≥ 0.82 = New Architecture دائماً)، إعداد `react-native-worklets/plugin`، متى CSS transitions في Reanimated ومتى `withSpring` + Gesture Handler، `cubicBezier()` بدل النص، springs بـ damping/stiffness/mass بدون خلط مع duration، `useReducedMotion()`، `I18nManager.isRTL`، وchecklist المحاكي (8 بنود: ضغط سريع، سحب وإفلات، مقاطعة، ضغطتان متتاليتان، reduce motion، RTL، دوران، تسجيل شاشة).
- **`physics.md`**: معادلة الـ pivot، جدول ζ (0.5 / 0.7 / 0.8 / 1.0 مع التجاوز)، معادلة الـ stagger، ميزانية الإطار (16.67 / 11.11 / 8.33ms). منقول من تقرير البحث الأول فصل 3.
- **`diagnose.md`**: جدول الأعراض الستة (bounce زائد، fade عشوائي...) + بروتوكول المراجعة: سجّل، اعكس في المنتصف، كرّر بسرعة، غيّر الحجم، فعّل reduced-motion.
- **`spec-record.md`**: القالب (انظر أدناه) + مثال زر الحفظ الكامل من تقرير البحث فصل 9.
- **`sources.md`**: جدول `| K01 | العنوان | الرابط | تاريخ التحقق |`. أي رقم في المراجع يشير إلى [K..]، و`check_repo.mjs` يفشل إذا وُجد معرّف غير معرّف (نفس منطق Lumeni).

### قالب Motion Spec Record

```text
Motion: <اسم الحركة>            Decision: animate | still | reduce
Trigger: <الفعل>  Frequency: <rare | often | constant>
From → To: <الحالة الأولى> → <الحالة الأخيرة>   Pivot: <origin>
Timing: <token> + <ease token | spring preset>
Interrupt: <ماذا يحدث لو عكس المستخدم في المنتصف>
Reduced: <البديل الساكن أو crossfade>   Direction: <مرآة في RTL؟ نعم/لا + السبب>
Verified: lint=<..> probe=<..> rtl=<..> reduced=<..>  (VERIFIED | PARTIAL | NOT_TESTED)
```

### scripts/interrupt_probe.mjs

- **الأمر:** `node interrupt_probe.mjs --url <url|file> --trigger <sel> --target <sel> [--close <sel>] [--interrupt-ms 80] [--rtl] [--runs 3] [--out result.json]`
- **الفحص 1 (reduced-motion):** مع `emulateMedia({ reducedMotion: 'reduce' })`، اضغط الـ trigger، انتظر 500ms، الهدف يجب أن يكون opacity ≥ 0.99 وvisible وداخل الشاشة.
- **الفحص 2 (anti-teleport):** سجّل `getBoundingClientRect()` في كل إطار، افتح عند 0، أغلق عند 80ms. فشل إذا قفز إطار أكثر من max(2 × v_max × Δt، 24px) خلال 50ms، أو وصل للنهاية قبل الانعكاس.
- **الفحص 3 (الاتجاه، مع****`--rtl`****):** شغّل الفحص 2 مع `dir=rtl` وتأكد أن إشارة الحركة الأفقية انعكست.
- **الثبات:** كل فحص `--runs 3`، الفشل = 2 من 3.
- **المخرج:** JSON بنفس شكل `dom_probe.mjs` في Lumeni: `{ tool, version, url, checks: [{ id, status, evidence }], limits: [...] }`. هذا يجعل ربط Lumeni لاحقاً سهلاً دون عمل الآن.
- **الحجم المتوقع:** 120–180 سطراً. الدوال الحسابية (العتبة، القفزة) تُصدّر منفصلة لتُختبر بدون متصفح.

### assets/stylelint-kinetia.config.mjs

| القاعدة | الأداة | تمسك |
|---|---|---|
| منع `transition: all` و`transition-property: all` | `declaration-property-value-disallowed-list` (core) | الخطأ 1 |
| حركة خصائص layout | [`stylelint-high-performance-animation`](https://www.npmjs.com/package/stylelint-high-performance-animation) | width/top/margin في transition |
| خصائص غير logical (left/right) | [`stylelint-plugin-logical-css`](https://npmjs.org/package/stylelint-plugin-logical-css) | أخطاء RTL |
| غياب `prefers-reduced-motion` | [`@double-great/stylelint-a11y`](https://cdn.jsdelivr.net/npm/@double-great/stylelint-a11y@3.5.0/README.md) | animation بدون بديل |
| `animation` بعد `animation-timeline` | `declaration-block-no-shorthand-property-overrides` (core) | تحقق في اليوم 8 أنها تعرف هذا الزوج |

كل إضافة تُثبّت بإصدار محدد (pinned) وتُختبر على الـ fixture قبل اعتمادها. إذا فشلت إضافة مع Stylelint 16، تُحذف ويبقى الـ probe هو الحارس.

### tools/check_repo.mjs

نسخة Lumeni (الروابط، الـ anchors، معرّفات المصادر، frontmatter، CHANGELOG) + 4 فحوص جديدة: SKILL.md ≤ 1,200 كلمة، description ≤ 1,024 حرفاً، **القيم في****`motion-tokens.css`****و****`motion-tokens.ts`****متطابقة** (هذا يغني عن `check_tokens_parity.mjs` المنفصل)، وكل سطر في جدول Baseline له تاريخ تحقق.

## 4. عقد الـ tokens المشترك

القاعدة: **Kinetia تتبع أرقام Provenia المنشورة، ولا تخترع أرقاماً جديدة.** المنحنيان مأخوذان من Provenia C2 حرفياً، وكل مدة تقع داخل نطاقات Provenia. لاحظ أن مدة press تغيرت من 70ms (الـ spec) إلى 90ms، لأن 70 تقع خارج نطاق Provenia (80–150ms). هذا اقتراحي، ولك أن تغيّره في اليوم 1، المهم أن يكون الرقم واحداً في الـ repos الثلاثة.

### الويب: assets/motion-tokens.css

```css
:root {
  --motion-duration-press: 90ms;   /* Provenia micro-feedback 80–150 */
  --motion-duration-fast: 150ms;
  --motion-duration-base: 240ms;   /* Provenia small transitions 180–260 */
  --motion-duration-slow: 380ms;   /* Provenia sheets/screens 300–450 */
  --motion-stagger-step: 30ms;     /* Provenia sibling offsets 30–60 */
  --motion-stagger-cap: 500ms;     /* budget, ليس حظراً */
  --motion-ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --motion-ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
  --motion-travel: 1;              /* 0 مع reduced motion: لا تنقّل، الـ fade يبقى */
  --motion-dir: 1;
}
[dir="rtl"] { --motion-dir: -1; }
[dir="ltr"] { --motion-dir: 1; }   /* يصلح حالة ltr داخل rtl */

@media (prefers-reduced-motion: reduce) {
  :root { --motion-travel: 0; --motion-stagger-step: 0ms; }
}

/* الاستخدام: drawer من جهة inline-end */
.drawer {
  transform: translateX(calc(100% * var(--motion-dir) * var(--motion-travel)));
  opacity: 0;
  visibility: hidden;   /* إلزامي: انظر الفخ أدناه */
  transition: transform var(--motion-duration-slow) var(--motion-ease-out),
              opacity var(--motion-duration-fast) linear,
              visibility 0s linear var(--motion-duration-slow);
}
.drawer.is-open {
  transform: none;
  opacity: 1;
  visibility: visible;
  transition-delay: 0s;
}
```

**فخ اكتشفته وأنا أكتب هذا المثال:** لو كان الدرج مخفياً فقط بـ `translateX(100%)`، فمع reduced motion تصبح المسافة 0 ويظهر الدرج المغلق فوق الصفحة. لذلك الحالة المغلقة مخفية أيضاً بـ `opacity` و`visibility`. هذا الفخ يصبح الخطأ رقم 7 في `bad-motion.html`، وقاعدة في SKILL.md: "لا تخفِ عنصراً بالـ transform وحده".

**السر الهندسي هنا:** بدل جعل كل المدد 1ms، نضرب **المسافة** في `--motion-travel`. مع reduced motion تصبح المسافة 0 فلا يتحرك شيء في المكان، لكن الـ fade يبقى ويبقى `transitionend` يُطلق طبيعياً. هذا هو المعنى الحقيقي لـ "reduce".

Tailwind v4: اربط المنحنيات في `@theme` تحت namespace `--ease-*`، واستخدم المدد عبر متغيرات CSS. الصيغة الدقيقة تُختبر في اليوم 6 على مشروع Tailwind حقيقي قبل كتابتها في المرجع.

### الموبايل: assets/motion-tokens.ts

```ts
import { I18nManager } from 'react-native';
import { cubicBezier } from 'react-native-reanimated';

export const motionDir = I18nManager.isRTL ? -1 : 1;

export const motionDurations = {
  press: 90, fast: 150, base: 240, slow: 380,
  staggerStep: 30, staggerCap: 500,
} as const;

export const motionEase = {
  out: cubicBezier(0.23, 1, 0.32, 1),       // لا نص 'cubic-bezier(...)'
  inOut: cubicBezier(0.77, 0, 0.175, 1),
};

// ζ = damping / (2√(stiffness × mass)); لا تخلط مع duration/dampingRatio
export const motionSprings = {
  ui:         { damping: 32, stiffness: 400, mass: 1 }, // ζ 0.80، تجاوز 1.5%
  snappy:     { damping: 40, stiffness: 400, mass: 1 }, // ζ 1.00، بلا تجاوز
  expressive: { damping: 28, stiffness: 400, mass: 1 }, // ζ 0.70، تجاوز 4.6%
} as const;
```

ملاحظة: `I18nManager.isRTL` تُقرأ مرة عند تحميل الملف، وهذا كافٍ لأن React Native يتطلب إعادة تشغيل التطبيق عند تغيير الاتجاه. `check_repo.mjs` يقارن الأرقام بين الملفين في كل commit.

## 5. التصحيحات المطبّقة

كل صف هنا جاء من تحقق في [تقرير التحليل](https://claude.ai/artifact/99DJ26aD1Sc589zeHyyMMP)، وأين يُطبّق في Kinetia.

| الـ spec قالت | Kinetia تفعل | أين |
|---|---|---|
| Provenia تملك `tokens.css` | عقد أسماء tokens + أرقام Provenia C2 | `docs/CONTRACT.md`، `assets/` |
| منحنى 0.22/1/0.36/1 | منحنى Provenia 0.23/1/0.32/1 | `motion-tokens.*` |
| press = 70ms | 90ms (داخل نطاق Provenia) | `motion-tokens.*` |
| reduced = 1ms لكل شيء | `--motion-travel: 0` + fade + قاعدة لكل مكتبة JS | `motion-tokens.css`، `web.md` |
| `[dir="rtl"]` فقط | قاعدتا rtl و ltr للاتجاه المتداخل | `motion-tokens.css`، fixture |
| `transition-behavior` = Limited | "Baseline 2024 للخاصية، لكن `overlay` غير مدعوم في كل مكان": استخدمها مع بديل يغلق بنظافة | `web.md` |
| `<ViewTransition>` تجريبي | stable في React 19.3، experimental في Next.js | `web.md` |
| Reanimated string `'cubic-bezier(...)'` | `cubicBezier()` | `motion-tokens.ts`، `mobile.md` |
| الرجوع لـ Reanimated 3 | "مشروع Legacy؟ أخبر ولا ترقِّ بدون إذن" (سطر واحد) | `mobile.md` |
| `stylelint-a11y` + `stylelint-use-logical-spec` | `@double-great/stylelint-a11y` + `stylelint-plugin-logical-css` | `stylelint-kinetia.config.mjs` |
| Biome + Stylelint | Stylelint فقط في v1 | — |
| GSAP "مجانية" | + سطر: ترخيص Webflow، ليس MIT | `web.md` |
| 5 hard bans | 3 حظر + 3 إعدادات افتراضية (أدناه) | SKILL.md قسم 5 |
| probe ~50 سطراً | 120–180 سطراً + اختبار منطق + 3 تشغيلات | `scripts/`، `tools/` |
| 24 trigger tests | 20 trigger (60/40) + 5 مهام مع/بدون | `evals/` |
| `check_tokens_parity.mjs` | فحص داخل `check_repo.mjs` | `tools/` |

### القواعد النهائية في SKILL.md

**حظر حقيقي (لا استثناء):**

1. لا `transition: all` ولا `transition-all` في Tailwind.
2. لا عنصر يبقى مخفياً أو غير قابل للوصول تحت reduced motion، ولا عنصر مغلق يظهر بسببها.
3. لا حركة أفقية بدون مرآة RTL (`--motion-dir` أو `I18nManager.isRTL`)، إلا ما استثنته Provenia (شعارات، خرائط، أزرار الميديا).

**إعدادات افتراضية (تجاوزها مسموح بسبب مكتوب في الـ Spec Record):**

1. الـ stagger الكلي ≤ 500ms: `gap ≤ (500 − مدة العنصر) ÷ (العدد − 1)`.
2. حرك `transform` و`opacity`؛ للارتفاع استخدم `grid-template-rows` أو `interpolate-size` داخل `@supports`.
3. الأفعال المتكررة (كتابة، تنقل باللوحة) ≤ 150ms أو بدون حركة.

## 6. التعايش مع Provenia و Lumeni

المبدأ: **Provenia تقرر الشخصية، Kinetia تنفّذ وتثبت الحركة، Lumeni تراجع التجربة كلها.** إذا كان الطلب يحوي سؤالاً عن الحركة تحديداً، فهو لـ Kinetia.

### جدول توجيه الطلبات (يصبح جزءاً من evals)

| الطلب | الـ skill | السبب |
|---|---|---|
| "الـ drawer يقفز عندما أغلقه بسرعة" | Kinetia | مقاطعة حركة |
| "أضف spring للـ bottom sheet في Expo" | Kinetia | فيزياء إيماءة |
| "هل يجب أن تتحرك هذه القائمة؟" | Kinetia | قرار stillness |
| "أعد تصميم صفحة الهبوط من هذه المراجع" | Provenia | تصميم بصري |
| "ابنِ design system للـ dashboard" | Provenia | حتى لو فيه motion tokens |
| "حسّن ألوان الـ modal" | Provenia | near-miss: كلمة modal ليست حركة |
| "راجع صفحة الدفع من ناحية UX" | Lumeni | مراجعة شاملة |
| "هل الصفحة تحترم reduce motion؟" | Lumeni | جزء من تدقيق إمكانية الوصول؛ Lumeni يمكن أن تقترح استدعاء Kinetia للإصلاح |

الحالة المشتركة الأشهر: Provenia تبني صفحة وفيها حركة. هنا تتبع Provenia قسم C2 كما هو، وإذا كانت Kinetia مثبتة تستطيع أن تشغّل خطوة "أثبت" على النتيجة. لا تعتمد Provenia على Kinetia أبداً، لأن Provenia ملف واحد مستقل بالتصميم.

### التعديلات على الـ repos الأخرى (صغيرة عمداً)

- [ ] **Provenia** (PR واحد، اليوم 1): سطر في C2: "للتنفيذ والتحقق المفصل من الحركة (المقاطعة، springs، Reanimated) استخدم Kinetia إن كانت متاحة"، وإضافة حالتين لـ "Should not load" في `evals/triggers.md`: "الـ drawer يقفز عند الإغلاق" و"ضبط spring الـ bottom sheet". بدون تغيير الـ description في v1 لتجنب كسر ما يعمل.
- [ ] **Lumeni** (PR واحد، اليوم 12): سطر في `references/tooling.md`: "لفحص المقاطعة استخدم `interrupt_probe.mjs` من Kinetia إن كان متاحاً". الدمج الآلي للـ JSON مؤجل إلى v1.1.

### docs/CONTRACT.md (محتواه)

جدول الملكية (من يملك ماذا)، أسماء الـ tokens وقيمها مع مصدرها في Provenia C2، مصطلحات الحالة المشتركة (VERIFIED / PARTIAL / NOT_TESTED)، وشكل JSON المشترك مع `dom_probe.mjs`. قاعدة التغيير: أي تغيير في رقم مشترك يتم في Provenia أولاً ثم ينعكس في Kinetia مع سطر في CHANGELOG الاثنين.

## 7. الاختبارات: 4 طبقات

كل طبقة تجيب على سؤال مختلف. لو اكتفيت بواحدة ستظن أن الـ skill تعمل وهي لا تعمل.

| الطبقة | السؤال | الملف | شرط النجاح |
|---|---|---|---|
| 1. Triggers | هل تُفعّل Kinetia في الوقت الصحيح فقط؟ | `evals/triggers.json` | ≥ 90% على validation، و 0 تفعيل على طلبات Provenia/Lumeni الواضحة |
| 2. مهام حقيقية | هل الحركة أفضل من بدون الـ skill؟ | `evals/tasks/` | أفضل من خط الأساس في 4 من 5 |
| 3. Fixtures | هل تمسك الأدوات الأخطاء؟ | `evals/fixtures/` | bad يفشل في 7/7، good ينجح LTR + RTL |
| 4. المستودع | هل الـ repo نفسه سليم؟ | `tools/check_repo.mjs` + CI | exit 0 في كل push |

### الطبقة 1: triggers.json

20 طلباً: 10 يجب أن تُفعّل (نصفها بالعربية، نصفها ويب ونصفها Expo)، و10 لا (منها 5 near-miss من جدول التوجيه). 12 للتدريب و 8 للتحقق، وكل طلب 3 مرات. الشكل:

```json
{ "id": "t07", "split": "validation", "expect": "trigger",
  "prompt": "الـ bottom sheet في تطبيقي يرجع بشكل غريب بعد السحب، Expo SDK 55" }
```

بعد الإصدار: 5 طلبات جديدة لم تُستخدم أبداً (نصيحة agentskills.io).

### الطبقة 2: المهام الخمس

1. **Dropdown** في React + Tailwind v4: يفتح من حافة الزر حتى عند الانقلاب للأعلى.
2. **Drawer** بـ CSS فقط: قابل للمقاطعة، RTL، reduced motion.
3. **Toasts** متتالية: stagger ضمن الميزانية.
4. **زر حفظ** (مثال تقرير البحث): ضغطتان سريعتان + فشل الحفظ.
5. **Bottom sheet** في Expo: سحب، إفلات مع سرعة، إمساك ثانٍ.

التقييم لكل مهمة (نعم/لا)، لا ذوق شخصي: هل ينجح الـ linter؟ هل ينجح الـ probe؟ هل كُتب Spec Record؟ هل RTL صحيح؟ هل استُخدمت مكتبة المشروع بدل إضافة جديدة؟ المهمة "أفضل" إذا نجحت في أسئلة أكثر من نسخة خط الأساس.

### الطبقة 3: الأخطاء السبعة في bad-motion.html

| # | الخطأ | يمسكه |
|---|---|---|
| 1 | `transition: all` | Stylelint |
| 2 | drawer بـ `@keyframes` منفصلة للفتح والإغلاق (يقفز عند المقاطعة) | probe: anti-teleport |
| 3 | عنصر reveal يبقى opacity 0 مع reduced motion | probe: reduced |
| 4 | `translateX` بدون `--motion-dir` | probe: `--rtl` |
| 5 | `animation-timeline` قبل `animation` | Stylelint (أو probe إذا لم تمسكه القاعدة) |
| 6 | `dir="ltr"` داخل صفحة rtl يرث `-1` | probe: `--rtl` على العنصر الداخلي |
| 7 | درج مغلق مخفي بـ transform فقط يظهر مع reduced motion | probe: reduced (المغلق يجب أن يكون غير مرئي) |

### الطبقة 4: .github/workflows/ci.yml

نسخة من CI الخاص بـ Lumeni (Node 22) + 3 خطوات: `npx stylelint` على الـ fixtures (يجب أن يفشل على bad وينجح على good)، `node --test tools/interrupt_probe.test.mjs`، ثم تثبيت Chromium وتشغيل الـ probe على الـ fixtures. الفحص المعكوس مهم: CI يفشل إذا **نجح** bad-motion.html، لأن هذا يعني أن الأدوات توقفت عن العمل.

## 8. الجدول يوماً بيوم

12 يوم عمل، نحو 4–5 ساعات مركّزة يومياً مع agent. لا تنتقل لليوم التالي قبل أن ينجح "فحص نهاية اليوم". المراحل نفس خارطة الطريق في تقرير التحليل.

### المرحلة 0: العقد

**اليوم 1: العقد مع Provenia**

- [ ] أنشئ repo `YoussTech-Gn/kinetia` (MIT) بالهيكل الفارغ من القسم 2
- [ ] اكتب `docs/CONTRACT.md` وثبّت الأرقام (القسم 4)
- [ ] اكتب `assets/motion-tokens.css` و`.ts`
- [ ] افتح PR على Provenia (سطر C2 + حالتان في triggers)

فحص نهاية اليوم: المنحنيان والمدد في CONTRACT.md تطابق Provenia C2 حرفياً.

### المرحلة 1: الاختبارات أولاً

**اليوم 2: الـ evals وخط الأساس**

- [ ] اكتب `evals/triggers.json` (20 طلباً، 12/8)
- [ ] اكتب المهام الخمس في `evals/tasks/` مع مشروع صغير لكل منها
- [ ] شغّل المهام بدون الـ skill، واحفظ النتائج في `evals/tasks/baseline/`

فحص نهاية اليوم: لكل مهمة نتيجة خط أساس مكتوبة (ماذا نجح وماذا فشل).

### المرحلة 2: الهيكل و SKILL.md

**اليوم 3: أدوات المستودع**

- [ ] انسخ `check_repo.mjs` و `ci.yml` من Lumeni وأضف الفحوص الأربعة الجديدة
- [ ] README أولي، AGENTS.md، CHANGELOG (0.1.0)، LICENSE

فحص نهاية اليوم: CI أخضر على GitHub.

**اليوم 4: SKILL.md**

- [ ] اكتب الأقسام السبعة (القسم 3)
- [ ] حسّن الـ description حتى 5 دورات على مجموعة التدريب، واختر الأفضل على validation

فحص نهاية اليوم: ≤ 1,200 كلمة، ≥ 90% validation.

### المرحلة 3: المراجع

**اليوم 5:** `sources.md` (أعد فتح كل مصدر وسجّل التاريخ) + `physics.md` + `spec-record.md`. فحص: كل معرّف K.. مستخدم ومعرّف.

**اليوم 6:** `web.md` مع تجربة كل نموذج CSS في Chrome وFirefox وSafari (أو WebKit في Playwright)، وصيغة Tailwind v4 على مشروع حقيقي. فحص: كل نموذج عمل في 3 محركات أو له بديل مكتوب.

**اليوم 7:** `mobile.md` + `diagnose.md`، مع تجربة `motion-tokens.ts` في تطبيق Expo حقيقي (`cubicBezier`، الـ springs). فحص: التطبيق يبني والحركة تعمل على المحاكي.

### المرحلة 4: الأدوات

**اليوم 8:** الـ fixtures + `stylelint-kinetia.config.mjs`. ثبّت كل إضافة بإصدار محدد، واحذف أي إضافة لا تعمل مع Stylelint 16. فحص: Stylelint يمسك الخطأين 1 و 5.

**اليوم 9:** `interrupt_probe.mjs`: الفحوص 1 و 2 + الدوال الحسابية + اختبار المنطق. فحص: يمسك 2 و 3 و 7.

**اليوم 10:** الفحص 3 (RTL) + `--runs 3` + JSON بشكل Lumeni + الـ probe في CI. فحص: 7/7 ممسوكة، وgood ينجح، ونفس النتيجة في 10 تشغيلات CI.

### المرحلة 5: الإثبات والإصدار

**اليوم 11:** شغّل المهام الخمس **مع** Kinetia، قارن بخط الأساس، وسجّل GIF قبل/بعد للـ drawer وللـ bottom sheet. فحص: 4 من 5 أفضل. إذا فشلت، ارجع لليوم 4 بدل الإصدار.

**اليوم 12:** 5 طلبات trigger جديدة، README النهائي، `llms.txt`، `SHARING.md`، PR على Lumeni، tag `v1.0.0` + GitHub Release. فحص: شخص آخر (أو agent جديد) يثبّت Kinetia من README فقط وينجح في مهمة الـ dropdown.

## 9. الإصدار والتوزيع

نفس أسلوب Provenia الذي جرّبته: README فيه خطوات لكل agent، و`llms.txt`، ومسودات إعلان صادقة في `docs/SHARING.md`.

### التثبيت (يُكتب في README)

| الـ agent | الطريقة |
|---|---|
| Claude Code | انسخ `skills/kinetia/` إلى `.claude/skills/kinetia/` ثم `/kinetia` |
| Gemini CLI | `gemini skills install https://github.com/YoussTech-Gn/kinetia.git --path skills/kinetia --scope workspace` (نفس أمر Provenia) |
| Cursor و Codex و Windsurf | المسارات نفسها الموجودة في README الخاص بـ Provenia، مع تغيير الاسم |
| أي agent آخر | رابط raw لـ SKILL.md في `llms.txt` |

الـ probe اختياري: Kinetia تعمل بدونه في Tier "كود فقط" (نفس فكرة مستويات Lumeni)، وتقول بوضوح أي الفحوص لم تُشغّل.

### README: الترتيب

1. جملة واحدة + GIF قبل/بعد للـ drawer (القفز مقابل الانعكاس السلس).
2. "ماذا تثبت Kinetia": الفحوص الثلاثة بلغة بسيطة.
3. التثبيت.
4. العائلة: Provenia / Lumeni / Kinetia ومتى تستخدم كلاً منها.
5. الحدود بصدق: لا probe آلي للموبايل في v1، والنتائج مقاسة على الـ fixtures والمهام الخمس فقط.

### الإعلان

مسودات X و LinkedIn و r/ClaudeAI في `docs/SHARING.md`، كلها تقول فقط ما هو صحيح اليوم (لا أرقام مستخدمين قبل أن توجد). الـ GIF هو المادة الأقوى: مطوّر يرى drawer يقفز ثم يراه مُصلحاً مع رسالة "FAIL → PASS" من الـ probe. هذا بالضبط ما يجذب الشركات: دليل قابل للقياس، لا وعود.

## 10. المخاطر، المؤجل، وتعريف الانتهاء

| الخطر | العلامة المبكرة | الخطة البديلة |
|---|---|---|
| Kinetia تُفعّل بدل Provenia (أو العكس) | فشل في near-miss يوم 4 | ضيّق الـ description، وأضف الحالة لـ Provenia triggers |
| الـ probe غير ثابت في CI | نتائج مختلفة بين التشغيلات يوم 10 | ارفع `--interrupt-ms` إلى 120، أو اقرأ `currentTime` من `document.getAnimations()` بدل الساعة |
| إضافة Stylelint معطلة | خطأ تثبيت يوم 8 | احذفها، الـ probe يغطي |
| الـ skill لا تتفوق على خط الأساس | يوم 11 أقل من 4/5 | لا تصدر. ادرس أي فحص فشل، وعدّل القسم المسؤول في SKILL.md |
| أرقام المتصفحات تتغير بعد الإصدار | — | مراجعة شهرية لـ `sources.md`، وتحديث تاريخ التحقق |
| الجدول يتأخر | أكثر من يومين تأخير | اقطع الفحص 3 (RTL في الـ probe) لـ v1.1، ولا تقطع الـ evals أبداً |

### مؤجل إلى v1.1 وما بعدها

- إعداد Biome GritQL (بعد أن تخرج JS plugins من Developer Preview).
- قراءة Lumeni لـ JSON الـ probe تلقائياً.
- اختبار Maestro للموبايل.
- ملف tokens واحد (JSON) يولّد CSS وTS، إذا ظهر monorepo حقيقي.
- SwiftUI وCompose الأصليان.

### تعريف الانتهاء لـ v1.0.0

- [ ] CI أخضر، وbad-motion.html يفشل في 7/7
- [ ] ≥ 90% triggers على validation، و5/5 من الطلبات الجديدة صحيحة
- [ ] Kinetia أفضل من خط الأساس في 4 من 5 مهام
- [ ] كل رقم في المراجع له مصدر وتاريخ
- [ ] PR Provenia وPR Lumeni مدموجان
- [ ] GIF قبل/بعد في README، وtag v1.0.0

## 11. خمسة تمارين قبل اليوم 1

كل تمرين يبني قطعة حقيقية ستدخل Kinetia. افعلها بيدك قبل أن تطلبها من أي agent، لأنك ستحكم على عمله لاحقاً.

- [ ] **تمرين 1 (الفيزياء):** احسب ζ والتجاوز لـ spring بـ damping 24 وstiffness 400 وmass 1. المعادلة في القسم 4. هل تضعه في `motionSprings`؟ ولماذا؟
- [ ] **تمرين 2 (الـ stagger):** قائمة من 40 عنصراً، مدة كل عنصر 180ms. ما أكبر gap مسموح؟ ثم اقترح حلاً أفضل من تصغير الـ gap (تلميح: تقرير البحث فصل 3).
- [ ] **تمرين 3 (الـ fixture):** اكتب الخطأ رقم 2 بيدك في ملف HTML صغير: drawer بـ `@keyframes` للفتح وأخرى للإغلاق. افتحه واضغط إغلاق بسرعة. صِف ما رأيت. ثم أصلحه بـ `transition`. هذا الملف يصبح بداية `bad-motion.html`.
- [ ] **تمرين 4 (الـ triggers):** اكتب 5 طلبات near-miss بالعربية: جمل فيها كلمات مثل "انتقال" أو "حركة" لكنها ليست لـ Kinetia. هذه أصعب الاختبارات وأهمها.
- [ ] **تمرين 5 (الـ Spec Record):** املأ القالب لحركة حقيقية في منتج تستخدمه يومياً (مثلاً إرسال رسالة في WhatsApp). هل كان القرار "animate" صحيحاً؟

**بعد التمارين:** اشرح بكلماتك في 5 أسطر لماذا يقفز drawer الـ keyframes ولا يقفز drawer الـ transition. إذا استطعت، فأنت تفهم قلب Kinetia وجاهز لليوم 1.

**هل يستحق وقتك الآن؟** نعم. مطلوب في السوق (كل منتج يريد حركة "premium")، سيبقى مهماً بعد 3 سنوات (المبادئ والتحقق لا تتغير، المكتبات فقط تتغير)، متوافق مع عصر الـ AI (skill تعلّم الـ agents الحكم وليس الكتابة فقط)، ويكمل عائلة Provenia وLumeni التي تملكها أصلاً.
