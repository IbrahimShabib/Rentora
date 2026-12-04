// English / Roman Urdu.
// The screens are written in English. When Roman Urdu is chosen,
// the words below are swapped on the page.

let language = "en";
try { language = localStorage.getItem("rentora-lang") || "en"; } catch (e) { /* storage blocked */ }

// Whole sentences and labels: "English": "Roman Urdu"
const URDU = {
  // Tabs and titles
  "Home": "Home", "Rent": "Kiraya", "Complaints": "Shikayat", "Properties": "Jaidad", "Profile": "Profile",
  "Settings": "Settings", "Rent Due": "Baqi Kiraya", "Payment History": "Adaigi ka Record",
  "New Complaint": "Nayi Shikayat", "Complaint Status": "Shikayat ki Haalat",
  // Login
  "Login": "Login", "Sign-up": "Naya Account", "I am a": "Main hoon", "Renter": "Kirayedar", "Landowner": "Malik Makan",
  "Email": "Email", "Password": "Password", "Enter password": "Password likhein",
  "New to Rentora? Sign-up": "Rentora par naye hain? Account banayein", "Logging in...": "Login ho raha hai...",
  "Enter your email.": "Apni email likhein.", "Enter your password.": "Apna password likhein.",
  "Enter a full email, for example name@mail.com.": "Poori email likhein, jaise name@mail.com.",
  "Wrong email or password. Try again.": "Email ya password ghalat hai. Dobara koshish karein.",
  "Sign-up is not part of this version.": "Naya account is version mein shamil nahi.",
  // Home and rent
  "Rent this month": "Is mahine ka kiraya", "View Rent Due": "Kiraya Dekhein", "Reminder": "Yaad dehani",
  "Rent due this month": "Is mahine ka baqi kiraya", "All rents are paid.": "Sab kiraye ada ho gaye.",
  "All rents are paid": "Sab kiraye ada ho gaye", "View Payment History": "Adaigi ka Record Dekhein",
  "Paid for this month": "Is mahine ka kiraya ada ho gaya", "Due today": "Aaj aakhri din hai",
  "Your rent is due today.": "Aaj kiraya dene ka aakhri din hai.", "Search by name or room": "Naam ya kamre se talash karein",
  "Name or room": "Naam ya kamra", "1 renter has paid": "1 kirayedar ne ada kar diya",
  "1 renter has not paid yet": "1 kirayedar ne abhi ada nahi kiya",
  "No renters found. Check the spelling.": "Koi kirayedar nahi mila. Spelling check karein.",
  "No renters in this list.": "Is list mein koi kirayedar nahi.",
  // Status words
  "Due": "Baqi", "Paid": "Ada ho gaya", "Received": "Mil gayi", "In progress": "Kaam jari hai", "Resolved": "Hal ho gayi",
  "Status": "Haalat", "Status:": "Haalat:",
  // Complaints
  "View Status": "Haalat Dekhein", "Problem type": "Masle ki qisam", "Select problem type": "Masle ki qisam chunein",
  "Water": "Paani", "Electricity": "Bijli", "Repair": "Marammat", "Other": "Doosra",
  "Description": "Tafseel", "Write what is wrong": "Likhein kya masla hai",
  "Submit Complaint": "Shikayat Bhejein", "Cancel": "Cancel", "Choose a problem type.": "Masle ki qisam chunein.",
  "Write what is wrong.": "Likhein kya masla hai.", "Submit complaint?": "Shikayat bhejein?",
  "Your landowner will see this complaint.": "Aap ka malik makan ye shikayat dekhega.",
  "Complaint submitted": "Shikayat bhej di gayi", "Leave without saving?": "Baghair save kiye chhor dein?",
  "Your complaint will be lost.": "Aap ki shikayat mit jayegi.", "Leave": "Chhor Dein",
  "Update Status": "Haalat Badlein", "Update status?": "Haalat badlein?",
  // Profile and settings
  "Language": "Zaban", "Account": "Account", "Help / FAQ": "Madad / Sawalat", "Contact Landowner": "Malik Makan se Rabta",
  "Account options": "Account ki settings", "How to use Rentora": "Rentora kaise istemal karein",
  "Call or message": "Call ya message", "Logout": "Logout", "Logout?": "Logout karein?",
  "You will need to login again.": "Aap ko dobara login karna hoga.",
  "This page is not part of this version.": "Ye safha is version mein shamil nahi.",
  // Loading, empty and error messages
  "Loading...": "Load ho raha hai...", "Try Again": "Dobara Koshish Karein", "Back to Home": "Home par Wapas",
  "No internet. Check your connection and try again.": "Internet nahi hai. Connection check karein aur dobara koshish karein.",
  "No rent information available yet.": "Abhi kiraye ki maloomat nahi hain.",
  "No payments recorded yet.": "Abhi koi adaigi darj nahi.", "No complaints yet.": "Abhi koi shikayat nahi.",
  "Couldn’t load your home screen.": "Home screen load nahi ho saki.", "Couldn’t load rent details.": "Kiraye ki tafseel load nahi ho saki.",
  "Couldn’t load payments.": "Adaigiyan load nahi ho sakin.", "Couldn’t load complaints.": "Shikayat load nahi ho sakin.",
  "Notifications are not part of this version.": "Notifications is version mein shamil nahi.",
  "Properties is not part of this version.": "Jaidad ka safha is version mein shamil nahi."
};

