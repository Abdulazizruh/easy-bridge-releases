# Make your plugin work in Easy Bridge · اجعل إضافتك تعمل في Easy Bridge

## بالعربية

Easy Bridge تطبيق لـ Windows و Linux يشغّل محرك Homebridge نفسه من داخله. لذلك **إضافتك تعمل فيه كما هي**. ما يلزمك هو أن تظهر في متجره، وهذا يحتاج ملفًا واحدًا. Homebridge يتجاهل هذا الملف، فلا يتغير شيء عند مستخدمي Homebridge، ولا يمس توثيق إضافتك هناك.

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

### درجات المتجر

- **مفحوصة:** نجحت في الفحص الآلي، وتظهر في المتجر مع تنبيه قبل التثبيت.
- **موثّقة:** نجحت في الفحص، ولها 1,000 تنزيل شهريًا على الأقل، وإصدار خلال 6 أشهر، ووافق عليها صاحب Easy Bridge.
- الإضافة التي تفشل في الفحص لا تظهر في المتجر.

### 4. اختياري: التحكم بكل الخصائص

صفحة التحكم في Easy Bridge تعرض كل خصائص الجهاز، وفيها الخصائص التي لم تُظهرها في Apple Home. انسخ [examples/hostControl.js](examples/hostControl.js) إلى إضافتك، واستدعه سطرًا واحدًا من منصتك. لا يعمل إلا داخل Easy Bridge: تحت Homebridge لا يفتح اتصالًا ولا يكتب ملفًا ولا يكتب في السجل.

### صفحة الإعدادات

إذا كانت لإضافتك صفحة إعدادات خاصة (`homebridge-ui`) يعرضها Easy Bridge كما هي. وإذا لم تكن، يبني حقولها من `config.schema.json`.

## In English

Easy Bridge is a Windows and Linux app that runs the Homebridge engine itself, so **your plugin already runs in it as it is**. To show in its store, add one file. Homebridge ignores the file, so nothing changes for Homebridge users or your verification there.

1. **Add `easybridge.json` beside `package.json`** (example above; fields: `name`, `description` in Arabic and English, `icon` PNG up to 300 KB, `devices` from the [device standard](DEVICE-STANDARD.md), `behavior` `standard` or `own`, `addDevice` `settings`, `network` every web address you contact, optional `platform`).
2. **Add the keyword `easybridge`** to `package.json`, and keep `easybridge.json` in `files`.
3. **Publish on npm as usual.** The store picks it up within an hour and runs the automatic check: no install scripts, no known critical vulnerabilities, only the declared web addresses, a platform named in `config.schema.json`.
4. **Optional:** [examples/hostControl.js](examples/hostControl.js) shows every feature of your devices on the Control page, also the ones not in Apple Home. It works only inside Easy Bridge.

**Store tiers:** *checked* (passed the automatic check, shown with a warning before install) and *verified* (passed, at least 1,000 downloads a month, a release in the last 6 months, and approved by the Easy Bridge owner). A plugin that fails the check is not listed.

**Settings:** a plugin's own settings page (`homebridge-ui`) shows as it is; without one, Easy Bridge builds the fields from `config.schema.json`.
