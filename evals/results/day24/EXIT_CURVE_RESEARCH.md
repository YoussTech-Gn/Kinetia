# بحث منحنيات الخروج (Exit Easing) في أنظمة التصميم الكبرى — Day 24 (2026-12-10)

السؤال: عندما يغادر عنصرٌ الشاشة (إغلاق dialog أو sheet أو toast أو menu)، ما المنحنى والمدة اللذان تستخدمهما أنظمة التصميم الكبرى، وماذا يعني ذلك لقيمة `--motion-ease-in` المقترحة لدينا (`cubic-bezier(0.68, 0, 0.77, 0)`)؟

كل البيانات أدناه مأخوذة مباشرةً من الصفحات الرسمية أو المستودعات الرسمية المفتوحة بتاريخ `2026-12-10` (لا مدوّنات ولا ملخصات ثانوية).

---

## 1. التحقق من `cubic-bezier(0.4, 0, 1, 1)` على صفحات Material

- **Material Design 2 (`m2.material.io/design/motion/speed.html` و `mdc-animation/_animation.scss`):** **VERIFIED**. المنحنى الرسمي للـ Accelerated easing على صفحة Speed (مرجعنا K50) هو حرفياً `cubic-bezier(0.4, 0.0, 1, 1)` (وفي Sass داخل `material-components-web`: `$acceleration-curve-timing-function: cubic-bezier(0.4, 0, 1, 1)` مستخدم في `exit-permanent`).
- **Material Design 3 (`m3.material.io/styles/motion/easing-and-duration/tokens-specs` و `MotionTokens.kt` و `_md-sys-motion.scss`):** **DIFFERS**. في M3 أُعيدت تسمية `cubic-bezier(0.4, 0, 1, 1)` إلى `easing-legacy-accelerate` (`EasingLegacyAccelerateCubicBezier`)، بينما منحنيات الخروج النشطة في M3 هي:
  - `md.sys.motion.easing.emphasized.accelerate`: **`cubic-bezier(0.3, 0.0, 0.8, 0.15)`**
  - `md.sys.motion.easing.standard.accelerate`: **`cubic-bezier(0.3, 0, 1, 1)`**
  - مع ملاحظة رسمية في رأس الصفحة بأن تحديث **M3 Expressive** انتقل للمكوّنات إلى نظام نوابض (`MotionScheme`: نوابض spatial/effects دون منحنيات cubic-bezier منفصلة للدخول والخروج)، وبقي نظام easing & duration للـ transitions والفرق التي لم تنتقل بعد.

---

## 2. جدول المصادر الأولية (ما تقوله الصفحات حرفياً)

> **تنبيه منهجي:** هذا الجدول يسجّل **فقط** ما ورد نصاً في الصفحات والمستودعات الرسمية المفتوحة يوم `2026-12-10`. أي استنتاج أو مقارنة تقع في الأقسام التالية (4–6).

