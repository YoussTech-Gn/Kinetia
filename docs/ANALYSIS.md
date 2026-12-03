<!-- Faithful copy of the analysis report: https://claude.ai/artifact/99DJ26aD1Sc589zeHyyMMP (copied 2026-12-03). The PLAN supersedes it where they differ. -->

# تحليل Motion Skill Spec وخطة البناء

2026-12-03 · @Youssef

## الملخص التنفيذي

**الحكم: الـ spec ممتازة كأساس، ونحو 85% من ادعاءاتها التقنية صحيحة عند التحقق من المصادر الأولية. لكن أكبر مشكلة فيها ليست تقنية: هي تفترض حدوداً مع Provenia غير موجودة في الكود الحقيقي.** Provenia عندها أصلاً قسم كامل للحركة (C2 Motion) بتوقيتات ومنحنيات ومتطلبات reduced-motion وRTL، ولا يوجد فيها ملف `tokens.css` أصلاً.

تشبيه بسيط لطفل عمره 12 سنة: المؤلفون رسموا خريطة بيت جديد ممتازة، لكنهم رسموا الجدار المشترك مع بيت الجيران في المكان الخطأ. لو بنينا كما هو، سيتشاجر البيتان على نفس الغرفة.

أهم 6 قرارات أقترحها:

1. **ابنِ الـ skill، لكن اجعلها "مالكة الحركة" بعقد مكتوب مع Provenia**: Provenia تحتفظ بالقرار الجمالي (هل نحتاج حركة ولماذا)، والـ Motion skill تملك التنفيذ والتحقق. ونعدّل قسم C2 في Provenia ليحيل إليها بدل أن يكرر الأرقام.
2. **وحّد أرقام الحركة مع Provenia قبل كتابة أي سطر**: الـ spec تستخدم منحنى `cubic-bezier(0.22, 1, 0.36, 1)` وProvenia تستخدم `cubic-bezier(0.23, 1, 0.32, 1)`. فرق صغير، لكنه يعني أن مشروعين لنفس الشركة سيتحركان بشكل مختلف.
3. **احذف ما هو زائد عن v1**: إعدادان لـ linter (Biome + Stylelint) يصبحان واحداً، و`check_tokens_parity.mjs` يؤجل حتى يوجد monorepo حقيقي، وفكرة أن Lumeni "تستهلك" نتائج probe تؤجل لأن Lumeni لا تملك هذه الميزة اليوم.
4. **صحح 4 ادعاءات**: حالة `transition-behavior` (مصادر رسمية تتعارض)، وحالة React `<ViewTransition>`، والإضافات `stylelint-a11y` و`stylelint-use-logical-spec` (قديمة وغير مصانة)، ومنطق `--motion-dir` الذي ينكسر مع `dir` المتداخل.
5. **خفّف "الحظر الصارم" إلى قواعد افتراضية**: حد 500ms للـ stagger مأخوذ من IBM Carbon لجداول البيانات، وليس قانوناً كونياً. اجعله budget افتراضياً مع سبب مكتوب عند تجاوزه.
6. **أضف ما نسيته الـ spec**: اختبارات جودة المخرجات (وليس فقط الـ triggers)، ومقارنة "مع الـ skill مقابل بدونها"، وسجل مواصفة الحركة (trigger، البداية، النهاية، المقاطعة، البديل الساكن) الذي كان أقوى جزء في تقرير البحث الأول.

**المدة المتوقعة:** 5 مراحل، نحو 8 إلى 12 يوم عمل لشخص واحد مع agent. المرحلة 0 (العقد مع Provenia) هي الأهم ويجب ألا تُتخطى.

## ما فعله المؤلفون بشكل ممتاز (وما تعلمته منهم)

قبل أي نقد: هذه spec قوية. معظم قراراتها الكبرى صحيحة، وبعضها أذكى مما كنت سأفكر فيه من الصفر.

