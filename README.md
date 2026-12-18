# Easy Bridge

تطبيق يربط أجهزة البيت الذكية بتطبيق Home من Apple وبـ Matter، والإضافات داخله. بدون تثبيت وبدون تنزيل Node.

**[تنزيل نسخة Windows — ملف واحد](https://github.com/Abdulazizruh/easy-bridge-releases/releases/latest/download/EasyBridge-windows-x64.exe)**

1. ضع `EasyBridge.exe` في أي مجلد، مثل `C:\EasyBridge`، وشغّله. أول تشغيل يأخذ دقيقة تقريبًا، وبعدها يفتح مباشرة.
2. امسح رمز الربط من صفحة «الربط مع HomeKit و Matter» بكاميرا الآيفون.

بجانب الملف يظهر مجلد واحد اسمه `EasyBridge-data`، وفيه الإعدادات والربط والإضافات والنسخ الاحتياطية والتحديثات. انقل الملف والمجلد معًا لتنقل كل شيء. التحديثات تصل من داخل التطبيق.

| الرئيسية | التحكم | الربط |
|---|---|---|
| ![الرئيسية](docs/home.png) | ![التحكم](docs/control.png) | ![الربط](docs/pairing.png) |

**من نسخة المجلد السابقة:** في النسخة القديمة اختر «حفظ النسخة كملف» من صفحة التحديثات والنسخ الاحتياطي، ثم في الملف الجديد اختر «استرجاع من ملف». يبقى الربط مع Home كما هو. نسخة المجلد ما زالت متاحة [هنا](https://github.com/Abdulazizruh/easy-bridge-releases/releases/latest/download/EasyBridge-windows-x64.zip).

## Linux و Raspberry Pi و CasaOS

نفس التطبيق بدون نافذة، يُفتح من المتصفح على المنفذ **8585** من أي جهاز في البيت، مثل Homebridge على 8581، ويعمل بجانبه بدون تعارض.

**CasaOS، من متجر خاص:** في متجر التطبيقات اختر إضافة مصدر، والصق هذا الرابط، ثم ثبّت Easy Bridge:

```
https://github.com/Abdulazizruh/easy-bridge-releases/releases/download/casaos/easy-bridge-casaos-store.zip
```

**CasaOS، تثبيت مخصص:** في متجر التطبيقات اضغط Custom Install ثم Import، والصق محتوى [ملف التثبيت](https://github.com/Abdulazizruh/easy-bridge-releases/releases/download/casaos/docker-compose.yml).

**Docker:**

```
docker run -d --name easy-bridge --network host --restart unless-stopped -v /opt/easy-bridge:/data ghcr.io/abdulazizruh/easy-bridge:latest
```

افتح `http://عنوان-الجهاز:8585`، واختر كلمة المرور في أول مرة.

**ZimaOS (ZimaBoard):** نفس طريقة CasaOS: أضف رابط المتجر الخاص أعلاه كمصدر في متجر التطبيقات، أو استخدم التثبيت المخصص.

**Synology:** في Container Manager أنشئ مشروعًا (Project) والصق [ملف التثبيت](https://github.com/Abdulazizruh/easy-bridge-releases/releases/download/casaos/docker-compose.yml)، وغيّر مسار المجلد `/DATA/AppData/$AppID/data` إلى مجلد عندك مثل `/volume1/docker/easy-bridge`. يعمل على أجهزة Synology بمعالج x86 أو ARM 64-bit.

**التحديثات موقّعة:** التطبيق لا يثبّت أي تحديث إلا إذا كان موقّعًا بمفتاح Easy Bridge. التفاصيل في [سياسة الأمان](SECURITY.md).

[سياسة الخصوصية](PRIVACY.md)

---

A desktop app that brings smart devices into Apple Home and Matter, with the plugins built in. Nothing to install.

**[Download for Windows — one file](https://github.com/Abdulazizruh/easy-bridge-releases/releases/latest/download/EasyBridge-windows-x64.exe)** — put `EasyBridge.exe` in any folder and run it (the first start takes about a minute). One folder, `EasyBridge-data`, appears beside it with the settings, pairings, plugins, backups and updates; move both together to move everything. Updates arrive inside the app. The [folder version](https://github.com/Abdulazizruh/easy-bridge-releases/releases/latest/download/EasyBridge-windows-x64.zip) is still available.

**Linux, Raspberry Pi, CasaOS:** the same app without a window, opened in the browser on port **8585**. In CasaOS add the app store source `https://github.com/Abdulazizruh/easy-bridge-releases/releases/download/casaos/easy-bridge-casaos-store.zip`, or use Custom Install with the [install file](https://github.com/Abdulazizruh/easy-bridge-releases/releases/download/casaos/docker-compose.yml). With Docker: `docker run -d --name easy-bridge --network host --restart unless-stopped -v /opt/easy-bridge:/data ghcr.io/abdulazizruh/easy-bridge:latest`. Choose the sign-in password the first time the page opens. **ZimaOS (ZimaBoard)** works the same as CasaOS. **Synology:** in Container Manager create a Project from the install file and change `/DATA/AppData/$AppID/data` to a folder of yours, such as `/volume1/docker/easy-bridge` (x86 or 64-bit ARM models).

**Signed updates:** the app installs no update unless it is signed with the Easy Bridge key; see the [security policy](SECURITY.md).

[Privacy policy](PRIVACY.md)

Copyright (c) 2026 Abdulazizruh. All rights reserved. See `LICENSE`.

## للمطورين: أضف إضافتك إلى متجر Easy Bridge · For plugin developers

Easy Bridge يشغّل محرك Homebridge نفسه، فإضافتك تعمل فيه كما هي. لتظهر في متجره، شغّل هذا السطر داخل مجلد إضافتك ثم انشر الإصدار على npm:

Easy Bridge runs the Homebridge engine itself, so your plugin already works in it. To show in its store, run this in your plugin folder, then publish on npm:

```
curl -fsSLO https://raw.githubusercontent.com/Abdulazizruh/easy-bridge-releases/main/tools/join.js && node join.js
```

**شرط أساسي:** المتجر يقبل حاليًا الإضافات الموثّقة في «Verified by Homebridge» فقط. · **Basic requirement:** for now the store accepts only plugins verified by Homebridge.

الشرح الكامل · Full guide: [DEVELOPERS.md](DEVELOPERS.md) · سياسة المتجر ودرجات التوثيق · Store policy and levels: [POLICIES.md](POLICIES.md) · معيار الأجهزة · Device standard: [DEVICE-STANDARD.md](DEVICE-STANDARD.md) · الإضافات ونقاطها · Plugins and scores: [catalog/README.md](catalog/README.md)

Easy Bridge مشروع مستقل، ولا يرتبط بفريق Homebridge أو فريق Home Assistant. · Easy Bridge is independent and not affiliated with the Homebridge or Home Assistant teams.
