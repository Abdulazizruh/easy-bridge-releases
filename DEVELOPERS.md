# Make your plugin work in Easy Bridge · اجعل إضافتك تعمل في Easy Bridge

## بالعربية

Easy Bridge تطبيق لـ Windows و Linux يشغّل محرك Homebridge نفسه من داخله. لذلك **إضافتك تعمل فيه كما هي**. ما يلزمك هو أن تظهر في متجره، وهذا يحتاج ملفًا واحدًا. Homebridge يتجاهل هذا الملف، فلا يتغير شيء عند مستخدمي Homebridge، ولا يمس توثيق إضافتك هناك.

### الشرط الأساسي: التوثيق في Homebridge

**المتجر يقبل حاليًا الإضافات الموثّقة في برنامج «Verified by Homebridge» فقط.** نعتمد مراجعة فريق Homebridge جهةً ثالثةً للثقة بالإضافة، ثم نشغّل فحصنا الآلي فوقها. والإضافة غير الموثّقة تبقى في قائمة الانتظار ولا تظهر للمستخدمين، حتى تُوثَّق في Homebridge.

- طريقة التوثيق ومعاييره عند Homebridge: https://github.com/homebridge/verified
- Easy Bridge مشروع مستقل، ولا يرتبط بفريق Homebridge، ولا يمثّله. وعبارة «موثّقة في Homebridge» في المتجر تنقل حالة الإضافة في قائمة Homebridge الرسمية كما هي.

### الطريقة الأسرع: أداة الانضمام

شغّل هذا السطر داخل مجلد إضافتك (بجانب `package.json`). الأداة تسألك أسئلة قصيرة، وتكتب `easybridge.json`، وتضيف الكلمة `easybridge`، وتشغّل فحوصات المتجر عندك قبل النشر، ولا تغيّر شيئًا آخر في إضافتك:

```
curl -fsSLO https://raw.githubusercontent.com/Abdulazizruh/easy-bridge-releases/main/tools/join.js && node join.js
```

على Windows اكتب `curl.exe` بدل `curl`. وبعدها انشر الإصدار على npm.

أو اتبع الخطوات يدويًا:

### 1. أضف `easybridge.json` بجانب `package.json`

```json
{
  "name": "Example Lights",
  "description": { "ar": "إضاءة Example عبر الشبكة المحلية.", "en": "Example lights over the local network." },
  "icon": "assets/icon.png",
  "devices": ["light", "switch"],
  "behavior": "standard",
  "addDevice": "settings",
  "network": ["api.example.com"]
}
```

| الحقل | معناه |
|---|---|
| `name` | الاسم في المتجر |
| `description` | وصف قصير بالعربية والإنجليزية |
| `icon` | مسار أيقونة PNG داخل الحزمة، حتى 300 كيلوبايت |
| `devices` | أنواع الأجهزة من [معيار الأجهزة](DEVICE-STANDARD.md) |
| `behavior` | `standard` لبطاقة Easy Bridge القياسية، أو `own` لخصائصك كما تسميها |
| `addDevice` | `settings`: زر «إضافة جهاز» يفتح صفحة إعدادات إضافتك |
| `network` | كل عنوان إنترنت تتصل به إضافتك. الفحص يقارنه بالعناوين في الكود |
| `platform` | اختياري: اسم المنصة، إذا لم يكن في `config.schema.json` |

### 2. أضف الكلمة `easybridge` إلى `keywords` في `package.json`، وتأكد أن `easybridge.json` داخل `files`

### 3. انشر الإصدار على npm كالعادة

يلتقط المتجر الإصدار خلال ساعة، ويشغّل الفحص الآلي:
- لا تشغّل الإضافة أوامر عند التثبيت (Easy Bridge يثبّت بدونها).
- لا توجد ثغرات حرجة معروفة في مكتباتها.
- تتصل فقط بالعناوين المذكورة في `network`.
- تذكر اسم منصتها في `config.schema.json`.

### من يظهر في المتجر، ودرجات التوثيق

القواعد كاملة في [سياسة المتجر](POLICIES.md). باختصار:

- **مكتبة Homebridge الموثّقة:** كل إضافة موثّقة في Homebridge تظهر في المتجر في الدرجة 1 تلقائيًا، ولو لم تضف ملفنا. بملفنا تنتقل لقسم «إضافات Easy Bridge» وتظهر بأيقونتها ووصفها العربي.
- **الدرجة 1 · موثّقة في Homebridge:** آليًا، متى كانت موثّقة في Homebridge ونجحت في فحصنا الآلي.
- **الدرجة 2 · موثّقة في Easy Bridge:** بقرار المتجر بعد تجربة فعلية، مع وصف عربي وإنجليزي واتباع [معيار الأجهزة](DEVICE-STANDARD.md).
- **الدرجة 3 · محترفة ★:** بقرار المتجر متى بلغت 75 نقطة أو أكثر في معادلة الجودة (التنزيلات، النجوم، التفرعات، حداثة الإصدار، صحة البلاغات، الاختبارات والبناء الآلي، `hostControl.js`، الوصفان والأيقونة). والأعلى نقاطًا في كل نوع جهاز تحمل شارة «الأفضل في فئته».
- **بانتظار التوثيق:** لم تُوثَّق في Homebridge بعد. لا تظهر للمستخدمين، وتظهر تلقائيًا بعد توثيقها. وصاحب Easy Bridge يستطيع قبول إضافة بعينها للتجربة قبل توثيقها.
- **فشلت في الفحص:** لا تظهر، حتى لو كانت موثّقة في Homebridge، وتعود تلقائيًا بعد الإصلاح.