1. **قرار "لا تعيد اختراع الأدوات"** هو أهم قرار في الملف. بدل كتابة linter بالـ regex أو browser harness كامل، يعيد استخدام Biome/Stylelint و playwright-cli و chrome-devtools-mcp، ويكتب سكربتاً واحداً فقط للشيء الذي لا تفعله أي أداة: اختبار مقاطعة الحركة في منتصفها. هذا هو الفرق بين skill تعيش سنة وskill تموت بعد شهر.
2. **"السكون أولاً" (Stillness First)**: الـ skill مسموح لها أن تقول "لا تضف حركة هنا". معظم الـ animation skills المنتشرة تضيف حركة لكل شيء. هذا مأخوذ من التقرير الأول (فصل 9) وهو قلب الجودة.
3. **اختبار Anti-Teleport قابل للقياس**: تحويل مبدأ "Interruptibility" من كلام إلى رقم: إذا قفز العنصر أكثر من max(2 × السرعة القصوى × زمن الإطار، 24px) بعد المقاطعة فهو فشل. مثال: درج (drawer) يفتح، تضغط إغلاق بعد 80ms؛ إذا قفز للنهاية ثم رجع فالاختبار يمسكه. لم أرَ هذا الاختبار في أي skill عامة، وهو ميزتك التنافسية.
4. **فصل Baseline عن Limited Availability** وإلزام @supports: يمنع الـ agent من كتابة CSS يعمل في Chrome فقط.
5. **مدة 1ms وليس 0ms في reduced-motion**: تفصيلة ذكية؛ مع 1ms ما زال حدث transitionend يُطلق، فلا يتعطل كود ينتظره (مثل إغلاق modal بعد انتهاء الحركة).
6. **Negative triggers صريحة** في الـ description ("لا تستخدمني لـ redesign، استخدم Provenia") واختبارات 24 prompt تشمل الحالات السلبية. هذا بالضبط ما توصي به إرشادات Agent Skills.
7. **قسم "Self-Critique"** في نهاية الملف: المؤلفون اعترفوا بحدودهم (لا probe للموبايل، اهتزاز التوقيت في CI). هذا نضج هندسي.
8. **الرياضيات صحيحة**: تحققت يدوياً من جدول الـ springs: ζ = damping ÷ (2√(k·m)). مع k=400 وm=1 الحد الحرج = 40، فـ damping 32 يعطي ζ=0.80 وتجاوز 1.52%، و28 يعطي ζ=0.70 وتجاوز 4.6%. الأرقام مطابقة للمعادلة القياسية.

**ما تعلمته منهم:** أن قيمة الـ skill ليست في كمية المعرفة داخل SKILL.md، بل في **الحكم + التحقق**. الملف القصير الذي يقرر متى يتحرك الشيء ثم يثبت أن الحركة لا تنكسر أقوى من موسوعة.

## جدول الادعاءات: ما تحققت منه من المصادر الأولية

من 23 ادعاءً تقنياً، 17 صحيح تماماً، 5 تحتاج تصحيحاً، وواحد اختيار ذاتي. كل صف مربوط بالصفحة التي فتحتها فعلاً اليوم.

