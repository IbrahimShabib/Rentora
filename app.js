// Rentora - front end only. Data is saved in the browser (localStorage).

// ---------- Data ----------
function loadData() {
  try {
    return JSON.parse(localStorage.getItem("rentora")) || structuredClone(SAMPLE_DATA);
  } catch (e) {
    return structuredClone(SAMPLE_DATA);
  }
}
function saveData() {
  try { localStorage.setItem("rentora", JSON.stringify(data)); } catch (e) { /* storage blocked */ }
}

let data = loadData();
let user = null;          // the logged in user
let formDirty = false;    // true when New Complaint has typed text

// Add ?fail=1 to the address to demo the "server error" state
const forceError = new URLSearchParams(location.search).has("fail");

const $ = (selector) => document.querySelector(selector);

// Stop typed text being read as HTML
const safe = (text) => String(text).replace(/[&<>"']/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const money = (n) => "Rs. " + n.toLocaleString("en-US");
const niceDate = (d) => new Date(d + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const icon = (name) => `<span class="material-icons" aria-hidden="true">${name}</span>`;

function daysText(dueDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.round((new Date(dueDate + "T00:00:00") - today) / 86400000);
  if (days === 0) return "Due today";
  const word = Math.abs(days) === 1 ? "day" : "days";
  return days > 0 ? `${days} ${word} left` : `${-days} ${word} overdue`;
}

function reminderText(dueDate) {
  const text = daysText(dueDate);
  if (text === "Due today") return "Your rent is due today.";
  if (text.endsWith("overdue")) return `Your rent is ${text}.`;
  return `Your rent is due in ${text.replace(" left", "")}.`;
}

// Status is always a word plus an icon, never colour only
function badge(status) {
  const styles = { Due: ["due", "schedule"], Paid: ["paid", "check_circle"], Received: ["info", "inbox"],
                   "In progress": ["due", "autorenew"], Resolved: ["paid", "check_circle"] };
  const [css, name] = styles[status];
  return `<span class="badge ${css}">${icon(name)}${status}</span>`;
}

// ---------- Screen parts ----------
function topbar(title, backTo, showBell) {
  $("#topbar").innerHTML = !title ? "" :
    (backTo ? `<button class="icon-btn" id="back" aria-label="Back">${icon("arrow_back")}</button>` : "") +
    `<h1>${title}</h1>` +
    (showBell ? `<button class="icon-btn" id="bell" aria-label="Notifications">${icon("notifications")}</button>` : "");
  if (backTo) $("#back").onclick = () => go(backTo);
  if (showBell) $("#bell").onclick = () => toast("Notifications are not part of this version.");
}

function tabs(active) {
  if (!active) { $("#tabs").innerHTML = ""; return; }
  const items = [["Home", "home", "home"], ["Rent", "payments", "rent"], ["Complaints", "report_problem", "complaints"], ["Profile", "person", "profile"]];
  if (user.role === "landowner") items.splice(1, 0, ["Properties", "apartment", "properties"]);
  $("#tabs").innerHTML = items.map(([label, name, page]) =>
    `<button data-go="${page}" class="${label === active ? "active" : ""}">${icon(name)}${label}</button>`).join("");
}

function show(html) {
  $("#screen").innerHTML = html;
  $("#screen").scrollTop = 0;
}

function stateBlock(iconName, message, buttons) {
  return `<div class="state">${icon(iconName)}<h2>${message}</h2>${buttons}</div>`;
}
const button = (label, page, style = "primary") => `<button class="btn btn-${style}" data-go="${page}">${label}</button>`;

let toastTimer;
function toast(message) {
  $("#toast").textContent = message;
  $("#toast").style.display = "block";
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($("#toast").style.display = "none"), 3000);
}

function dialog(title, message, yesLabel, onYes) {
  $("#overlay").innerHTML = `<div class="dialog" role="dialog" aria-modal="true">
    <h2>${title}</h2><p>${message}</p>
    <button class="btn btn-primary" id="yes">${yesLabel}</button>
    <button class="btn btn-secondary" id="no">Cancel</button></div>`;
  $("#overlay").style.display = "flex";
  $("#no").onclick = () => ($("#overlay").style.display = "none");
  $("#yes").onclick = () => { $("#overlay").style.display = "none"; onYes(); };
}

// Show skeleton boxes first, then the screen (or the error / offline state)
let loadTimer;
function load(page, errorMessage, draw) {
  show(`<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div><p class="caption">Loading...</p>`);
  clearTimeout(loadTimer);
  loadTimer = setTimeout(() => {
    if (!navigator.onLine) {
      show(stateBlock("wifi_off", "No internet. Check your connection and try again.", button("Try Again", page) + button("Back to Home", "home", "secondary")));
    } else if (forceError) {
      show(stateBlock("error_outline", errorMessage, button("Try Again", page) + button("Back to Home", "home", "secondary")));
    } else {
      draw();
    }
  }, 700);
}

// ---------- Screens ----------
const screens = {
  // S-03 Login
  login() {
    topbar(""); tabs("");
    let role = "renter";
    show(`
      <h1 class="center" style="flex:0">Rentora</h1>
      <div class="switch"><button type="button" class="on">Login</button><button type="button" id="signup-tab">Sign-up</button></div>
      <div class="field"><label>I am a</label>
        <div class="switch" id="roles">
          <button type="button" class="on" data-role="renter">Renter</button>
          <button type="button" data-role="landowner">Landowner</button>
        </div></div>
      <form id="form" novalidate style="display:flex;flex-direction:column;gap:16px">
        <div class="field" id="f-email"><label for="email">Email</label><input id="email" type="email" autocomplete="username" placeholder="name@mail.com"></div>
        <div class="field" id="f-password"><label for="password">Password</label><input id="password" type="password" autocomplete="current-password" placeholder="Enter password"></div>
        <button class="btn btn-primary" id="submit">Login</button>
      </form>
      <button class="btn btn-text" id="signup">New to Rentora? Sign-up</button>`);

    $("#roles").onclick = (e) => {
      if (!e.target.dataset.role) return;
      role = e.target.dataset.role;
      [...$("#roles").children].forEach((b) => b.classList.toggle("on", b === e.target));
    };
    $("#signup").onclick = $("#signup-tab").onclick = () => toast("Sign-up is not part of this version.");

    $("#form").onsubmit = (e) => {
      e.preventDefault();
      const email = $("#email").value.trim().toLowerCase();
      const password = $("#password").value;
      clearErrors();
      if (!email) return setError("f-email", "Enter your email.");
      if (!/^\S+@\S+\.\S+$/.test(email)) return setError("f-email", "Enter a full email, for example name@mail.com.");
      if (!password) return setError("f-password", "Enter your password.");
      if (!navigator.onLine) return setError("f-password", "No internet. Check your connection and try again.");

      $("#submit").disabled = true;
      $("#submit").textContent = "Logging in...";
      setTimeout(() => {
        const found = data.users.find((u) => u.email === email && u.password === password && u.role === role);
        if (!found) {
          $("#submit").disabled = false;
          $("#submit").textContent = "Login";
          return setError("f-password", "Wrong email or password. Try again.");
        }
        user = found;
        go("home");
      }, 700);
    };
  },

  // S-04 Landowner Dashboard and S-05 Renter Dashboard
  home() {
    const isRenter = user.role === "renter";
    topbar("Home", null, isRenter);
    tabs("Home");
    load("home", "Couldn’t load your home screen.", () => {
      if (isRenter) {
        const rent = data.rents.find((r) => r.renter === user.name);
        if (!rent) return show(stateBlock("inbox", "No rent information available yet.", button("Complaints", "complaints")));
        show(`
          <p>Hello, ${user.name}</p>
          <div class="card">
            <div class="row"><span class="caption">Rent this month</span>${badge(rent.status)}</div>
            <div class="big">${money(rent.amount)}</div>
            <p>Due date: ${niceDate(rent.dueDate)}</p>
          </div>
          ${button("View Rent Due", "rent")}
          <div class="grid">
            <button class="card center" data-go="history">${icon("history")}Payment History</button>
            <button class="card center" data-go="complaints">${icon("report_problem")}Complaints</button>
          </div>
          ${rent.status === "Due" ? `<div class="card"><strong>Reminder</strong><span class="caption">${reminderText(rent.dueDate)}</span></div>` : ""}`);
      } else {
        const due = data.rents.filter((r) => r.status === "Due");
        const open = data.complaints.filter((c) => c.status !== "Resolved").length;
        show(`
          <p>Hello, ${user.name}</p>
          <div class="grid">
            <div class="card center"><div class="big">${data.rents.length - due.length}</div>${badge("Paid")}</div>
            <div class="card center"><div class="big">${due.length}</div>${badge("Due")}</div>
          </div>
          <button class="card" data-go="complaints"><strong class="row">Open Complaints: ${open}${icon("arrow_forward")}</strong></button>
          <h2>Rent due this month</h2>
          ${due.map(renterCard).join("") || "<p>All rents are paid.</p>"}
          ${button("View Rent Due", "rent")}`);
      }
    });
  },

  // S-08 Rent Due (renter view and landowner view)
  rent(filter = "Due") {
    const isRenter = user.role === "renter";
    topbar("Rent Due", "home");
    tabs("Rent");
    load("rent", "Couldn’t load rent details.", () => {
      if (isRenter) {
        const rent = data.rents.find((r) => r.renter === user.name);
        if (!rent) return show(stateBlock("inbox", "No rent information available yet.", button("Back to Home", "home")));
        show(`
          <div class="switch"><button class="on">Rent Due</button><button data-go="history">Payment History</button></div>
          <div class="card center">
            <span class="caption">${rent.room}</span>
            <div class="big">${money(rent.amount)}</div>
            <p>Due date: ${niceDate(rent.dueDate)}</p>
            <p>Status: ${badge(rent.status)}</p>
          </div>
          <h2 class="center">${rent.status === "Due" ? daysText(rent.dueDate) : "Paid for this month"}</h2>
          ${button("View Payment History", "history")}`);
      } else {
        drawLandownerRent(filter);
      }
    });
  },

  // S-09 Payment History
  history() {
    topbar("Payment History", "rent");
    tabs("Rent");
    load("history", "Couldn’t load payments.", () => {
      const list = data.payments.filter((p) => user.role === "landowner" || p.renter === user.name);
      if (!list.length) return show(stateBlock("receipt_long", "No payments recorded yet.", button("View Rent Due", "rent")));
      show(`
        ${user.role === "renter" ? `<div class="switch"><button data-go="rent">Rent Due</button><button class="on">Payment History</button></div>` : ""}
        ${list.map((p) => `<div class="card">
          <div class="row"><strong>${user.role === "landowner" ? p.renter + " · " + p.room : p.month}</strong>${badge("Paid")}</div>
          <div class="row"><span class="caption">Paid on ${p.date}</span><strong>${money(p.amount)}</strong></div>
        </div>`).join("")}
        ${button("View Rent Due", "rent")}`);
    });
  },

  // S-10 Complaints list
  complaints() {
    const isRenter = user.role === "renter";
    topbar("Complaints", null);
    tabs("Complaints");
    load("complaints", "Couldn’t load complaints.", () => {
      const list = data.complaints.filter((c) => !isRenter || c.renter === user.name);
      const newButton = isRenter ? button("New Complaint", "newComplaint") : "";
      if (!list.length) return show(stateBlock("inbox", "No complaints yet.", newButton));
      show(list.map((c) => `<button class="card" data-id="${c.id}">
          <span class="row"><strong>${safe(c.type)}</strong>${badge(c.status)}</span>
          <span class="caption">${isRenter ? "" : safe(c.renter) + " · "}${c.date}</span>
          <span class="row"><span data-typed>${safe(c.text)}</span></span>
          <strong style="color:var(--primary)">View Status</strong>
        </button>`).join("") + newButton);
      document.querySelectorAll("[data-id]").forEach((card) => (card.onclick = () => go("status", Number(card.dataset.id))));
    });
  },

  // S-10a New Complaint
  newComplaint() {
    topbar("New Complaint", "complaints");
    tabs("Complaints");
    show(`
      <form id="form" novalidate style="display:flex;flex-direction:column;gap:16px">
        <div class="field" id="f-type"><label for="type">Problem type</label>
          <select id="type"><option value="">Select problem type</option><option value="Water">Water</option><option value="Electricity">Electricity</option><option value="Repair">Repair</option><option value="Other">Other</option></select></div>
        <div class="field" id="f-text"><label for="text">Description</label>
          <textarea id="text" maxlength="300" placeholder="Write what is wrong"></textarea></div>
        <button class="btn btn-primary">Submit Complaint</button>
        <button type="button" class="btn btn-secondary" data-go="complaints">Cancel</button>
      </form>`);
    $("#form").oninput = () => (formDirty = $("#type").value !== "" || $("#text").value.trim() !== "");
    $("#form").onsubmit = (e) => {
      e.preventDefault();
      const type = $("#type").value;
      const text = $("#text").value.trim();
      clearErrors();
      if (!type) setError("f-type", "Choose a problem type.");
      if (!text) setError("f-text", "Write what is wrong.");
      if (!type || !text) return;
      if (!navigator.onLine) return toast("No internet. Check your connection and try again.");

      dialog("Submit complaint?", "Your landowner will see this complaint.", "Submit Complaint", () => {
        const date = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
        data.complaints.unshift({ id: Date.now(), renter: user.name, type, text, status: "Received", date });
        saveData();
        formDirty = false;
        go("complaints");
        toast("Complaint submitted");
      });
    };
  },

  // S-10b Complaint Status
  status(id) {
    topbar("Complaint Status", "complaints");
    tabs("Complaints");
    const c = data.complaints.find((item) => item.id === id);
    const order = ["Received", "In progress", "Resolved"];
    const now = order.indexOf(c.status);
    const next = order[now + 1];
    show(`
      <div class="card">
        <div class="row"><strong>${safe(c.type)}</strong>${badge(c.status)}</div>
        <span class="caption">${user.role === "renter" ? "" : safe(c.renter) + " · "}${c.date}</span>
        <p data-typed>${safe(c.text)}</p>
      </div>
      <h2>Status</h2>
      <div class="steps">${order.map((s, i) => `<div class="step ${i <= now ? "done" : ""}">
        ${icon(i <= now ? "check_circle" : "radio_button_unchecked")}${s}</div>`).join("")}</div>
      ${user.role === "landowner" ? `<button class="btn btn-primary" id="update" ${next ? "" : "disabled"}>Update Status</button>` : ""}`);
    if (user.role === "landowner" && next) {
      $("#update").onclick = () => dialog("Update status?", `Change status to “${next}”.`, "Update Status", () => {
        c.status = next;
        saveData();
        go("complaints");
        toast("Status updated to " + next);
      });
    }
  },

  // Properties is not part of the three core tasks
  properties() {
    topbar("Properties", null);
    tabs("Properties");
    show(stateBlock("apartment", "Properties is not part of this version.", button("Back to Home", "home")));
  },

  // S-12 Profile
  profile() {
    topbar("Profile", null);
    tabs("Profile");
    show(`
      <div class="card center">${icon("account_circle")}<h2>${user.name}</h2>
        <span class="caption">${user.role === "renter" ? "Renter" : "Landowner"} · ${user.email}</span></div>
      ${languageSwitch()}
      <button class="card" data-go="settings">${menuRow("Settings", "Account options")}</button>
      <button class="card soon">${menuRow("Help / FAQ", "How to use Rentora")}</button>
      ${user.role === "renter" ? `<button class="card soon">${menuRow("Contact Landowner", "Call or message")}</button>` : ""}
      <button class="btn btn-primary" id="logout">Logout</button>`);
    document.querySelectorAll(".soon").forEach((card) => (card.onclick = () => toast("This page is not part of this version.")));
    wireLanguageSwitch("profile");
    wireLogout();
  },

  // Settings (opened from Profile)
  settings() {
    topbar("Settings", "profile");
    tabs("Profile");
    show(`
      <h2>Language</h2>
      ${languageSwitch()}
      <h2>Account</h2>
      <div class="card"><strong>${user.name}</strong>
        <span class="caption">${user.role === "renter" ? "Renter" : "Landowner"} · ${user.email}</span></div>
      <button class="btn btn-primary" id="logout">Logout</button>`);
    wireLanguageSwitch("settings");
    wireLogout();
  }
};

const menuRow = (title, detail) =>
  `<span class="row"><strong>${title}</strong>${icon("chevron_right")}</span><span class="caption">${detail}</span>`;

// The two language names are never translated (data-typed)
const languageSwitch = () => `<div class="switch">
  <button data-lang="en" data-typed class="${language === "en" ? "on" : ""}">English</button>
  <button data-lang="ur" data-typed class="${language === "ur" ? "on" : ""}">Roman Urdu</button>
</div>`;

function wireLanguageSwitch(page) {
  document.querySelectorAll("[data-lang]").forEach((b) => (b.onclick = () => {
    setLanguage(b.dataset.lang);
    go(page);   // draw the screen again in the new language
  }));
}

function wireLogout() {
  $("#logout").onclick = () => dialog("Logout?", "You will need to login again.", "Logout", () => { user = null; go("login"); });
}

function renterCard(r) {
  return `<div class="card"><div class="row"><strong>${r.renter} · ${r.room}</strong>${badge(r.status)}</div>
    <div class="row"><span class="caption">Due date: ${niceDate(r.dueDate)}</span><strong>${money(r.amount)}</strong></div></div>`;
}

function drawLandownerRent(filter) {
  const list = data.rents.filter((r) => r.status === filter);
  const due = data.rents.filter((r) => r.status === "Due").length;
  const paid = data.rents.length - due;
  const heading = filter === "Paid"
    ? (paid === 1 ? "1 renter has paid" : paid + " renters have paid")
    : due === 0 ? "All rents are paid" : due === 1 ? "1 renter has not paid yet" : due + " renters have not paid yet";
  show(`
    <div class="switch">
      <button id="show-due" class="${filter === "Due" ? "on" : ""}">Due</button>
      <button id="show-paid" class="${filter === "Paid" ? "on" : ""}">Paid</button>
    </div>
    <div class="field"><label for="search">Search by name or room</label><input id="search" placeholder="Name or room"></div>
    <h2>${heading}</h2>
    <div id="list" style="display:flex;flex-direction:column;gap:16px"></div>
    ${button("View Payment History", "history")}`);
  const drawList = () => {
    const words = $("#search").value.trim().toLowerCase();
    const matches = list.filter((r) => (r.renter + " " + r.room).toLowerCase().includes(words));
    $("#list").innerHTML = matches.map(renterCard).join("") ||
      `<p>${words ? "No renters found. Check the spelling." : "No renters in this list."}</p>`;
  };
  drawList();
  $("#search").oninput = drawList;
  $("#show-due").onclick = () => drawLandownerRent("Due");
  $("#show-paid").onclick = () => drawLandownerRent("Paid");
}

function setError(fieldId, message) {
  const field = document.getElementById(fieldId);
  field.classList.add("has-error");
  field.insertAdjacentHTML("beforeend", `<span class="error-text" role="alert">${icon("error")}${message}</span>`);
}
function clearErrors() {
  document.querySelectorAll(".error-text").forEach((el) => el.remove());
  document.querySelectorAll(".has-error").forEach((el) => el.classList.remove("has-error"));
}

// ---------- Navigation ----------
let current = "login";
function go(page, value) {
  // Ask before throwing away a half written complaint
  if (current === "newComplaint" && formDirty && page !== "newComplaint") {
    return dialog("Leave without saving?", "Your complaint will be lost.", "Leave", () => { formDirty = false; go(page, value); });
  }
  clearTimeout(loadTimer);
  formDirty = false;
  current = page;
  screens[page](value);
}

// Any element with data-go="page" opens that page
document.addEventListener("click", (e) => {
  const target = e.target.closest("[data-go]");
  if (target) go(target.dataset.go);
});

go("login");
