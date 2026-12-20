/* ==========================================================
   תיק החקירה – תעלומת המוות | לוגיקת המשחק
   הרעיון: הכרטיסיות כבר קיימות ב-HTML. אנחנו רק מעבירים
   כל כרטיסייה בין שני אזורים (החפצים / תיק הראיות)
   ומעדכנים את המונה, ההודעות והמסך.
   ========================================================== */


/* ---------- 1. שליפת האלמנטים מהדף ---------- */

const itemsList    = document.getElementById("items-list");     // אזור החפצים
const evidenceList = document.getElementById("evidence-list");  // תיק הראיות
const counterNum   = document.getElementById("evidence-count"); // המספר במונה
const emptyNote    = document.getElementById("empty-note");     // "התיק ריק..."
const successBox   = document.getElementById("success-message");// הודעת ההצלחה
const toast        = document.getElementById("toast");          // הודעה קצרה


/* ---------- 2. נתונים התחלתיים ---------- */

// כל הכרטיסיות (בשמונה החפצים), בסדר המקורי שלהן בדף
const allCards = Array.from(document.querySelectorAll(".card"));

// כמה ראיות יש בסך הכול (אמור להיות 8)
const TOTAL = allCards.length;

// כמה זמן ההודעה הקצרה נשארת על המסך (באלפיות שנייה)
const TOAST_TIME = 2000;

// טיימר של ההודעה הקצרה (נשמר כדי שנוכל לאפס אותו)
let toastTimer = null;


/* ---------- 3. פונקציות עזר ---------- */

// מחזיר את שם החפץ מתוך הכרטיסייה (למשל "כוס מים")
function getCardName(card) {
  return card.querySelector(".card__name").textContent;
}

// מציג הודעה קצרה בתחתית המסך ומסתיר אותה אחרי רגע
function showToast(text) {
  toast.textContent = text;
  toast.classList.add("toast--show");

  // אם הייתה הודעה קודמת שעוד מוצגת, מבטלים את הטיימר שלה
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    toast.classList.remove("toast--show");
  }, TOAST_TIME);
}

// מעדכן את כל מה שתלוי במספר הראיות שבתיק:
// המונה, הודעת "התיק ריק" והודעת ההצלחה
function updateScreen() {
  // סופרים כמה כרטיסיות יש כרגע בתיק הראיות
  const count = evidenceList.querySelectorAll(".card").length;

  // המונה
  counterNum.textContent = count;

  // "התיק ריק" מוצג רק כשאין אף ראיה
  emptyNote.hidden = count > 0;

  // הודעת ההצלחה מוצגת רק כשנאספו כל הראיות
  successBox.hidden = count < TOTAL;
}


/* ---------- 4. איסוף והחזרה ---------- */

// מעביר כרטיסייה מאזור החפצים לתיק הראיות
function collectCard(card) {
  evidenceList.appendChild(card);
  showToast("נאספה ראיה: " + getCardName(card));
  updateScreen();
}

// מחזיר כרטיסייה מתיק הראיות לאזור החפצים
function returnCard(card) {
  // כדי שהכרטיסייה תחזור למקום המקורי שלה (ולא תמיד לסוף),
  // מחפשים את הכרטיסייה הראשונה באזור החפצים שהמקום המקורי שלה אחריה
  const myIndex = allCards.indexOf(card);
  const nextCard = Array.from(itemsList.children).find(function (other) {
    return allCards.indexOf(other) > myIndex;
  });

  // insertBefore עם null מוסיף לסוף הרשימה
  itemsList.insertBefore(card, nextCard || null);
  updateScreen();
}

// מחליט מה לעשות עם כרטיסייה שנלחצה, לפי האזור שבו היא נמצאת
function handleCard(card) {
  if (card.parentElement === itemsList) {
    collectCard(card);
  } else if (card.parentElement === evidenceList) {
    returnCard(card);
  }

  // מעבירים אותה בין אזורים גורם לדפדפן לאבד את המיקוד,
  // אז מחזירים אותו כדי שגם מי שמשתמש במקלדת ימשיך בצורה חלקה
  card.focus({ preventScroll: true });
}


/* ---------- 5. חיבור האירועים ---------- */

// הופכים כל כרטיסייה לדבר שאפשר ללחוץ עליו גם במקלדת
allCards.forEach(function (card) {
  card.setAttribute("tabindex", "0");
  card.setAttribute("role", "button");
});

// לחיצה בעכבר או באצבע.
// מאזינים פעם אחת על כל הדף, ובודקים אם נלחצה כרטיסייה.
document.addEventListener("click", function (event) {
  const card = event.target.closest(".card");
  if (card) {
    handleCard(card);
  }
});

// לחיצה על Enter או על רווח כשהכרטיסייה במיקוד (נגישות)
document.addEventListener("keydown", function (event) {
  if (event.key !== "Enter" && event.key !== " ") {
    return;
  }

  const card = event.target.closest(".card");
  if (card) {
    event.preventDefault(); // מונע גלילה של הדף בלחיצה על רווח
    handleCard(card);
  }
});


/* ---------- 6. מצב התחלתי ---------- */

// מציג את המצב ההתחלתי: המונה על 0, התיק ריק, בלי הודעת הצלחה
updateScreen();