| الادعاء في الـ spec | الحكم | الدليل |
|---|---|---|
| `linear()` Baseline Widely Available يونيو 2026 | ✅ صحيح | "Widely Available since 2026-06-11" — [web-features](https://web-platform-dx.github.io/web-features-explorer/features/linear-easing) |
| `@starting-style` Baseline 2024 | ✅ صحيح | منذ أغسطس 2024 — [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@starting-style) |
| `::backdrop` لا يدعم nesting داخل `@starting-style` | ✅ صحيح | تعليق في مثال MDN نفسه — [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@starting-style) |
| `animation-timeline` Baseline أكتوبر 2026 | ✅ صحيح | Firefox 159 فعّلها — [web.dev أكتوبر 2026](https://web.dev/blog/web-platform-10-2026) |
| `animation-timeline` يجب أن يأتي بعد `animation` | ✅ صحيح | الـ shorthand يعيد ضبطه، قاعدة موثقة في MDN |
| `transition-behavior` Limited Availability | ⚠️ متنازع عليه | web-features يقول Newly Available منذ 2024-08-06 ([هنا](https://web-platform-dx.github.io/web-features-explorer/features/transition-behavior))، ولافتة MDN تقول Limited ([هنا](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/transition-behavior)). السبب المرجح: الخاصية نفسها مدعومة (93.5% [caniuse](https://caniuse.com/mdn-css_properties_transition-behavior_allow-discrete))، لكن نقل `overlay` غير مدعوم في كل المتصفحات. نصيحة الـ spec (progressive enhancement) تبقى صحيحة |
| `interpolate-size` Limited / Experimental | ✅ صحيح | Chrome/Edge 129 فقط، لا Firefox ولا Safari — [web-features](https://web-platform-dx.github.io/web-features-explorer/features/interpolate-size) |
| Tailwind v4 فيه `starting:` variant | ✅ صحيح | [Tailwind v4 blog](https://tailwindcss.com/blog/tailwindcss-v4) |
| `tw-animate-css` يحل محل `tailwindcss-animate` | ✅ صحيح | shadcn أعلنت الإهمال في 19 مارس 2025 — [shadcn](https://ui.shadcn.com/docs/tailwind-v4) |
| Motion: من 43KB إلى ~5KB مع `LazyMotion`، و`useAnimate` mini = 3.3KB | ✅ صحيح | أضف أن `domAnimation` +24KB و`domMax` +38KB عند التحميل — [motion.dev](https://motion.dev/docs/react-reduce-bundle-size) |
| GSAP مجانية 100% بكل الإضافات منذ أبريل 2025 | ✅ صحيح، مع تحفظ | 3.13 في 29 أبريل 2025 ([GSAP](https://gsap.com/blog/3-13/)). الترخيص ليس MIT بل [Standard "No Charge" License](https://gsap.com/community/standard-license/) |
| GSAP 3.15 أبريل 2026 مع `easeReverse` | ✅ صحيح | 13 أبريل 2026، و`yoyoEase` أصبح deprecated — [GSAP 3.15](https://gsap.com/blog/3-15/) |
| React `<ViewTransition>` + Next.js "لا يزال تجريبياً" | ⚠️ نصف صحيح | في React أصبح **stable** منذ React 19.3 (9 سبتمبر 2026) ([React](https://react.dev/blog/2026/09/09/react-19-3))، لكن خيار Next.js ما زال experimental ([Next.js](https://nextjs.org/docs/app/api-reference/config/next-config-js/viewTransition)) |
| Reanimated 4 = CSS Transitions + Keyframes على الـ UI thread | ✅ صحيح | [Reanimated 4 stable](https://swmansion.com/blog/reanimated-4-stable-release-the-future-of-react-native-animations-ba68210c3713) |
| Reanimated 4 يتطلب New Architecture و`react-native-worklets/plugin` | ✅ صحيح | [Migration guide](https://docs.swmansion.com/react-native-reanimated/docs/guides/migration-from-3.x/) |
| الرجوع لـ Reanimated 3 إذا New Arch معطّلة | ⚠️ قديم | RN 0.82 تتجاهل `newArchEnabled=false` ([RN](https://reactnative.dev/blog/2025/10/08/react-native-0.82))، وExpo SDK 55 أزالت Legacy ([Expo](https://expo.dev/changelog/sdk-55)) |
| `transitionTimingFunction: 'cubic-bezier(...)'` كـ string | ⚠️ غير موثّق | الوثائق تذكر الدالة `cubicBezier(0.22, 1, 0.36, 1)` فقط — [Reanimated](https://docs.swmansion.com/react-native-reanimated/docs/css-transitions/transition-timing-function/) |
| Spring presets بـ damping/stiffness/mass | ✅ صحيح | مسموح، لكن لا تخلطها مع `duration`/`dampingRatio` لأنها تلغيها — [withSpring](https://docs.swmansion.com/react-native-reanimated/docs/animations/withSpring) |
| Biome GritQL يدعم CSS | ✅ صحيح | "supports JavaScript, CSS, and JSON" — [Biome plugins](https://biomejs.dev/linter/plugins/) |
| Biome 2.6 مع JS plugins | ✅ صحيح، مع تحفظ | JS plugins في Developer Preview؛ code fix للـ plugins جاء في 2.5 ([v2.5](https://biomejs.dev/blog/biome-v2-5/)) |
| `stylelint-a11y` و`stylelint-use-logical-spec` | ❌ اختيار قديم | الأصلي متوقف والـ fork هو [`@double-great/stylelint-a11y`](https://cdn.jsdelivr.net/npm/@double-great/stylelint-a11y@3.5.0/README.md)؛ البديل النشط للـ logical [`stylelint-plugin-logical-css`](https://npmjs.org/package/stylelint-plugin-logical-css) |
| `@playwright/cli` daemon + Skills | ✅ صحيح | `npm i -g @playwright/cli`، `playwright-cli install --skills` — [Playwright](https://playwright.dev/agent-cli/introduction) |
| `chrome-devtools-mcp` يسجل performance traces | ✅ صحيح | [Chrome DevTools for agents](https://developer.chrome.com/docs/devtools/agents/get-started) |
| SKILL.md ≤ 1,200 كلمة | ℹ️ اختيار ذاتي | القاعدة الرسمية "أقل من 500 سطر"، وdescription ≤ 1,024 حرفاً بضمير الغائب — [Anthropic best practices](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) |

**الدرس الأهم من الجدول:** الـ spec تقول "Verified... as of December 2026"، لكن 5 من 23 ادعاءً تحتاج تصحيحاً. لذلك الـ skill نفسها يجب أن تحمل تاريخ التحقق بجانب كل رقم، وأن تطلب من الـ agent إعادة التحقق من النسخ في `package.json` المشروع قبل الثقة في المرجع.

## الأخطاء والمخاطر والفجوات

المشاكل مرتبة من الأخطر للأقل. كل واحدة مع مثال وحل.

### أخطاء في الكود المقترح

1. **`--motion-dir`****ينكسر مع اتجاه متداخل.** الكود يضع `-1` عند `[dir="rtl"]` فقط. مثال: صفحة عربية `dir="rtl"` فيها محرر كود `dir="ltr"`؛ المحرر سيرث `-1` وينزلق بالاتجاه الخطأ. **الحل:** أضف `[dir="ltr"] { --motion-dir: 1; }` أو استخدم `:dir(rtl)`، واجعل الـ fixture يختبر حالة التداخل.
2. **reduced-motion = 1ms لكل شيء ليس هو المعنى الصحيح.** "Reduce" لا تعني "ألغِ". fade بسيط مقبول عادة، المشكلة هي الحركة في المكان والتكبير والـ parallax. والمتغيرات لا تؤثر على Motion أو GSAP، ولا على `transition-delay` ولا على الـ stagger. **الحل:** استبدل الحركة بـ crossfade قصير، وأضف قاعدة لكل مكتبة JS (مثل `useReducedMotion()` في Motion و`gsap.matchMedia()` في GSAP).
3. **Reanimated مع string****`'cubic-bezier(...)'`**: وثائق Reanimated 4 تذكر الكلمات الجاهزة (ease, ease-out...) والدالة `cubicBezier(0.22, 1, 0.36, 1)` فقط، ولا تذكر النص كـ string. **الحل:** استخدم الدالة، واختبرها في تطبيق Expo حقيقي.

### أدوات قديمة أو محفوفة بالمخاطر

4. **`stylelint-a11y`****الأصلي متوقف** منذ سنوات، والنسخة المصانة هي fork اسمه `@double-great/stylelint-a11y`. و`stylelint-use-logical-spec` آخر تحديث له مارس 2024؛ البديل النشط `stylelint-plugin-logical-css`. هذا بالضبط نوع الخطأ الذي يأتي من الاعتماد على الذاكرة بدل البحث.
5. **Biome JS plugins في Developer Preview.** GritQL يدعم CSS فعلاً، لكن الـ plugins "تعمل على كل ملف" ولا ترى الـ semantic model، وJS plugins "قد تتغير في patch releases". ابنِ على GritQL فقط.
6. **الـ probe أكبر من 50 سطراً.** مقارنة واقعية: `dom_probe.mjs` في Lumeni 197 سطراً. probe يقيس الإطارات + RTL + reduced-motion + CLI args سيكون 120–180 سطراً مع اختبارات. ليست مشكلة، لكن احسبها في الوقت.
7. **اهتزاز التوقيت في CI حقيقي.** الـ headless Chromium قد يبطئ `requestAnimationFrame`. الحل المقترح (عتبة نسبية) جيد، لكن أضف: شغّل كل اختبار 3 مرات، وافشل فقط إذا فشل في 2 من 3، واستخدم Web Animations API (`document.getAnimations()`) لقراءة `currentTime` بدل الاعتماد على الساعة فقط.

### Over-engineering في v1

8. **إعدادان لـ linter**: Biome وStylelint معاً = ضعف الصيانة وضعف الاختبارات. ابدأ بـ Stylelint (فيه إضافات logical/a11y جاهزة)، وأضف Biome لاحقاً إذا استخدمته فعلاً في مشاريعك.
9. **`check_tokens_parity.mjs`**: يفترض monorepo فيه ويب + موبايل. أجّله حتى يوجد مشروع حقيقي بهذا الشكل. الحل الأبسط: ملف مصدر واحد (JSON) يولّد CSS وTS، وهذا ما تقوله Provenia أصلاً ("تمثيل واحد مرجعي").
10. **فرع Reanimated 3**: React Native 0.82 وExpo SDK 55 لم يعودا يدعمان الـ Legacy Architecture. بدل "degrade to Reanimated 3 patterns" اكتب سطراً واحداً: "إذا كان المشروع على Legacy، أخبر المستخدم ولا ترقِّ بدون إذن".

### فجوات (أشياء ناقصة)

11. **لا توجد اختبارات لجودة المخرجات.** 24 اختبار trigger تثبت أن الـ skill تُفعّل، لا أنها تنتج حركة أفضل. تحتاج 3–5 مهام حقيقية (مثل "أضف حركة لـ dropdown") تُشغّل **مع الـ skill وبدونها** وتُقيّم بالـ probe + linter.
12. **ضاع أقوى جزء في تقرير البحث.** التقرير الأول فيه جدول التشخيص (فصل 8) ومثال زر الحفظ الكامل (فصل 9) وسجل المواصفة: الـ trigger، البداية، النهاية، المقاطعة، البديل. الـ spec ذكرت المبادئ لكنها لم تجعل "سجل المواصفة" مخرجاً إلزامياً. هذا السجل هو ما يجعل عمل الـ agent قابلاً للمراجعة.
13. **لا تحقق آلي للموبايل.** الـ spec تعترف بهذا. الحل الواقعي: استخدم Maestro إن وجد (Lumeni تذكره أصلاً)، وإلا checklist يدوي + تسجيل شاشة من المحاكي. ولا تعد بـ "مُتحقق" بدون تشغيل.
14. **لا ذكر لترخيص GSAP.** GSAP مجانية، لكنها ليست MIT، وتخضع لـ GSAP Standard License من Webflow. المواقع والتطبيقات مسموحة (حتى توليد الكود بالـ AI)، والممنوع هو بناء أداة animation بدون كود تنافس Webflow. سطر واحد في المرجع يكفي.

## التكامل مع Provenia و Lumeni: ما وجدته في الـ repos

فتحت المستودعين وقرأت ملفاتهما. الـ spec تصف علاقة مختلفة عن الواقع في 3 نقاط.

| ادعاء الـ spec | ما وجدته في الكود | الأثر |
|---|---|---|
| "Provenia تملك `tokens.css` الأساسي" | لا يوجد أي ملف `tokens.css` في Provenia. هي skill من ملف واحد (`skills/provenia/SKILL.md`، نحو 5,755 كلمة) تطلب من الـ agent إنشاء tokens داخل مشروع المستخدم، **بما فيها motion tokens** | الـ Motion skill لا تستطيع "توسيع ملف" غير موجود. يجب أن تتفق مع Provenia على **أسماء** tokens، لا على ملف |
| "Provenia تملك اللغة البصرية، والـ Motion skill تملك الحركة" | Provenia فيها قسم كامل **C2. Motion**: نطاقات توقيت (micro-feedback 80–150ms، انتقالات صغيرة 180–260ms، sheets 300–450ms)، منحنيين مقترحين، منع `transition: all`، reduced-motion، hover فقط مع `pointer: fine`، وسجل RTL بحالات VERIFIED / PARTIAL / NOT_TESTED | تداخل مباشر. بدون تعديل، طلب مثل "حسّن حركة الـ modal" قد يفعّل الاثنتين ويعطيان أرقاماً مختلفة |
| "Lumeni قد تستهلك نتائج `interrupt_probe.mjs` بصيغة JSON" | Lumeni تملك `scripts/dom_probe.mjs` (197 سطراً) يخرج JSON، لكن لا يوجد أي كود يقرأ JSON خارجياً | هذه ميزة جديدة في Lumeni، ليست تكاملاً جاهزاً. أجّلها |
| "لا تصادم في الـ triggers" | Provenia لديها `evals/triggers.md` (10 يجب / 10 لا يجب). Lumeni description تقول صراحة "Not for building or redesigning" | Lumeni آمنة تقريباً. Provenia description تقول "design systems... front-end prototypes"، وهذا قد يلتقط طلبات الحركة |

**أشياء جيدة نتعلمها من repos الخاصة بك:** Lumeni فيها `check_repo.mjs` (45 سطراً، بلا dependencies) يفحص الروابط والـ anchors والـ frontmatter والـ CHANGELOG، و CI على GitHub Actions بـ Node 22، و `dom_probe.test.mjs` لاختبار المنطق بدون متصفح، و `promptfooconfig.yaml` للـ evals. **الـ Motion skill يجب أن تنسخ هذا الهيكل حرفياً** بدل اختراع هيكل جديد. هذا يعطيك عائلة skills متناسقة، وهذا بحد ذاته شيء يجذب الشركات.

ملاحظة عن الطول: Lumeni SKILL.md نحو 1,562 كلمة، والحد الذي وضعته الـ spec (1,200 كلمة) أقسى من repos الخاصة بك. إرشادات Anthropic تقول أقل من 500 سطر. 1,200 كلمة هدف جيد، لكنه ليس قاعدة رسمية.

## الاستراتيجية المقترحة والتغييرات على الـ spec

**الفكرة المركزية: skill صغيرة تقرر ثم تثبت.** كل مهمة حركة تمر بـ 4 خطوات ثابتة: قرر (هل نحتاج حركة؟) ← صِف (سجل المواصفة) ← نفّذ (بأداة المشروع الموجودة) ← أثبت (linter + probe + سجل VERIFIED/PARTIAL/NOT_TESTED). مثال: طلب "أضف حركة للـ dropdown" ينتج: قرار (نعم، لأن القائمة تحتاج أن تبدو مرتبطة بالزر)، ومواصفة (origin من حافة الزر، 150ms، ينعكس من موضعه الحالي، fade فقط مع reduced-motion)، ثم كود، ثم دليل.

### ما أحتفظ به كما هو

- الـ progressive disclosure: SKILL.md قصير + 4 ملفات references.
- Stillness First، والمبادئ الأربعة (Origin، Continuity، Momentum، Interruptibility).
- `interrupt_probe.mjs` كأداة التميز الوحيدة المكتوبة يدوياً.
- الاعتماد على playwright-cli وchrome-devtools-mcp بدل بناء harness.
- جدول Baseline مع `@supports`، بعد تصحيح الأسطر في الجدول أعلاه.

### ما أغيّره

| في الـ spec | المقترح | السبب |
|---|---|---|
| Provenia تملك `tokens.css` | عقد أسماء: `--motion-duration-*`، `--motion-ease-*`، `--motion-dir`، تستخدمها الـ skills الثلاث | لا يوجد ملف؛ المشترك هو اللغة |
| منحنى 0.22/1/0.36/1 | قرار واحد مشترك مع Provenia (أي منهما، المهم أن يكون واحداً) | تناسق المنتجات |
| 5 "Hard Bans" | 3 حظر حقيقي (`transition: all`، عنصر عالق مخفي تحت reduced-motion، حركة أفقية بلا RTL) + 2 إعداد افتراضي (stagger ≤ 500ms، خصائص layout) | الحظر المطلق للتفضيلات يجعل الـ agent يرفض حلولاً مشروعة |
| Biome + Stylelint | Stylelint فقط في v1 (مع `@double-great/stylelint-a11y` و`stylelint-plugin-logical-css`) | نصف الصيانة |
| reduced-motion = 1ms للكل | crossfade بدل الحركة + قاعدة لكل مكتبة JS | "Reduce" لا تعني "ألغِ" |
| `[dir=rtl]` فقط | `:dir(rtl)` أو قاعدتان rtl + ltr | الاتجاه المتداخل |
| 24 trigger tests فقط | ~20 trigger (60/40 train/validation، كل واحد 3 مرات) + 5 output evals مع/بدون الـ skill | إرشادات [agentskills.io](https://agentskills.io/skill-creation/optimizing-descriptions) |
| Lumeni تستهلك JSON | مؤجل إلى v1.1 | يتطلب تعديل Lumeni |
| `check_tokens_parity.mjs` | مؤجل | لا monorepo بعد |

### ما أضيفه

- **سجل المواصفة (Motion Spec Record)** إلزامي لكل حركة: trigger، البداية/النهاية، الـ pivot، المدة/الـ spring، المقاطعة، البديل الساكن، الاتجاه، حالة التحقق. مأخوذ من تقرير البحث الأول ومتوافق مع Provenia.
- **خطوة "اكتشف المشروع"** قبل أي مكتبة: اقرأ `package.json`، استخدم الموجود (إذا كان Motion مثبتاً لا تضف GSAP). هذا نفس مبدأ Lumeni "Detect tools already present".
- **تاريخ تحقق لكل سطر** في `web-2026-patterns.md` (مثل: "تحقق: 2026-12-03") لأن هذه الحالات تتغير كل شهر.
- **تعديل صغير على Provenia**: سطر في C2 يقول "للتنفيذ والتحقق المفصل استخدم motion skill إن كانت مثبتة"، وإضافة حالتين إلى قائمة "Should not load" في `evals/triggers.md`.

### ما لا أنصح به الآن

لا أنصح بدمج الحركة داخل Provenia بدل skill مستقلة. Provenia أصلاً 5,755 كلمة، وإضافة الـ probe والـ linters والموبايل ستجعلها ثقيلة. الفصل صحيح، المشكلة فقط في رسم الحدود.

## خارطة البناء

الخطة: 6 مراحل في نحو 12 يوم عمل، وكل مرحلة تنتهي ببوابة يمكن أن تفشل. الفرق الأكبر عن خطة الـ spec: الاختبارات تُكتب **قبل** SKILL.md، كما توصي [إرشادات Anthropic](https://platform.claude.com/docs/en/agents-and-tools/agent-skills/best-practices) ("Create evaluations BEFORE writing extensive documentation").

> [مخطط مضمّن في الوثيقة الأصلية: خارطة البناء · 6 مراحل و 6 بوابات]

المرحلة 0 ملوّنة لأنها الأهم: بدونها ستتعارض الـ skill الجديدة مع Provenia من أول يوم.

### المرحلة 0: العقد مع Provenia (يوم 1)

- [ ] اختر اسم الـ skill النهائي (أحرف صغيرة وشرطات، ≤ 64 حرفاً، بدون كلمة claude)
- [ ] اكتب `docs/CONTRACT.md`: من يملك ماذا، وأسماء الـ tokens المشتركة (`--motion-duration-*`، `--motion-ease-*`، `--motion-dir`)
- [ ] وحّد المنحنى مع Provenia C2 وابنِ الـ 4 مدد (70/150/240/380ms) داخل نطاقات Provenia
- [ ] PR صغير على Provenia: سطر إحالة في C2 + حالتان في "Should not load"

**فحص القبول:** نفس المنحنى والأسماء مكتوبة في مكانين بالضبط. **الخطر:** تترك هذا "للاحقاً". لا تفعل.

### المرحلة 1: الاختبارات أولاً (يوم 2)

- [ ] `evals/triggers.json`: نحو 20 طلباً (10 يجب أن تُفعّل، 10 لا)، نصف السلبية "near-miss" مثل "حسّن ألوان الـ modal" (Provenia) و"راجع إمكانية الوصول للصفحة" (Lumeni)
- [ ] قسّمها 60% train و 40% validation، وشغّل كل طلب 3 مرات
- [ ] `evals/tasks/`: 5 مهام حقيقية (dropdown، drawer، toast، زر حفظ، bottom sheet في Expo)
- [ ] شغّل المهام الخمس **بدون الـ skill** وسجّل النتائج

**فحص القبول:** ملف خط أساس يسجل كم من 5 نجح بدون الـ skill. إذا نجحت 5/5 بدونها، فالـ skill لا تضيف قيمة وتحتاج مهام أصعب.

### المرحلة 2: الهيكل و SKILL.md (يوم 3–4)

- [ ] انسخ من Lumeni: `check_repo.mjs`، `.github/workflows/ci.yml`، هيكل CHANGELOG و AGENTS.md
- [ ] SKILL.md بأقل من 1,200 كلمة: اكتشف المشروع ← قرر ← صِف ← نفّذ ← أثبت
- [ ] description بضمير الغائب، ≤ 1,024 حرفاً، مع حدود Provenia وLumeni
- [ ] حسّن الـ description حتى 5 دورات، واختر الأفضل على validation وليس الأخيرة

**فحص القبول:** ≥ 90% على validation، و `check_repo.mjs` يخرج 0، و CI أخضر.

### المرحلة 3: ملفات المراجع (يوم 5–7)

- [ ] `web-patterns.md`: جدول Baseline المصحح، Tailwind v4، Motion LazyMotion، GSAP + سطر الترخيص، React 19.3 ViewTransition
- [ ] `mobile-reanimated4.md`: فحص Expo SDK و New Arch، `cubicBezier()`، springs، `I18nManager.isRTL`، checklist يدوي للمحاكي
- [ ] `physics-and-budgets.md`: جدول ζ والـ pivot والـ stagger من تقرير البحث
- [ ] `diagnostic-rubric.md`: جدول التشخيص + مثال زر الحفظ + نموذج Motion Spec Record

**فحص القبول:** كل رقم وحالة متصفح بجانبه مصدر وتاريخ تحقق، وكل ميزة غير Baseline لها خطة بديلة.

### المرحلة 4: الـ probe والـ linter (يوم 8–10)

- [ ] `configs/stylelint-motion.config.mjs`
- [ ] `fixtures/bad-motion.html` بـ 5 أخطاء + حالة dir متداخل، و `good-motion.html`
- [ ] `scripts/interrupt_probe.mjs` (توقع 120–180 سطراً) + `interrupt_probe.test.mjs` للمنطق بدون متصفح
- [ ] 3 تشغيلات لكل فحص، الفشل = 2 من 3

**فحص القبول:** bad يفشل في كل الأخطاء المحقونة، good ينجح LTR و RTL، والنتيجة نفسها في 10 تشغيلات CI متتالية.

### المرحلة 5: إثبات حقيقي وإصدار (يوم 11–12)

- [ ] modal ويب حقيقي بالعربية والإنجليزية
- [ ] bottom sheet في تطبيق Expo حقيقي، مع تسجيل شاشة
- [ ] أعد المهام الخمس **مع الـ skill** وقارن بخط الأساس
- [ ] اكتب 5 طلبات جديدة لم تستخدم أبداً واختبر الـ trigger
- [ ] أصدر v1.0.0 مع CHANGELOG وREADME بـ GIF قبل/بعد

**فحص القبول:** الـ skill تتفوق على خط الأساس في 4 من 5 مهام على الأقل، والـ GIF يظهر الفرق. هذا الـ GIF هو ما يجذب الشركات.

### مؤجل إلى v1.1

إعداد Biome GritQL، `check_tokens_parity.mjs`، قراءة Lumeni لنتائج الـ probe، واختبار Maestro للموبايل.

## سؤال التحدي والخطوة التالية

**السر الهندسي:** الـ spec وتقرير البحث يتفقان على أن "Interruptibility" مهمة، لكن لا أحد منهما قال لماذا CSS transitions تنجح فيها تلقائياً بينما CSS animations (keyframes) تفشل. هذا بالضبط ما سيكشفه الـ probe.

**سؤال التحدي:** drawer يفتح بـ `transition: transform 240ms`، والمستخدم يضغط إغلاق بعد 80ms. نفس الـ drawer مبني مرة ثانية بـ `@keyframes slide-in` ثم `@keyframes slide-out`. أي نسخة ستقفز (teleport)، ولماذا؟ وما الذي سيقيسه `interrupt_probe.mjs` في كل حالة؟ فكّر قبل أن تبحث. تلميح: ماذا يعرف المتصفح عن "القيمة الحالية" في كل حالة؟

**الخطوة التالية المقترحة:** ابدأ بالمرحلة 0. أستطيع في thread منفصل أن أكتب `docs/CONTRACT.md` وأفتح PR صغيراً على Provenia لتوحيد المنحنى وأسماء الـ tokens، عندما تقرر اسم الـ skill.

### المصادر

كل الروابط في جدول الادعاءات فُتحت وقُرئت في 3 ديسمبر 2026. الملفات المحلية: `Provenia/skills/provenia/SKILL.md` (قسم C2)، `Provenia/evals/triggers.md`، `lumeni/SKILL.md`، `lumeni/scripts/dom_probe.mjs` و `check_repo.mjs` و `.github/workflows/ci.yml`. إضافة: [Agent Skills: optimizing descriptions](https://agentskills.io/skill-creation/optimizing-descriptions)، [Biome plugins](https://biomejs.dev/linter/plugins/)، [Playwright CLI skills](https://playwright.dev/agent-cli/skills).
