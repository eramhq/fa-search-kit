---
title: "دستورکارها و رفع مشکل"
description: "نتیجه‌ها را امن برجسته کنید، واژه‌نامه را گسترش دهید، چارچوب‌های رایج را متصل کنید و خطاها را عیب‌یابی کنید."
---

# دستورکارها و رفع مشکل

وقتی نتیجه‌ای پیدا نمی‌شود، پیش از تغییر رتبه‌بندی یا فعال کردن تطبیق تقریبی، عبارت‌های جستجو و سند نمایه‌شده را بررسی کنید. نمونه‌های [نمایه‌سازی](indexing.md) تفاوت دو حالت را نشان می‌دهند.

## برجسته‌سازی نتیجه برای هر موتور جستجو

از `fa-search-kit/highlight` (اختیاری؛ در صورت وارد نکردن صفر بایت به بسته اضافه می‌کند) برای گرفتن محدوده‌های ادغام‌شده UTF-16، قطعه‌های متن ساده یا چکیده متمرکز روی متن اصلی بدون HTML خام و `innerHTML` استفاده کنید:

```js
import { highlightRanges, highlightParts, excerpt } from "fa-search-kit/highlight";
console.log(JSON.stringify(highlightRanges("😀 كتابهاي قديمي", "کتاب"))); // => [[3,10]]
console.log(JSON.stringify(highlightParts("آیفون16 پرو", "آیفون ۱۶"))); // => [{"text":"آیفون16","match":true},{"text":" پرو","match":false}]
console.log(JSON.stringify(excerpt("متن اول برای نمونه كتابهاي قديمي در پایان", "کتاب", { words: 3 }))); // => [{"text":"نمونه ","match":false},{"text":"كتابهاي","match":true},{"text":" قديمي","match":false}]
```

هنگام استفاده از تحلیلگر سفارشی یا پروفایل کامل، گزینه `{ analyzer }` را بدهید و برای موتورهای پیشوندی مانند Pagefind یا حالت پیشوندی MiniSearch گزینه `{ prefix: true }` را فعال کنید.

## افزودن واژه‌های برند و مترادف‌های دامنه

برای محافظت از نام برندها و واژه‌های تخصصی یا تعریف مترادف بدون تغییر دادن نمونه مشترک `lexicon`، از `extendLexicon` در `fa-search-kit/lexicon` استفاده کنید:

```js
import { createAnalyzer } from "fa-search-kit";
import { lexicon, extendLexicon } from "fa-search-kit/lexicon";
const shopLexicon = extendLexicon(lexicon, {
  keep: ["اسنوا"],
  synonyms: [["گوشی", "موبایل", "تلفن"]],
});
const analyzer = createAnalyzer({ profile: "full", lexicon: shopLexicon });
console.log(JSON.stringify(analyzer.analyze("موبایلها اسنوا", { mode: "query" }))); // => ["گوشی","اسنوا"]
```

ورودی‌ها خودکار یکسان‌سازی می‌شوند (حروف عربی، اعراب و نیم‌فاصله). با هر تغییر در واژه‌نامه سفارشی، نمایه جستجو را دوباره بسازید.

## الگوی اتصال به چارچوب‌های رایج

بیشتر چارچوب‌های مستندات و سایت ایستا از یکی از موتورهای پشتیبانی‌شده استفاده می‌کنند:

- **VitePress (MiniSearch):** خروجی `faMiniSearch({ profile: "full", lexicon })` را در `themeConfig.search.options.miniSearch` قرار دهید (هر دو بخش `options` و `searchOptions`، و در صورت نیاز به جستجوی لحظه‌ای هنگام تایپ `prefix: true` را نگه دارید).
- **Astro Starlight / Nextra (Pagefind):** دستور `npx fa-search-kit-pagefind dist --profile full --verbs lemma` را پس از ساخت چارچوب و پیش از `npx pagefind --site dist` اجرا کنید و `fa.processTerm` و `fa.processResult` را به Pagefind UI یا پنجره جستجوی خود بدهید.
- **Fumadocs (Orama):** هنگام ساخت پایگاه Orama مقدار `components: { tokenizer: faTokenizer({ profile: "full", lexicon }) }` را بدهید و گزینه `language` را حذف کنید. اگر به تکمیل پیشوندی هنگام تایپ متکی هستید، `exactTerms: false` بگذارید و رتبه‌بندی را روی محتوای خود بسنجید.
- **جستجوی لحظه‌ای همراه با اصلاح:** پیش از فراخوانی `rescueSearch` ورودی را تاخیر دهید (برای نمونه 200 تا 300 میلی‌ثانیه) و پاسخ درخواست‌های قدیمی را کنار بگذارید تا تایپ نیمه‌تمام باعث بررسی املایی ناخواسته نشود.

## مشکل‌های رایج اتصال

- full هنگام شروع خطا می‌دهد: `lexicon` را صریح وارد کنید و همراه `profile: "full"` بدهید.
- نتیجه پس از استقرار تغییر می‌کند: تنظیمات و نسخه بسته در نمایه و جستجو را مقایسه کنید، سپس خروجی‌های سازگار را با هم بسازید و مستقر کنید.
- Pagefind بن‌ها یا عنوان عجیب نشان می‌دهد: پیش از نمایه‌سازی آماده‌سازی را انجام دهید و پس از دریافت هر نتیجه `processResult` را اجرا کنید. زبان صفحه اصلی باید `fa` باشد.
- صفحه مورد انتظار در Pagefind نیست: `data-pagefind-body`، نشانگرهای ignore، نشانی بسته تولیدشده، ارائه HTTP و خطاهای ساخت را بررسی کنید.
- MiniSearch شکل‌های مختلف را از دست می‌دهد: هنگام افزودن تنظیمات، `fa.searchOptions` را ادغام کنید.
- Orama تنظیمات را رد می‌کند: همراه توکن‌ساز سفارشی `language` ندهید و `exact: true` آن را جایگزین `exactTerms` نکنید.
- FlexSearch بخش‌های ترکیب را پیدا نمی‌کند: اگر جایگزین‌های نمایه را می‌خواهید، از نوشتن هم‌زمان `faDocument` استفاده کنید، نه `faEncode` یا worker و نوشتن ناهم‌زمان.
- رفتار عبارت در Lunr متفاوت است: `fa.search` را فراخوانی کنید، نه `index.search`.
- اصلاح پیشنهاد مفیدی ندارد: واژه‌های جمع‌شده، `isKnown`، خطای شبکه و نتیجه واقعی نامزد را بررسی کنید. نداشتن پیشنهاد خروجی قابل انتظار است.

## اعتبارسنجی محلی مستندات

از این مخزن، `npm run build`، `npm run typecheck`، `npm test`، `npm run size` و `npm run docs:check` را اجرا کنید. بررسی مستندات، ناوبری، فراداده، برابری زبان‌ها، پیوندها، import عمومی و خروجی ثبت‌شده نمونه‌های اجرایی را می‌سنجد؛ نمونه مرورگر بسته‌بندی می‌شود اما بررسی کامل رفتار آن به UI زنده نیاز دارد. دستور `npm run smoke:pack` مصرف‌کننده فایل بسته تازه و CLI Pagefind را بررسی می‌کند.
