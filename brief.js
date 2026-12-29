if (location.protocol === "file:") {
  for (const a of document.querySelectorAll('a[href^="./"]')) a.href = "index.html" + a.hash;
}
const en = document.documentElement.lang === "en";
const $ = (id) => document.getElementById(id);
const english = {
  titles: [
    "What should the agent deliver?",
    "What is the deadline and time zone?",
    "What evidence will you check?",
    "What is the agent allowed to do?",
    "What happens if the work stalls?",
    "How should duplicate requests be handled?",
  ],
  keys: ["Deliverable", "Deadline", "Evidence", "Permissions", "Escalation", "Duplicate handling"],
  examples: [
    "Draft a private summary of the three most common customer issues in this week’s sample data.",
    "This Wednesday at 4 pm, Tehran time.",
    "For each issue, include a count and one sample record ID in a file I can open. Check totals against the input.",
    "Create a draft only. Do not send it, publish it or change the source data.",
    "If the data is missing or the deadline passes, stop and report the last successful step in our private chat. The product lead will also check at 4 pm.",
    "Look for a receipt for the same reporting week before creating another draft.",
  ],
};

const persian = {
  titles: [
    "چه چیزی را تحویل بگیرم؟",
    "مهلت و منطقه زمانی چیست؟",
    "چه مدرکی برای پذیرش لازم است؟",
    "مرز اختیار ایجنت کجاست؟",
    "اگر کار ناقص ماند، چه اتفاقی بیفتد؟",
    "با درخواست تکراری چه کنیم؟",
  ],
  keys: ["خروجی", "مهلت", "مدرک پذیرش", "حدود اختیار", "توقف و اطلاع‌رسانی", "جلوگیری از تکرار"],
  examples: [
    "یک پیش‌نویس خصوصی از سه مسئله پرتکرار مشتریان بر اساس داده نمونه این هفته",
    "چهارشنبه همین هفته، ساعت ۱۶ به وقت تهران",
    "برای هر مسئله، تعداد و یک شناسه نمونه در فایل قابل باز شدن باشد. جمع‌ها را با ورودی مقایسه کن.",
    "فقط پیش‌نویس بساز. انتشار، ارسال به دیگران و تغییر داده اصلی مجاز نیست.",
    "اگر فایل ورودی نرسید یا مهلت گذشت، کار را متوقف کن و در همین گفت‌وگوی خصوصی، مانع و آخرین مرحله موفق را گزارش کن. مسئول محصول ساعت ۱۶ وضعیت را جداگانه بررسی می‌کند.",
    "اول شناسه هفته را بررسی کن. اگر گزارشی برای همان هفته وجود دارد، همان را نشان بده و نسخه تازه نساز.",
  ],
};
const { titles, keys, examples } = en ? english : persian;
const fields = titles.map((t, i) => {
  let l = document.createElement("label"),
    a = document.createElement("textarea");
  l.textContent = (i + 1).toLocaleString(en ? "en-US" : "fa-IR") + "‌) " + t;
  a.rows = [2, 2, 3, 3, 4, 3][i];
  a.placeholder = keys[i];
  a.dir = "auto";
  a.lang = document.documentElement.lang;
  a.oninput = render;
  l.append(a);
  $("form").append(l);
  return a;
});
function render() {
  let n = fields.filter((a) => a.value.trim()).length;
  $("counter").textContent = n.toLocaleString(en ? "en-US" : "fa-IR") + (en ? " of 6 answered" : " از ۶ بخش");
  $("heading").textContent = en
    ? n === 6
      ? "Ready for review"
      : "Incomplete draft"
    : n === 6
      ? "آماده بازبینی"
      : "پیش‌نویس ناقص";
  $("out").textContent =
    fields
      .map(
        (a, i) =>
          keys[i] + " — " + "\u2068" + (a.value.trim() || (en ? "[To complete]" : "⟦تکمیل شود⟧")) + "\u2069",
      )
      .join("\n\n") +
    (en
      ? "\n\nAsk before you act if anything is unclear or a tool is missing. Only report completion when you can show the evidence."
      : "\n\nاگر بخشی مبهم است یا ابزار لازم را نداری، پیش از اجرا بپرس. بدون مدرک پذیرش، موفقیت اعلام نکن.");
  $("status").textContent = "";
}
function fill(sample) {
  fields.forEach((a, i) => (a.value = sample ? examples[i] : ""));
  render();
}
$("example").onclick = () => fill(true);
$("blank").onclick = () => {
  fill(false);
  fields[0].focus();
};
fill(true);
const result = () => $("heading").textContent + "\n\n" + $("out").textContent;
$("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(result());
    $("status").textContent = en ? "Copied." : "کپی شد.";
  } catch {
    let r = document.createRange();
    r.selectNodeContents($("out"));
    getSelection().removeAllRanges();
    getSelection().addRange(r);
    $("status").textContent = en
      ? "Text selected. Use your browser to copy it."
      : "متن انتخاب شد. آن را با فرمان کپی بردار.";
  }
};
$("save").onclick = () => {
  let a = document.createElement("a");
  a.download = en ? "saheb-brief-en.txt" : "saheb-brief.txt";
  a.href = URL.createObjectURL(new Blob(["\ufeff", result()], { type: "text/plain;charset=utf-8" }));
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  $("status").textContent = en ? "Download requested." : "درخواست دانلود متن ثبت شد.";
};

$("print").onclick = () => window.print();
