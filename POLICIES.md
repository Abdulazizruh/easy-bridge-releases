# سياسات وقواعد متجر Easy Bridge · Easy Bridge store policy

النسخة 1.1 · تاريخ النفاذ 19 ديسمبر 2026 · Version 1.1 · Effective 19 December 2026

الجديد في 1.1: «مكتبة Homebridge الموثّقة» في المتجر (البند 2-أ). · New in 1.1: the "Homebridge verified library" in the store (section 2a).

- [بالعربية](#بالعربية)
- [In English](#in-english)

---

## بالعربية

### 1. الغرض والنطاق والمبادئ

هذه السياسة تحدد من يدخل متجر Easy Bridge، وكيف يُوثَّق، ومتى يُسحب توثيقه أو يُحذف. تنطبق على كل إضافة تظهر في المتجر، وعلى أصحاب الإضافات، وعلى المستخدمين الذين يثبّتونها.

- **الأمان أولًا:** الإضافة تعمل بصلاحيات الجسر على جهاز المستخدم، فلا ندرج إضافة لا نثق بها.
- **ثقة من طرف ثالث:** نعتمد في البداية توثيق جهة معروفة (برنامج Verified by Homebridge)، وفوقه فحصنا الآلي.
- **Homebridge نظيف:** شرط الانضمام ملف واحد يتجاهله Homebridge، فلا يتغير شيء عند مستخدميه.
- **الوضوح للجميع:** المستخدم يرى درجة كل إضافة وسببها، وصاحب الإضافة يرى نتيجة فحصه وسبب أي قرار.
- **القرار النهائي لإدارة المتجر:** الإدراج والتوثيق والسحب قرارات إدارة Easy Bridge، مع حق الاعتراض لصاحب الإضافة.

### 2. شروط الإدراج في المتجر

للمتجر قسمان: «إضافات Easy Bridge» لمن انضم بملف `easybridge.json`، و«مكتبة Homebridge الموثّقة» (البند 2-أ). لا تظهر إضافة في قسم Easy Bridge إلا إذا حققت كل الشروط التالية. الفحص الآلي يتحقق منها كل ساعة، والإضافة التي يفشل فيها شرط واحد لا تظهر.

| الشرط | يتحقق منه |
|---|---|
| موثّقة في Homebridge (Verified by Homebridge) — شرط أساسي في المرحلة الأولى، ما عدا إضافات Easy Bridge | الفحص الآلي من القائمة الرسمية |
| منشورة على npm، ومصدرها مفتوح في مستودع GitHub عام | الفحص الآلي |
| فيها ملف `easybridge.json` صحيح، والكلمة `easybridge` في `keywords` | الفحص الآلي |
| لا تشغّل أوامر وقت التثبيت (preinstall / install / postinstall) | الفحص الآلي |
| لا توجد فيها ثغرات حرجة معروفة في مكتباتها | الفحص الآلي (npm audit) |
| تتصل فقط بعناوين الإنترنت المذكورة في `network` | الفحص الآلي |
| تذكر اسم منصتها (`pluginAlias`) في `config.schema.json` | الفحص الآلي |
| رخصتها مفتوحة المصدر ومعروفة (MIT أو Apache-2.0 أو ما يماثلهما) | المراجعة |
| لا تجمع بيانات المستخدم ولا ترسلها لطرف ثالث إلا لتشغيل الجهاز، ويُذكر ذلك في وصفها | المراجعة والبلاغات |
| لا تعرض إعلانات، ولا تخفي ميزاتها الأساسية خلف دفع داخل الإضافة | المراجعة والبلاغات |

#### 2-أ. مكتبة Homebridge الموثّقة

كل إضافة وثّقها فريق Homebridge تظهر في قسم «مكتبة Homebridge الموثّقة» في الدرجة 1، ولو لم تنضم بملفنا، بالشروط التالية:

- موثّقة في قائمة Homebridge الرسمية، وليست مخفية فيها.
- لا تشغّل أوامر وقت التثبيت، وليست مهجورة (deprecated) على npm. الفحص الخفيف يتحقق من ذلك مرة كل يوم، والفحص الكامل يجري وقت تثبيتها.
- التي يعلّمها Homebridge «غير مصانة» تظهر بشارة صفراء، وفي آخر القائمة، ويطلب التطبيق تأكيدًا قبل تثبيتها.
- التي غيّرت اسمها تظهر باسمها الجديد.
- لا ننسخ أيقونات Homebridge ولا أيقونات أصحاب الإضافات: تظهر بشعار نوع الجهاز، إلى أن يرسل صاحبها أيقونته في ملفه.
- يجري عليها كل ما في البند 5 (حقوق المنصة)، ويُسحب أي منها خلال 7 أيام من طلب صاحبها.

الدرجتان 2 و 3 لا تُمنحان إلا لمن انضم بملف `easybridge.json`.

طريقة الانضمام: سطر واحد يشغّله صاحب الإضافة في مجلدها ([`tools/join.js`](tools/join.js))، يكتب الملف ويفحصها قبل النشر. ثم ينشر الإصدار على npm. التفاصيل في [DEVELOPERS.md](DEVELOPERS.md).

### 3. درجات التوثيق الثلاث

لكل إضافة في المتجر درجة واحدة تظهر على بطاقتها، وكل درجة تشمل شروط الدرجة التي قبلها. الدرجة الأولى تُمنح آليًا، والثانية والثالثة بقرار إدارة المتجر.

| الدرجة | الشارة على البطاقة | الشروط | من يمنحها |
|---|---|---|---|
| 1. موثّقة بمرجع | «موثّقة في Homebridge» | شروط الإدراج كلها، ومنها التوثيق في Homebridge | الفحص الآلي، كل ساعة |
| 2. موثّقة في Easy Bridge | «موثّقة في Easy Bridge» | الدرجة 1، ثم: تجربة فعلية على Windows و Linux (التثبيت، صفحة الإعدادات، ظهور الأجهزة في Apple Home)، ووصف بالعربية والإنجليزية، واتباع معيار الأجهزة (`behavior: standard`)، والرد على البلاغات خلال 14 يومًا | إدارة المتجر بعد التجربة |
| 3. موثّقة محترفة | «محترفة» ★، و«الأفضل في فئته» للأعلى نقاطًا في كل نوع جهاز | الدرجة 2، ثم 75 نقطة أو أكثر في معادلة الجودة أدناه | الفحص الآلي يرشّح، وإدارة المتجر تعتمد |

إضافات Easy Bridge نفسها (Samsung Local و Tuya Easy و Sensibo Easy) تحمل شارة «من Easy Bridge»، وتخضع لنفس الفحص ونفس معادلة الجودة.

#### معادلة الجودة (من 100 نقطة)

الفحص الآلي يحسبها من بيانات عامة على GitHub و npm (أرقام GitHub تُحدَّث مرة كل يوم)، وتظهر لصاحب الإضافة مفصّلة في [صفحتها العامة](catalog/README.md)، وللمستخدم عند الضغط على شارتها في المتجر.

| المعيار | النقاط | طريقة الحساب |
|---|---|---|
| التنزيلات الشهرية على npm | 25 | 25 نقطة عند 10,000 تنزيل أو أكثر، وتنقص تدريجيًا حتى 0 عند 100 تنزيل |
| النجوم على GitHub | 15 | 15 نقطة عند 200 نجمة أو أكثر، تدريجيًا |
| التفرعات (Forks) على GitHub | 5 | 5 نقاط عند 30 تفرعًا أو أكثر، تدريجيًا |
| حداثة آخر إصدار | 15 | كاملة خلال 3 أشهر، ونصفها خلال 6 أشهر، وصفر بعدها |
| صحة البلاغات | 15 | نسبة البلاغات المغلقة إلى كل البلاغات في آخر 6 أشهر، وكاملة إذا لم تُفتح بلاغات |
| الاختبارات والبناء الآلي | 10 | 5 لوجود اختبارات، و 5 لنجاح آخر بناء آلي على GitHub Actions |
| التحكم بكل الخصائص | 10 | دعم ملف `hostControl.js` |
| الوصف بالعربية والإنجليزية والأيقونة | 5 | 2 للوصف العربي، و 2 للإنجليزي، و 1 للأيقونة في `easybridge.json` |

«الأفضل في فئته»: الإضافة المحترفة صاحبة أعلى نقاط في كل نوع جهاز من [معيار الأجهزة](DEVICE-STANDARD.md) (مكيفات، إضاءة، مقابس...). تُحدَّث تلقائيًا، وتنتقل إذا تجاوزتها إضافة أخرى. وإذا نزلت نقاط إضافة محترفة عن 75، تنزل إلى الدرجة 2 تلقائيًا حتى تعود.

### 4. التزامات صاحب الإضافة

بإدراج إضافته في المتجر، يلتزم صاحبها بما يلي:

1. **الصدق في ملف التعريف:** أنواع الأجهزة والعناوين في `network` تطابق ما تفعله الإضافة فعلًا.
2. **التغيير المعلن:** أي تغيير في السلوك أو البيانات أو العناوين يُذكر في ملاحظات الإصدار، ويُحدَّث له `easybridge.json`.
3. **الأمان:** الثغرة الأمنية المبلَّغ عنها تُصلح خلال 14 يومًا، والحرجة خلال 72 ساعة، أو يُبلَّغ المتجر بخطة إصلاحها.
4. **الصيانة:** الرد على البلاغات، وإصدار يعمل مع آخر نسخة من محرك Homebridge.
5. **المحافظة على الشروط:** إذا سُحب توثيق Homebridge عن الإضافة، أو فشلت في الفحص، تنزل درجتها تلقائيًا حتى يُصلح السبب.
6. **التواصل:** بريد أو حساب GitHub يصل إليه المتجر عند الحاجة.

### 5. حقوق المنصة عند المخالفة

لإدارة متجر Easy Bridge الحق في خفض درجة التوثيق أو إلغائها، وفي سحب الإضافة من المتجر أو إيقاف نسخة منها، إذا خالفت هذه السياسة. القرار يتناسب مع خطورة المخالفة:

| المستوى | أمثلة | الإجراء | المهلة |
|---|---|---|---|
| بسيطة | وصف ناقص، عنوان إنترنت غير مذكور في `network`، تأخر الرد على البلاغات | تنبيه لصاحب الإضافة على GitHub | 30 يومًا للإصلاح، ثم تنخفض الدرجة تلقائيًا |
| جسيمة | إخفاء سلوك عن الوصف، ثغرة عالية لم تُصلح في مهلتها، سحب توثيق Homebridge | خفض الدرجة أو إلغاء التوثيق، وتنبيه المستخدمين المثبّتين | فوري، ويعود بعد الإصلاح |
| حرجة | كود ضار، جمع بيانات دون إفصاح، ثغرة حرجة مستغلة، انتحال إضافة أخرى | سحب الإضافة من المتجر، وإيقاف النسخة المخالفة، وتنبيه المستخدمين المثبّتين لإزالتها | فوري |

- **إيقاف نسخة بعينها:** يمكن إيقاف نسخة مخالفة مع إبقاء الإضافة، فلا يثبّتها التطبيق ولا يحدّث إليها.
- **التوثيق منحة وليس حقًا مكتسبًا:** يجوز مراجعته في أي وقت، وتُعاد مراجعة الدرجتين 2 و 3 كل 6 أشهر.
- **الحذف بطلب صاحبها:** تُسحب أي إضافة من المتجر خلال 7 أيام من طلب صاحبها.

### 6. ما يراه كل طرف، والاعتراض

| الطرف | ما يراه | أين |
|---|---|---|
| المستخدم | درجة كل إضافة بشاراتها على بطاقتها، ونقاطها بتفاصيلها عند الضغط على الشارة | متجر الإضافات في التطبيق |
| المستخدم الذي ثبّت إضافة سُحبت | تنبيه أصفر (جسيمة) أو أحمر (حرجة) بالسبب، مع زر «إزالة الإضافة». التحديث التلقائي يتوقف لها | الرئيسية وصفحة الإضافات |
| صاحب الإضافة | درجته، ونقاطه في معادلة الجودة بندًا بندًا، ونتيجة الفحص، وسبب أي قرار ومهلته | صفحة عامة لكل إضافة في [`catalog/plugins`](catalog/README.md)، وبلاغ على GitHub عند أي تنبيه |
| إدارة المتجر | الطلبات والمخالفات والقرارات كبطاقات، لكل بطاقة أزرارها: توثيق، محترفة، تنبيه، خفض، سحب التوثيق، سحب من المتجر، إيقاف نسخة، رفع القرار | صفحة «للمطورين» في وضع المالك، وملخص يومي على الجوال |

**الاعتراض:** لصاحب الإضافة الاعتراض على أي قرار خلال 14 يومًا بفتح بلاغ بالنموذج [«اعتراض»](https://github.com/Abdulazizruh/easy-bridge-releases/issues/new?template=objection.yml) في هذا المستودع. يُرد عليه خلال 7 أيام، والقرار بعده نهائي. ومن أصلح السبب يعود تلقائيًا مع أول فحص ناجح، إلا بعد مخالفة حرجة فيعود بمراجعة يدوية.

**البلاغ عن إضافة:** أي مستخدم يبلّغ عن مخالفة بالنموذج [«بلاغ عن إضافة»](https://github.com/Abdulazizruh/easy-bridge-releases/issues/new?template=report.yml) في المستودع نفسه، والبلاغ الأمني يُرسَل بشكل خاص حسب [SECURITY.md](SECURITY.md).

### 7. الخصوصية والاستقلالية وإخلاء المسؤولية

- **الخصوصية:** المتجر لا يجمع بيانات عن المستخدمين. الفحص يعمل على بيانات عامة في GitHub و npm، والإضافات تنزل من npm مباشرة إلى جهاز المستخدم. التفاصيل في [PRIVACY.md](PRIVACY.md).
- **الاستقلالية:** Easy Bridge مشروع مستقل، ولا يرتبط بفريق Homebridge أو فريق Home Assistant، ولا يمثّلهما. عبارة «موثّقة في Homebridge» تنقل حالة الإضافة في قائمتهم الرسمية كما هي، ولا نستخدم شعاراتهم.
- **الملكية:** كل إضافة ملك صاحبها وتحت رخصته. المتجر يعرضها ويدلّ عليها فقط، ولا يعيد توزيع كودها.
- **إخلاء المسؤولية:** التوثيق يعني أن الإضافة اجتازت الفحص والمراجعة في وقتها، ولا يعني ضمانًا لعملها أو سلامتها في كل الأحوال. المستخدم يثبّت الإضافات على مسؤوليته.
- **تحديث السياسة:** للسياسة رقم نسخة وتاريخ. التغيير الذي يضيف التزامًا على أصحاب الإضافات يُعلَن في هذا المستودع قبل تطبيقه بـ 30 يومًا، إلا التغييرات الأمنية العاجلة. والتغيير الذي يوسّع المتجر دون التزام جديد، مثل النسخة 1.1، يُطبَّق عند إعلانه.
- **المرحلة التالية:** شرط توثيق Homebridge يُراجَع بعد 6 أشهر، لفتح الباب للإضافات الجديدة بتوثيق Easy Bridge وحده، وإضافة مراجع أخرى مثل قائمة HACS الافتراضية عند بدء دعم Home Assistant.

---

## In English

### 1. Purpose, scope and principles

This policy sets who enters the Easy Bridge store, how a plugin is verified, and when its verification is withdrawn or it is removed. It applies to every plugin shown in the store, to plugin owners, and to the users who install them.

- **Security first:** a plugin runs with the bridge's permissions on the user's computer, so we list no plugin we do not trust.
- **Third-party trust:** at first we rely on a known verifier (the Verified by Homebridge programme), with our automatic check on top.
- **Homebridge stays clean:** joining takes one file that Homebridge ignores, so nothing changes for Homebridge users.
- **Clear to everyone:** users see each plugin's level and why; owners see their check result and the reason for any decision.
- **The store decides:** listing, verification and removal are decisions of Easy Bridge's store management, and the owner may object.

### 2. Conditions to be listed

The store has two sections: "Easy Bridge plugins", for plugins that joined with an `easybridge.json`, and the "Homebridge verified library" (section 2a). A plugin shows in the Easy Bridge section only when it meets every condition below. The automatic check runs every hour, and a plugin failing any one condition is not shown.

| Condition | Checked by |
|---|---|
| Verified by Homebridge — a basic condition in this first phase, except for Easy Bridge's own plugins | Automatic check, from the official list |
| Published on npm, with its source open in a public GitHub repository | Automatic check |
| A valid `easybridge.json`, and the word `easybridge` in `keywords` | Automatic check |
| Runs no commands at install (preinstall / install / postinstall) | Automatic check |
| No known critical vulnerabilities in its libraries | Automatic check (npm audit) |
| Contacts only the internet addresses listed in `network` | Automatic check |
| Names its platform (`pluginAlias`) in `config.schema.json` | Automatic check |
| A known open-source licence (MIT, Apache-2.0 or similar) | Review |
| Collects or sends no user data to third parties except to run the device, and says so in its description | Review and reports |
| Shows no ads, and puts none of its core features behind an in-plugin payment | Review and reports |

#### 2a. The Homebridge verified library

Every plugin the Homebridge team verified shows in the "Homebridge verified library" section at level 1, even without our file, on these conditions:

- It is verified in Homebridge's official list and not hidden there.
- It runs no commands at install and is not deprecated on npm. A light check confirms this once a day; the full check runs when it is installed.
- One Homebridge marks as unmaintained shows with a yellow badge, at the end of the list, and the app asks for confirmation before installing it.
- One that moved to a new name shows under the new name.
- We copy no icons, neither Homebridge's nor the owners': each shows the symbol of its kind of device until its owner sends an icon in their file.
- Everything in section 5 (the platform's rights) applies, and any of them is removed within 7 days of its owner's request.

Levels 2 and 3 are given only to plugins that joined with an `easybridge.json`.

How to join: one line the owner runs in the plugin's folder ([`tools/join.js`](tools/join.js)) writes the file and checks the plugin before publishing; then the release is published on npm. Details in [DEVELOPERS.md](DEVELOPERS.md).

### 3. The three levels of verification

Every plugin in the store has one level, shown on its card; each level includes the conditions of the one before. Level 1 is given automatically; levels 2 and 3 by the store's decision.

| Level | Badge on the card | Conditions | Given by |
|---|---|---|---|
| 1. Verified by reference | "Verified by Homebridge" | All listing conditions, including Homebridge verification | Automatic check, hourly |
| 2. Verified in Easy Bridge | "Verified in Easy Bridge" | Level 1, plus: a real trial on Windows and Linux (install, settings page, devices in Apple Home), a description in Arabic and English, following the device standard (`behavior: standard`), and answering issues within 14 days | Store management, after the trial |
| 3. Professional | "Professional" ★, and "Best in its category" for the highest score in each kind of device | Level 2, plus 75 points or more in the quality score below | Proposed by the automatic check, approved by store management |

Easy Bridge's own plugins (Samsung Local, Tuya Easy and Sensibo Easy) carry the "By Easy Bridge" badge and go through the same check and the same quality score.

#### Quality score (out of 100)

The automatic check computes it from public GitHub and npm figures (GitHub's are refreshed once a day). The owner sees it item by item on the plugin's [public page](catalog/README.md); users see it by pressing the plugin's badges in the store.

| Criterion | Points | How it is computed |
|---|---|---|
| Monthly npm downloads | 25 | 25 at 10,000 or more, decreasing gradually to 0 at 100 |
| GitHub stars | 15 | 15 at 200 stars or more, gradually |
| GitHub forks | 5 | 5 at 30 forks or more, gradually |
| Latest release | 15 | Full within 3 months, half within 6 months, zero after |
| Issue health | 15 | Closed issues over all issues opened in the last 6 months; full when none were opened |
| Tests and automatic build | 10 | 5 for tests, 5 for a passing latest build on GitHub Actions |
| Full control | 10 | Support for a `hostControl.js` file |
| Arabic and English description, and icon | 5 | 2 for the Arabic description, 2 for the English one, 1 for the icon in `easybridge.json` |

"Best in its category": the professional plugin with the highest score for each kind of device in the [device standard](DEVICE-STANDARD.md) (air conditioners, lights, plugs…). It updates automatically and moves when another plugin passes it. A professional plugin whose score falls under 75 returns to level 2 automatically until it is back.

### 4. The owner's commitments

By having a plugin listed, its owner commits to:

1. **An honest manifest:** the device types and the addresses in `network` match what the plugin really does.
2. **Announced changes:** any change in behaviour, data or addresses is stated in the release notes, and `easybridge.json` is updated for it.
3. **Security:** a reported vulnerability is fixed within 14 days, a critical one within 72 hours, or the store is told the plan to fix it.
4. **Upkeep:** answering issues, and a release that works with the latest Homebridge engine.
5. **Keeping the conditions:** if Homebridge withdraws its verification, or the plugin fails the check, its level drops automatically until the cause is fixed.
6. **Contact:** an email or GitHub account the store can reach when needed.

### 5. The platform's rights when the rules are broken

Easy Bridge store management may lower or withdraw a plugin's verification, remove it from the store, or stop one of its versions when it breaks this policy. The action fits how serious the breach is:

| Level | Examples | Action | Time |
|---|---|---|---|
| Minor | Incomplete description, an address missing from `network`, slow answers to issues | A warning to the owner on GitHub | 30 days to fix, then the level drops automatically |
| Serious | Behaviour hidden from the description, a high vulnerability not fixed in time, Homebridge verification withdrawn | Lower or withdraw the verification, and tell the users who installed it | Immediate; returns once fixed |
| Critical | Harmful code, undisclosed data collection, an exploited critical vulnerability, impersonating another plugin | Remove from the store, stop the offending version, and tell installed users to remove it | Immediate |

- **Stopping one version:** an offending version can be stopped while the plugin stays; the app will not install it or update to it.
- **Verification is granted, not earned for good:** it may be reviewed at any time, and levels 2 and 3 are reviewed every 6 months.
- **Removal at the owner's request:** any plugin is removed from the store within 7 days of its owner's request.

### 6. What each party sees, and objections

| Party | Sees | Where |
|---|---|---|
| User | Each plugin's level as badges on its card, and its score in detail by pressing the badges | The plugin store in the app |
| User who installed a withdrawn plugin | A yellow (serious) or red (critical) notice with the reason and a "Remove plugin" button; its automatic updates stop | Home and the plugins page |
| Plugin owner | Its level, its quality score item by item, its check result, and the reason and deadline of any decision | A public page per plugin under [`catalog/plugins`](catalog/README.md), and a GitHub issue with any warning |
| Store management | Requests, breaches and decisions as cards, each with its own buttons: verify, professional, warn, lower, withdraw verification, remove from the store, stop a version, lift the decision | The "For developers" page in owner mode, and a daily summary on the phone |

**Objections:** the owner may object to any decision within 14 days by opening an issue with the ["Objection"](https://github.com/Abdulazizruh/easy-bridge-releases/issues/new?template=objection.yml) form in this repository. It is answered within 7 days, and the decision is then final. A plugin whose cause is fixed returns automatically with the first passing check, except after a critical breach, when it returns by manual review.

**Reporting a plugin:** any user can report a breach with the ["Report a plugin"](https://github.com/Abdulazizruh/easy-bridge-releases/issues/new?template=report.yml) form in the same repository; security reports go privately, as [SECURITY.md](SECURITY.md) explains.

### 7. Privacy, independence and disclaimer

- **Privacy:** the store collects no data about users. The check runs on public GitHub and npm data, and plugins download from npm straight to the user's computer. Details in [PRIVACY.md](PRIVACY.md).
- **Independence:** Easy Bridge is an independent project, not affiliated with or representing the Homebridge or Home Assistant teams. "Verified by Homebridge" reports the plugin's status in their official list as it is, and we use none of their logos.
- **Ownership:** each plugin belongs to its owner under its licence. The store only shows it and points to it; it does not redistribute its code.
- **Disclaimer:** verification means the plugin passed the check and review at that time; it is not a guarantee that it works or is safe in every case. Users install plugins at their own risk.
- **Policy updates:** the policy has a version and a date. A change that adds an obligation on plugin owners is announced in this repository 30 days before it applies, except urgent security changes. A change that widens the store with no new obligation, like version 1.1, applies when announced.
- **Next phase:** the Homebridge verification condition will be reviewed after 6 months, to open the store to new plugins with Easy Bridge verification alone, and to add other references such as the default HACS list once Home Assistant support starts.