// Sentences that contain a name, number or date
const URDU_PATTERNS = [
  [/^Hello, (.+)$/, "Salam, $1"],
  [/^Due date: (.+)$/, "Aakhri tareekh: $1"],
  [/^Paid on (.+)$/, "Ada kiya: $1"],
  [/^(\d+) days? left$/, "$1 din baqi"],
  [/^(\d+) days? overdue$/, "$1 din upar ho gaye"],
  [/^Your rent is due in (\d+) days?\.$/, "Kiraya dene mein $1 din baqi hain."],
  [/^Your rent is (\d+) days? overdue\.$/, "Kiraya $1 din late hai."],
  [/^(\d+) renters have paid$/, "$1 kirayedaron ne ada kar diya"],
  [/^(\d+) renters have not paid yet$/, "$1 kirayedaron ne abhi ada nahi kiya"],
  [/^Open Complaints: (\d+)$/, "Khuli shikayat: $1"],
  [/^Change status to “(.+)”\.$/, (all, s) => `Haalat badal kar “${URDU[s]}” karein?`],
  [/^Status updated to (.+)$/, (all, s) => `Nayi haalat: ${URDU[s]}`],
  [/^(.+ · )?Room (\d+)$/, (all, name, n) => `${name || ""}Kamra ${n}`],
  [/^(Renter|Landowner) · (.+)$/, (all, role, email) => `${URDU[role]} · ${email}`]
];

function urdu(text) {
  const clean = text.trim();
  let result = URDU[clean];
  if (!result) {
    const match = URDU_PATTERNS.find(([pattern]) => pattern.test(clean));
    if (match) result = clean.replace(match[0], match[1]);
  }
  return result ? text.replace(clean, () => result) : text;
}

// Swap all words inside one part of the page
function translate(root) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode;
    // Do not change icons or anything the user typed
    if (node.parentElement.closest(".material-icons, textarea, [data-typed]")) continue;
    node.nodeValue = urdu(node.nodeValue);
  }
  root.querySelectorAll("[placeholder]").forEach((el) => (el.placeholder = urdu(el.placeholder)));
}

// Every time a screen changes, translate it if Roman Urdu is chosen
new MutationObserver(() => {
  if (language === "ur") translate(document.getElementById("phone"));
}).observe(document.getElementById("phone"), { childList: true, subtree: true });

function setLanguage(code) {
  language = code;
  try { localStorage.setItem("rentora-lang", code); } catch (e) { /* storage blocked */ }
}