نقاط إضافتك ونتيجة فحصها وأي قرار عليها تظهر في صفحتها العامة: [catalog/README.md](catalog/README.md). وللمتجر حق خفض الدرجة أو سحب التوثيق أو سحب الإضافة أو إيقاف نسخة منها عند المخالفة، ولك الاعتراض خلال 14 يومًا بالنموذج «اعتراض».

### 4. اختياري: التحكم بكل الخصائص

صفحة التحكم في Easy Bridge تعرض كل خصائص الجهاز، وفيها الخصائص التي لم تُظهرها في Apple Home. انسخ [examples/hostControl.js](examples/hostControl.js) إلى إضافتك، واستدعه سطرًا واحدًا من منصتك. لا يعمل إلا داخل Easy Bridge: تحت Homebridge لا يفتح اتصالًا ولا يكتب ملفًا ولا يكتب في السجل.

### صفحة الإعدادات

إذا كانت لإضافتك صفحة إعدادات خاصة (`homebridge-ui`) يعرضها Easy Bridge كما هي. وإذا لم تكن، يبني حقولها من `config.schema.json`.

## In English

Easy Bridge is a Windows and Linux app that runs the Homebridge engine itself, so **your plugin already runs in it as it is**. To show in its store, add one file. Homebridge ignores the file, so nothing changes for Homebridge users or your verification there.

**Basic requirement: Homebridge verification.** For now the store accepts only plugins in the official «Verified by Homebridge» list (https://github.com/homebridge/verified): the Homebridge team's review is the third party we rely on, and our automatic check runs on top. An unverified plugin waits, unseen by users, until Homebridge verifies it. Easy Bridge is an independent project, not affiliated with or endorsed by the Homebridge team; «Verified by Homebridge» in the store only repeats the plugin's status in Homebridge's official list.

**Quickest way:** run this in your plugin folder (beside `package.json`); it asks a few questions, writes `easybridge.json`, adds the keyword `easybridge`, runs the store's checks locally, and changes nothing else (on Windows type `curl.exe`):

```
curl -fsSLO https://raw.githubusercontent.com/Abdulazizruh/easy-bridge-releases/main/tools/join.js && node join.js
```

1. **Add `easybridge.json` beside `package.json`** (example above; fields: `name`, `description` in Arabic and English, `icon` PNG up to 300 KB, `devices` from the [device standard](DEVICE-STANDARD.md), `behavior` `standard` or `own`, `addDevice` `settings`, `network` every web address you contact, optional `platform`).
2. **Add the keyword `easybridge`** to `package.json`, and keep `easybridge.json` in `files`.
3. **Publish on npm as usual.** The store picks it up within an hour and runs the automatic check: no install scripts, no known critical vulnerabilities, only the declared web addresses, a platform named in `config.schema.json`.
4. **Optional:** [examples/hostControl.js](examples/hostControl.js) shows every feature of your devices on the Control page, also the ones not in Apple Home. It works only inside Easy Bridge.

**Who shows in the store, and the levels** (full rules in the [store policy](POLICIES.md)): every plugin verified by Homebridge shows at level 1 in the store's **Homebridge verified library**, even without our file; with an `easybridge.json` it moves to the "Easy Bridge plugins" section with its icon and Arabic description · **level 1, verified by Homebridge**, automatically, once Homebridge verified it and it passed our check · **level 2, verified in Easy Bridge**, the store's decision after a real trial, with Arabic and English descriptions and the [device standard](DEVICE-STANDARD.md) · **level 3, professional ★**, the store's decision at 75 points or more in the quality score (downloads, stars, forks, release recency, issue health, tests and build, `hostControl.js`, descriptions and icon); the highest score for each kind of device carries "Best in its category". *Waiting* (not yet verified by Homebridge) and *failed* plugins are not shown; the Easy Bridge owner can accept one plugin for a trial before its verification. Your score, check result and any decision show on your plugin's public page: [catalog/README.md](catalog/README.md). The store may lower or withdraw verification, remove a plugin or stop a version when the rules are broken; you may object within 14 days with the "Objection" form.

**Settings:** a plugin's own settings page (`homebridge-ui`) shows as it is; without one, Easy Bridge builds the fields from `config.schema.json`.
