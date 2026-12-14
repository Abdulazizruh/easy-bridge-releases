# Easy Bridge

تطبيق يربط أجهزة البيت الذكية بتطبيق Home من Apple وبـ Matter، والإضافات داخله. بدون تثبيت وبدون تنزيل Node.

**[تنزيل نسخة Windows](https://github.com/Abdulazizruh/easy-bridge-releases/releases/latest/download/EasyBridge-windows-x64.zip)**

1. فك الملف في أي مجلد، مثل `C:\EasyBridge`.
2. شغّل `EasyBridge.exe`.
3. امسح رمز الربط من صفحة «الربط مع HomeKit و Matter» بكاميرا الآيفون.

التحديثات تصل من داخل التطبيق.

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

[سياسة الخصوصية](PRIVACY.md)

---

A desktop app that brings smart devices into Apple Home and Matter, with the plugins built in. Nothing to install.

**[Download for Windows](https://github.com/Abdulazizruh/easy-bridge-releases/releases/latest/download/EasyBridge-windows-x64.zip)** — unzip anywhere and run `EasyBridge.exe`. Updates arrive inside the app.

**Linux, Raspberry Pi, CasaOS:** the same app without a window, opened in the browser on port **8585**. In CasaOS add the app store source `https://github.com/Abdulazizruh/easy-bridge-releases/releases/download/casaos/easy-bridge-casaos-store.zip`, or use Custom Install with the [install file](https://github.com/Abdulazizruh/easy-bridge-releases/releases/download/casaos/docker-compose.yml). With Docker: `docker run -d --name easy-bridge --network host --restart unless-stopped -v /opt/easy-bridge:/data ghcr.io/abdulazizruh/easy-bridge:latest`. Choose the sign-in password the first time the page opens. **ZimaOS (ZimaBoard)** works the same as CasaOS. **Synology:** in Container Manager create a Project from the install file and change `/DATA/AppData/$AppID/data` to a folder of yours, such as `/volume1/docker/easy-bridge` (x86 or 64-bit ARM models).

[Privacy policy](PRIVACY.md)

Copyright (c) 2026 Abdulazizruh. All rights reserved. See `LICENSE`.