| النظام (System) | الرابط الأولي (URL) | تاريخ الفتح | المنحنى الدقيق (Curve) | نطاق المدة (Duration) | الاقتباس الحرفي لمتى يُستخدم (Quote) |
|---|---|---|---|---|---|
| **Apple** (HIG Motion + SwiftUI + UIKit + Core Animation) | [HIG Motion](https://developer.apple.com/design/human-interface-guidelines/motion) · [SwiftUI default](https://developer.apple.com/documentation/swiftui/animation/default) · [SwiftUI easeIn](https://developer.apple.com/documentation/swiftui/animation/easein(duration:)) · [UIKit AnimationCurve.easeIn](https://developer.apple.com/documentation/uikit/uiview/animationcurve/easein) · [CA easeIn](https://developer.apple.com/documentation/quartzcore/camediatimingfunctionname/easein) *(عبر DocC JSON الرسمي)* | 2026-12-10 | **HIG Motion:** لا يعطي أرقام منحنيات ولا يخصّص منحنى للخروج.<br>**SwiftUI `default`:** نابض `spring` منذ iOS 17 (`response: 0.55`, `dampingFraction: 1.0`, `blendDuration: 0.0`)، مع `smooth` و `snappy` و `easeIn(duration:)` دون أرقام bezier في صفحة SwiftUI.<br>**UIKit:** الافتراضي `easeInOut` (و `easeIn`/`easeOut` بلا أرقام في صفحة UIKit وبلا قاعدة تخصّ الخروج).<br>**Core Animation `easeIn`:** `cubic-bezier(0.42, 0.0, 1.0, 1.0)`. | **لا يوجد نطاق مدة محدد للخروج** في HIG أو وثائق المنحنيات (`Animation.default` يذكر `response = 0.55` للـ spring العام). | HIG Motion: *"Aim for brevity and precision in feedback animations."* و *"Let people cancel motion. As much as possible, don’t make people wait for an animation to complete before they can do anything..."*<br>UIKit `easeIn`: *"An ease-in curve causes the animation to begin slowly, and then speed up as it progresses."*<br>Core Animation `easeIn`: *"This is a Bézier timing function with the control points (0.42,0.0) and (1.0,1.0)."* |
| **Material Design 3** (Google) | [M3 Tokens & specs](https://m3.material.io/styles/motion/easing-and-duration/tokens-specs) · [M3 Applying](https://m3.material.io/styles/motion/easing-and-duration/applying-easing-and-duration) · [Compose MotionTokens.kt](https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/tokens/MotionTokens.kt) · [MotionScheme.kt](https://github.com/androidx/androidx/blob/androidx-main/compose/material3/material3/src/commonMain/kotlin/androidx/compose/material3/MotionScheme.kt) | 2026-12-10 | **خروج دائم:**<br>• `emphasized.accelerate`: `cubic-bezier(0.3, 0.0, 0.8, 0.15)`<br>• `standard.accelerate`: `cubic-bezier(0.3, 0, 1, 1)`<br>**خروج مؤقت (قابل للاستدعاء مثل drawer):** `emphasized` (بديل الويب `standard`: `cubic-bezier(0.2, 0.0, 0, 1.0)`).<br>**ملاحظة M3 Expressive:** انتقل لنظام نوابض `MotionScheme` (Standard spatial `damping=0.9, stiffness=700/1400/300`؛ Expressive spatial `damping=0.8/0.6, stiffness=380/800/200`؛ Effects `damping=1.0, stiffness=1600/3800/800`). | الزوج المقترح للخروج: **`200ms`** (`short4`) لكل من `Emphasized accelerate` (مقابل دخول `400ms`) و `Standard accelerate` (مقابل دخول `250ms`). مقياس Short: `50ms–200ms` (`short1`–`short4`). | *"Exit the screen permanently: These transitions use emphasized accelerate easing. It begins at rest and ends at peak velocity. By ending at peak velocity, it gives the impression the exiting component cannot be retrieved."*<br>*"Exit the screen temporarily: These transitions use emphasized easing. By ending at rest just off screen, it gives the impression the exiting component can be retrieved."*<br>*"Transitions that exit, dismiss, or collapse an element use shorter durations. Exit transitions are faster because they require less attention than a person’s next task."* |
| **Material Design 2** (Google — K50) | [M2 Speed](https://m2.material.io/design/motion/speed.html) · [mdc-animation `_animation.scss`](https://github.com/material-components/material-components-web/blob/master/packages/mdc-animation/_animation.scss) | 2026-12-10 | **Accelerated easing** (`exit-permanent`): `cubic-bezier(0.4, 0.0, 1, 1)` (Android `FastOutLinearInInterpolator`, Flutter `accelerateEasing`).<br>وفي `mdc-animation`: **`exit-temporary`** (`$sharp-curve-timing-function`): `cubic-bezier(0.4, 0, 0.6, 1)`. | أمثلة الإغلاق/التقليص في الصفحة: **`200ms` إلى `250ms`** (navigation drawer close `200ms` مقابل open `250ms`؛ bottom sheet و chip collapse `200ms` مقابل `250ms`؛ full-screen dialog و persistent sheet collapse `250ms` مقابل `300ms`). | *"Elements exiting a screen use accelerated easing, a transition in which the element starts at rest and ends at peak velocity."*<br>*"Transitions that close, dismiss, or collapse an element use shorter durations. Exit transitions may be faster because they require less attention than the user’s next task."* |
| **Microsoft Fluent 2** (Fluent UI v9 + WinUI 3) | [Fluent 2 Motion](https://fluent2.microsoft.design/motion) · [Windows Timing & easing](https://learn.microsoft.com/en-us/windows/apps/design/motion/timing-and-easing) · [`curves.ts`](https://github.com/microsoft/fluentui/blob/master/packages/tokens/src/global/curves.ts) · [`durations.ts`](https://github.com/microsoft/fluentui/blob/master/packages/tokens/src/global/durations.ts) · [`Slide.ts`](https://github.com/microsoft/fluentui/blob/master/packages/react-components/react-motion-components-preview/library/src/components/Slide/Slide.ts) · [`Fade.ts`](https://github.com/microsoft/fluentui/blob/master/packages/react-components/react-motion-components-preview/library/src/components/Fade/Fade.ts) | 2026-12-10 | `fluent2.microsoft.design/motion` لا تذكر أرقام bezier؛ الأرقام في `@fluentui/tokens` و Windows Learn:<br>• `curveAccelerateMin`: `cubic-bezier(0.8, 0, 0.78, 1)`<br>• `curveAccelerateMid` (Windows *Slow Out, Fast In*): `cubic-bezier(1, 0, 1, 1)`<br>• `curveAccelerateMax`: `cubic-bezier(0.9, 0.1, 1, 0.2)`<br>في كود Fluent UI v9: `Slide` يخرج بـ `curveAccelerateMid` (`SlideSnappy` بـ `curveAccelerateMax`)، بينما `Fade` يخرج بـ `curveEasyEase` (`cubic-bezier(0.33, 0, 0.67, 1)`). | مقياس `@fluentui/tokens`: `50, 100, 150, 200, 250, 300, 400, 500ms`. موارد WinUI 3: `83ms` (`Faster`), `167ms` (`Fast`), `250ms` (`Normal`). في `Slide.ts` و `Fade.ts` افتراضياً `durationNormal = 200ms` مع `exitDuration = duration` (متساوية افتراضياً). | Windows Timing & easing (`Slow Out, Fast In`, `cubic-bezier(1, 0, 1, 1)`): *"Use for UI or objects that are exiting the scene. Objects become powered and gain momentum until they reach escape velocity. The resulting feel is that the object is trying its hardest to get out of the user's way and make room for new content to come in."* |
| **IBM Carbon** | [Carbon Motion overview.mdx](https://github.com/carbon-design-system/carbon-website/blob/main/src/pages/elements/motion/overview.mdx) *(مصدر `carbondesignsystem.com/elements/motion/overview/`)* · [`motion.tokens.json`](https://github.com/carbon-design-system/carbon/blob/main/packages/motion/tokens/motion.tokens.json) · [`surfaces.tokens.json`](https://github.com/carbon-design-system/carbon/blob/main/packages/motion/tokens/surfaces.tokens.json) | 2026-12-10 | **خروج دائم:**<br>• `exit` (Productive): `cubic-bezier(0.2, 0, 1, 0.9)`<br>• `exit` (Expressive): `cubic-bezier(0.4, 0.14, 1, 1)`<br>**استثناء (خروج قابل للاستدعاء مثل side panel):** `standard` (`cubic-bezier(0.2, 0, 0.38, 0.9)` أو `cubic-bezier(0.4, 0.14, 0.3, 1)`). | 6 tokens ثابتة: `70ms` (`fast-01`), `110ms` (`fast-02`, *"Subtle entrance or exit of small UI elements"*), `150ms` (`moderate-01`), `240ms` (`moderate-02`, toast/expansion), `400ms` (`slow-01`), `700ms` (`slow-02`). لا توجد قاعدة «خروج أقصر من الدخول»؛ في `surfaces.tokens.json` الدخول والخروج يتشاركان المدة (`110ms` للـ contextual، `150ms` للـ disclosure، `240ms` للـ expand/invoke). | *"Use exit-easing when removing elements from view, such as closing a modal or toaster. The element speeds up as it exits from view, implying that its departure from the screen is permanent."*<br>*"An exception to exits: if an element leaves the view but stays nearby, ready to reappear upon user action, use standard easing instead. A good example of this is a side panel."* |
| **Atlassian Design System (ADS)** | [ADS Motion overview](https://atlassian.design/foundations/motion) · [ADS Applying motion](https://atlassian.design/foundations/motion/applying-motion) | 2026-12-10 | **خروج عام (Modal, Popup, Dropdown, Flag, Blanket, Avatar, Spotlight):**<br>• `motion.easing.in.practical` (`--ds-easing-in-practical`): `cubic-bezier(0.6, 0, 0.8, 0.6)`<br>**ملاحظة من الـ CSS tokens الفعلية على الصفحة:** `--ds-panel-exit-*` و `--ds-sidenav-exit-*` تستخدم `cubic-bezier(0.25, 1, 0.5, 1)` (`--ds-easing-out-quart`، أي ease-out!). | **`100ms–200ms`** للخروج:<br>• `xshort` (`100ms`): Popup / Dropdown / Avatar / Label exit (مقابل دخول `150ms`، أي `-50ms`).<br>• `medium` (`200ms`): Modal / Flag / Blanket / Spotlight / Panel / Sidenav exit (مقابل دخول `250ms` لـ Modal/Flag/Blanket/Spotlight، أي `-50ms`). | *"Starts slowly and accelerates away. Best for exit transitions where elements get out of the way."*<br>*"Exits should be shorter, faster, and less dramatic. Use a practical easing curve and reduce the duration by 50ms or 100ms compared to the entrance."*<br>*"As a general rule, entering elements use ease-out (decelerate in), exiting elements use ease-in (accelerate out)."* |
| **Shopify Polaris** | [Polaris tokens/motion](https://polaris.shopify.com/tokens/motion) *(تحوّل إلى صفحة references عامة بلا أرقام)* · [`polaris-tokens/.../base/motion.ts`](https://github.com/Shopify/polaris-react-archive/blob/main/polaris-tokens/src/themes/base/motion.ts) · [`design/motion/creating-motion.mdx`](https://github.com/Shopify/polaris-react-archive/blob/main/polaris.shopify.com/content/design/motion/creating-motion.mdx) | 2026-12-10 | • `motion-ease-in`: `cubic-bezier(0.42, 0, 1, 1)`<br>• `motion-ease` (الافتراضي): `cubic-bezier(0.25, 0.1, 0.25, 1)`<br>• `motion-ease-out`: `cubic-bezier(0.19, 0.91, 0.38, 1)`<br>• `motion-ease-in-out`: `cubic-bezier(0.42, 0, 0.58, 1)`<br>**لا توجد قاعدة صريحة في `motion.ts` أو `design/motion/*.mdx` تربط `motion-ease-in` بالخروج.** | المقياس في `motion.ts`: `0, 50, 100, 150, 200, 250, 300, 350, 400, 450, 500, 5000ms`. **لا يوجد نطاق مدة محدد للخروج** في الوثائق المفتوحة. | `motion-ease-in` في `motion.ts`: *"Starts slowly and finishes at top speed. Use sparingly."*<br>`motion-ease` في `motion.ts`: *"Responds quickly and finishes with control. A great default for any user interaction."* |

---

## 3. السكربت وجدول التقدّم (Progress Table)

### السكربت المستخدم (Node.js)

```js
// Compute % of distance covered at 25%, 50%, 75%, 90% of duration for cubic-bezier(x1, y1, x2, y2).
function cubic(t, p1, p2) {
  const u = 1 - t;
  return 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t;
}

function progressAt(x, [x1, y1, x2, y2]) {
  let lo = 0, hi = 1;
  for (let i = 0; i < 64; i++) {
    const mid = (lo + hi) / 2;
    if (cubic(mid, x1, x2) < x) lo = mid;
    else hi = mid;
  }
  return cubic((lo + hi) / 2, y1, y2);
}

const curves = [
  ["Kinetia candidate 1 (current mirror)", [0.68, 0, 0.77, 0]],
  ["Kinetia candidate 2 / Material 2 accelerate", [0.4, 0, 1, 1]],
  ["Material 3 emphasized.accelerate", [0.3, 0, 0.8, 0.15]],
  ["Material 3 standard.accelerate", [0.3, 0, 1, 1]],
  ["Material 2 sharp (exit-temporary)", [0.4, 0, 0.6, 1]],
  ["Apple CA easeIn / Shopify Polaris motion-ease-in", [0.42, 0, 1, 1]],
  ["Microsoft Fluent 2 curveAccelerateMin", [0.8, 0, 0.78, 1]],
  ["Microsoft Fluent 2 curveAccelerateMid (WinUI exit)", [1, 0, 1, 1]],
  ["Microsoft Fluent 2 curveAccelerateMax", [0.9, 0.1, 1, 0.2]],
  ["IBM Carbon exit (productive)", [0.2, 0, 1, 0.9]],
  ["IBM Carbon exit (expressive)", [0.4, 0.14, 1, 1]],
  ["Atlassian motion.easing.in.practical", [0.6, 0, 0.8, 0.6]],
  ["Atlassian panel/sidenav exit (out-quart)", [0.25, 1, 0.5, 1]],
];

const xs = [0.25, 0.5, 0.75, 0.9];
for (const [name, pts] of curves) {
  const vals = xs.map((x) => (progressAt(x, pts) * 100).toFixed(1) + "%");
  const last10 = ((1 - progressAt(0.9, pts)) * 100).toFixed(1) + "%";
  console.log(`${name} | (${pts.join(", ")}) | ${vals.join(" | ")} | last10%=${last10}`);
}
```

### جدول التقدّم (نسبة المسافة المقطوعة عند 25% و 50% و 75% و 90% من المدة)

| المنحنى والنظام | نقاط `cubic-bezier` | عند 25% | عند 50% | عند 75% | عند 90% | آخر 10% من الزمن |
|---|---|---:|---:|---:|---:|---:|
| **Kinetia مرشّح 1 (الحالي، انعكاس ease-out)** | `(0.68, 0, 0.77, 0)` | **0.3%** | **3.4%** | **22.5%** | **60.2%** | **39.8%** |
| **Kinetia مرشّح 2 / Material 2 accelerate** | `(0.4, 0, 1, 1)` | 9.9% | 32.5% | 63.0% | 84.4% | 15.6% |
| Material 3 `emphasized.accelerate` | `(0.3, 0, 0.8, 0.15)` | 3.5% | 15.4% | 40.6% | 68.3% | 31.7% |
| Material 3 `standard.accelerate` | `(0.3, 0, 1, 1)` | 12.9% | 37.2% | 66.8% | 86.3% | 13.7% |
| Material 2 `sharp` (`exit-temporary`) | `(0.4, 0, 0.6, 1)` | 13.5% | 50.0% | 86.5% | 97.9% | 2.1% |
| Apple Core Animation `easeIn` / Shopify Polaris `motion-ease-in` | `(0.42, 0, 1, 1)` | 9.3% | 31.5% | 62.2% | 83.9% | 16.1% |
| Microsoft Fluent 2 `curveAccelerateMin` | `(0.8, 0, 0.78, 1)` | 3.8% | 18.9% | 57.0% | 91.7% | 8.3% |
| Microsoft Fluent 2 `curveAccelerateMid` (WinUI exit) | `(1, 0, 1, 1)` | 2.4% | 11.0% | 30.9% | 55.4% | 44.6% |
| Microsoft Fluent 2 `curveAccelerateMax` | `(0.9, 0.1, 1, 0.2)` | 3.1% | 7.7% | 17.0% | 31.8% | 68.2% |
| IBM Carbon `exit (productive)` | `(0.2, 0, 1, 0.9)` | 15.0% | 38.5% | 65.5% | 83.8% | 16.2% |
| IBM Carbon `exit (expressive)` | `(0.4, 0.14, 1, 1)` | 15.2% | 38.6% | 67.2% | 86.3% | 13.7% |
| Atlassian `motion.easing.in.practical` | `(0.6, 0, 0.8, 0.6)` | 4.0% | 18.6% | 50.1% | 79.1% | 20.9% |
| Atlassian `panel`/`sidenav` exit (`out-quart` للمقارنة) | `(0.25, 1, 0.5, 1)` | 68.9% | 93.4% | 99.4% | 100.0% | 0.0% |

---

## 4. ما تتفق عليه المصادر (What the sources agree on)

- **ما تقوله الصفحات مباشرةً:**
  1. كل الأنظمة التي تحدّد منحنى cubic-bezier صريحاً للخروج الدائم (Material 2، Material 3، Microsoft Fluent 2 / WinUI، IBM Carbon، Atlassian) تستخدم **منحنى متسارعاً (`ease-in` / `accelerate`)** يبدأ ببطء ثم يتسارع حتى يغادر الشاشة بسرعة قصوى — ليعطي إحساساً بأن العنصر ينسحب نهائياً من طريق المستخدم.
  2. الأنظمة التي تقارن مدة الخروج بمدة الدخول صراحةً (Material 2، Material 3، Atlassian) تجعل **الخروج أقصر من الدخول** (عادةً بـ 50–200ms أقل، في نطاق `100–250ms` لمعظم المكوّنات) لأن العنصر المغادر يحتاج انتباهاً أقل من المهمة التالية للمستخدم.
  3. حتى الأنظمة التي لا تعطي منحنى bezier للخروج (Apple HIG، Shopify Polaris) تتفق على المبدأ التشغيلي نفسه: الإيجاز وعدم تعطيل المستخدم وعدم جعله ينتظر انتهاء الحركة.

- **ما نستنتجه من الحسابات الرياضية (Inference):**
  4. **لا يوجد أي نظام تصميم كبير يبني منحنى الخروج عبر «انعكاس نقطي» لمنحنى ease-out حادّ.** حتى الأنظمة ذات الـ ease-out الحاد جداً في الدخول (مثل Material 3 و IBM Carbon و Atlassian) تحرص على ألّا تكون بداية منحنى الخروج ميتة: كل منحنيات الخروج العملية في M2 و M3 `standard` و Carbon و Atlassian و Polaris تقطع بين **18.6% و 38.6%** من المسافة عند منتصف المدة (`50%`)، بل حتى المنحنى الدرامي `M3 emphasized.accelerate` يقطع **15.4%** عند المنتصف و `Fluent curveAccelerateMid` يقطع **11.0%**. أما مرشّحنا الحالي `cubic-bezier(0.68, 0, 0.77, 0)` فيقطع **0.3%** فقط عند الربع الأول و **3.4%** فقط عند المنتصف — أي أنه أكثر «تجمداً» في البداية حتى من أقصى منحنيات Fluent (`curveAccelerateMax`: 7.7% عند المنتصف).

---

## 5. ما لا تتفق عليه المصادر (What they do not agree on)

- **شدة التسارع (تباين كبير في الأرقام):** تتوزّع الأنظمة على ثلاث مدارس واضحة:
  - **مدرسة متوازنة/سريعة الاستجابة (31–39% عند منتصف المدة):** IBM Carbon (`0.2, 0, 1, 0.9` و `0.4, 0.14, 1, 1`)، Material 3 `standard.accelerate` (`0.3, 0, 1, 1`)، Material 2 `accelerate` (`0.4, 0, 1, 1`)، و Apple CA / Polaris (`0.42, 0, 1, 1`).
  - **مدرسة متوسطة الحدّة (15–19% عند منتصف المدة):** Atlassian `in.practical` (`0.6, 0, 0.8, 0.6`) و Material 3 `emphasized.accelerate` (`0.3, 0, 0.8, 0.15`) و Fluent `curveAccelerateMin` (`0.8, 0, 0.78, 1`).
  - **مدرسة حادة جداً / "escape velocity" (8–11% عند منتصف المدة):** Microsoft Fluent / WinUI `curveAccelerateMid` (`1, 0, 1, 1`) و `curveAccelerateMax` (`0.9, 0.1, 1, 0.2`)، والتي تعترف وثائق Windows نفسها بأنها *"extreme"*.
- **الخروج المؤقت مقابل الخروج الدائم:** Material 3 و Material 2 (`mdc-animation`) و IBM Carbon تفرّق صراحةً بين خروج نهائي (`accelerate` / `exit`) وخروج مؤقت لعنصر قابل للاستدعاء مثل side panel أو drawer (`emphasized` / `sharp` / `standard` بتباطؤ عند التوقف). و Atlassian تطبق فرقاً مشابهاً في الـ CSS tokens (حيث `panel-exit` و `sidenav-exit` يستخدمان `out-quart` أي `ease-out`، بينما `modal`/`popup`/`flag` تستخدم `in.practical`). في المقابل، Windows/Fluent 2 لا تضع هذا الاستثناء في قاعدة الـ exit الأساسية، لكنها في كود Fluent UI v9 تجعل `Fade` يستخدم `curveEasyEase` بدلاً من `curveAccelerateMid`.
- **نسبة مدة الخروج إلى الدخول:** Material 2 (`200/250ms` = 80%) و Atlassian (`100/150ms` = 67%، `200/250ms` = 80%) و Material 3 (`200/400ms` = 50% للـ emphasized و `200/250ms` = 80% للـ standard) تقصّر الخروج؛ بينما IBM Carbon و افتراضيات `Slide.ts`/`Fade.ts` في Fluent UI v9 تسمح بمدة متساوية للدخول والخروج.
- **منحنيات Bézier مقابل النوابض (Springs):** Apple (منذ SwiftUI iOS 17) و Material 3 Expressive اتجهتا للنوابض كنظام أساسي للمكوّنات (حيث لا يوجد `ease-in` للخروج أصلاً)، بينما IBM Carbon و Atlassian و Fluent 2 و M3/M2 الكلاسيكي تعتمد منحنيات cubic-bezier صريحة.

---

## 6. التوصية (رأيي الشخصي — Opinion)

**رأيي (Opinion):** بناءً على الجدول الرياضي والمصادر السبعة أعلاه، لا أنصح بالإبقاء على `cubic-bezier(0.68, 0, 0.77, 0)` كقيمة نهائية لـ `--motion-ease-in`، لأن تسطّحه الشديد في النصف الأول (`0.3%` عند 25% و `3.4%` عند 50%) يتجاوز حتى أقصى منحنيات Microsoft «المتطرفة» وسيبدو على خروج مدته `150ms` كتأخّر جامد لـ ~75ms يتبعه اختفاء مفاجئ لـ 40% من المسافة في إطار واحد تقريباً؛ وفي المقابل يُعد **`cubic-bezier(0.4, 0, 1, 1)`** (منحنى Material 2 `accelerate` المتحقق منه، القريب جداً من Apple CA / Polaris `0.42, 0, 1, 1` ومن `standard.accelerate` في Material 3 `0.3, 0, 1, 1`) مرشّحاً أولياً أقوى بكثير للخروج اليومي في واجهات المنتجات لأنه يبدأ الحركة فوراً (`9.9%` عند 25% و `32.5%` عند 50%) مع الحفاظ على تسارع واضح نحو النهاية (`last 10% = 15.6%`)، أو كخيار ثانٍ أكثر حدّة قليلاً **`cubic-bezier(0.3, 0, 0.8, 0.15)`** (M3 `emphasized.accelerate`) إذا أراد يوسف طابعاً أقرب لدرامية `--motion-ease-out` في Provenia؛ ولم أعدّل أي ملف token هنا، والقرار النهائي يبقى ليوسف بعد مقارنة التسجيلين على جهاز فعلي.
