# ChatGPT for Legacy iOS — OpenRouter Native Edition (iPad 2 / iOS 9.3.5)

تطبيق iOS أصلي مكتوب بلغة Objective-C (متوافق مع معالج `armv7` ونظام iOS 9.0–9.3.5) ويعمل **100% عبر OpenRouter فقط**.

## بناء ملف `.ipa` مجاناً من المتصفح بدون Mac

1. أنشئ مستودعاً جديداً (Repository) في حسابك على GitHub.
2. ارفع جميع ملفات هذا المجلد (بما فيها مجلد `.github/workflows/build-ipa.yml`) إلى المستودع عبر المتصفح.
3. افتح تبويب **Actions** في المستودع واضغط على تشغيل الـ Workflow (أو يشتغل تلقائياً بعد الرفع).
4. بعد انتهاء البناء (حوالي دقيقة)، افتح النتيجة ونزّل ملف **`ChatGPTLegacy-iPad2-iOS9`** من قسم **Artifacts**؛ ستجد داخله ملف:
   - `ChatGPTLegacy-iPad2-iOS9-OpenRouter.ipa` (لتثبيته عبر **Filza + AppSync** أو Sideloadly)
   - وملف `.deb` جاهزاً أيضاً لـ Filza على الجيلبريك.
5. افتح التطبيق على الـ iPad 2، اضغط **Settings** وأدخل مفتاح OpenRouter الخاص بك (`sk-or-v1-...`).
