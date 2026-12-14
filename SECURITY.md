# الأمان · Security — Easy Bridge

## بالعربية

- **التحديثات موقّعة:** كل تحديث للتطبيق وملف `EasyBridge.exe` يحمل توقيعًا رقميًا (Ed25519) بمفتاح Easy Bridge الخاص، والمفتاح العام مثبّت داخل التطبيق في `keys/easy-bridge.pub`. يرفض التطبيق أي تحديث بلا توقيع صحيح، حتى لو وُضع في هذا المستودع.
- **من أين تُبنى الملفات:** تُبنى ملفات Windows وحزمة التحديث وتوقَّع في بناء خاص، وهذا المستودع لا يملك ما يوقّع به. صورة Docker تُبنى هنا بعد التحقق من توقيع الحزمة، ومعها سجل مصدرها ومكوناتها (provenance و SBOM).
- **روابط التنزيل ثابتة:** إشعار التحديث يشير إلى ملفات الإصدار نفسه، ولا تتغير بعد نشرها.
- **الإبلاغ عن ثغرة:** افتح بلاغًا خاصًا من تبويب Security في هذا المستودع (Report a vulnerability)، ولا تنشر التفاصيل في بلاغ عام.

## In English

- **Signed updates:** every app update and every `EasyBridge.exe` carries an Ed25519 signature made with Easy Bridge's private key; the public key is pinned in the app (and in `keys/easy-bridge.pub`). The app refuses any update without a valid signature, even one placed in this repository.
- **Where files are built:** the Windows downloads and the update package are built and signed in a private build; this repository holds nothing that can sign. The Docker image is built here after the package's signature is checked, with provenance and an SBOM.
- **Immutable download links:** the update notice points at the release's own files, which do not change once published.
- **Reporting a vulnerability:** open a private report from this repository's Security tab (Report a vulnerability); please do not post details in a public issue.
