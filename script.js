const events = [
  { title: "Blue Note Evenings", cat: "concert", city: "Tashkent", venue: "Ilkhom Hall", day: 4, time: "20:00", price: 30, left: 49, photo: "photo-1415201364774-f6f0bb35f28f" },
  { title: "Neon Nights Rave", cat: "nightlife", city: "Tashkent", venue: "Depot Club", day: 7, time: "22:00", price: 25, left: 12, photo: "photo-1778506970249-3400b23ba2ef" },
  { title: "Music Business Talk", cat: "talk", city: "Tashkent", venue: "IT Park", day: 9, time: "18:30", price: 0, left: 84, photo: "photo-1755152825416-a7b660d3bf1c" },
  { title: "Future Tech Summit", cat: "talk", city: "Tashkent", venue: "Congress Hall", day: 12, time: "10:00", price: 60, left: 290, photo: "photo-1540575467063-178a50c2df87" },
  { title: "Sunset Sessions", cat: "festival", city: "Samarkand", venue: "Registan Gardens", day: 14, time: "17:00", price: 40, left: 520, photo: "photo-1752496134012-0836f4917b99" },
  { title: "Vinyl & Neon Social", cat: "nightlife", city: "Samarkand", venue: "Record Room", day: 15, time: "21:00", price: 18, left: 108, photo: "photo-1636930245053-a5503c411cd8" },
  { title: "Hands Up Arena Tour", cat: "concert", city: "Tashkent", venue: "Humo Arena", day: 21, time: "19:30", price: 55, left: 8, photo: "photo-1496208612508-eb52fba7d94e" },
  { title: "Saxophone Under Stars", cat: "concert", city: "Bukhara", venue: "Lyabi Hauz", day: 29, time: "20:30", price: 28, left: 160, photo: "flagged/photo-1569231290377-072234d3ee57" },
  { title: "Golden Hour Dance Fest", cat: "festival", city: "Bukhara", venue: "Old Town Square", day: 35, time: "16:00", price: 35, left: 640, photo: "photo-1561577862-49a301dda61b" }
];

const names = { concert: "Concert", festival: "Festival", nightlife: "Nightlife", talk: "Talk" };
const months = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const filters = { cat: "all", city: "all", fCat: "concert", fCity: "Tashkent" };
const today = new Date();
today.setHours(0, 0, 0, 0);

let saved = { liked: [], tickets: 0, hosted: [] };
try {
  saved = JSON.parse(localStorage.getItem("louder")) || saved;
} catch (error) {}

function save() {
  try {
    localStorage.setItem("louder", JSON.stringify(saved));
  } catch (error) {}
}

function dateOf(event) {
  if (event.date) return new Date(event.date + "T00:00");
  const date = new Date(today);
  date.setDate(date.getDate() + event.day);
  return date;
}

function photo(id, width) {
  return "https://images.unsplash.com/" + id + "?auto=format&fit=crop&w=" + width + "&q=80";
}

function allEvents() {
  return events.concat(saved.hosted).filter((e) => dateOf(e) >= today).sort((a, b) => dateOf(a) - dateOf(b));
}

function cardHTML(event, i) {
  const date = dateOf(event);
  const liked = saved.liked.includes(event.title) ? " is-liked" : "";
  const flag = event.left < 20 ? '<span class="flag flag-hot">Almost gone</span>' : "";
  return `
    <article class="card" style="--i:${i % 3}">
      <div class="card-inner">
        <div class="card-photo">
          <img src="${photo(event.photo, 800)}" alt="${event.title}" loading="lazy">
          <span class="card-cat cat-${event.cat}">${names[event.cat]}</span>${flag}
          <button class="like-btn${liked}" data-like="${event.title}" aria-label="Save"><svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/></svg></button>
        </div>
        <div class="card-body">
          <div class="card-date"><b>${String(date.getDate()).padStart(2, "0")}</b><span>${months[date.getMonth()]}</span></div>
          <div class="card-main">
            <h3>${event.title}</h3>
            <p class="card-place">${event.venue}, ${event.city} · ${event.time}</p>
            <p class="card-place">${event.left} places left</p>
          </div>
          <div class="card-price">
            <b>${event.price ? "$" + event.price : "Free"}</b>
            <button class="btn btn-solid buy-btn" data-buy="${event.title}">Get ticket</button>
          </div>
        </div>
      </div>
    </article>`;
}

function renderEvents() {
  const word = document.getElementById("searchInput").value.toLowerCase();
  const list = allEvents().filter((e) => {
    const okCat = filters.cat === "all" || e.cat === filters.cat;
    const okCity = filters.city === "all" || e.city === filters.city;
    return okCat && okCity && (e.title + e.venue).toLowerCase().includes(word);
  });

  document.getElementById("eventGrid").innerHTML = list.map(cardHTML).join("");
  document.getElementById("resultCount").textContent = list.length + " events";
  document.getElementById("emptyState").hidden = list.length > 0;
  document.querySelectorAll("#eventGrid .card").forEach((card) => observer.observe(card));

  const next = allEvents()[0];
  const days = Math.round((dateOf(next) - today) / 86400000);
  document.getElementById("nextName").textContent = next.title;
  document.getElementById("nextWhen").textContent = days === 0 ? "Today, " + next.time : "In " + days + " days, " + next.time;
}

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    filters.cat = chip.dataset.cat;
    document.querySelectorAll(".chip").forEach((item) => item.classList.toggle("active", item === chip));
    renderEvents();
  });
});

document.querySelectorAll("[data-select]").forEach((box) => {
  box.querySelector(".select-btn").addEventListener("click", () => box.classList.toggle("open"));
  box.querySelectorAll(".select-menu button").forEach((option) => {
    option.addEventListener("click", () => {
      filters[box.dataset.select] = option.dataset.value;
      box.querySelector(".select-btn b").textContent = option.textContent;
      box.querySelectorAll(".select-menu button").forEach((item) => item.classList.toggle("active", item === option));
      box.classList.remove("open");
      renderEvents();
      renderPreview();
    });
  });
});

document.addEventListener("click", (event) => {
  if (!event.target.closest("[data-select]")) {
    document.querySelectorAll("[data-select]").forEach((box) => box.classList.remove("open"));
  }

  const like = event.target.closest("[data-like]");
  if (like) {
    const name = like.dataset.like;
    saved.liked = saved.liked.includes(name) ? saved.liked.filter((item) => item !== name) : saved.liked.concat(name);
    like.classList.toggle("is-liked");
    save();
  }

  const buy = event.target.closest("[data-buy]");
  if (buy && !buy.closest("#previewCard")) {
    saved.tickets++;
    save();
    document.getElementById("ticketCount").textContent = saved.tickets;
    showToast("Ticket for " + buy.dataset.buy + " added");
  }
});

document.getElementById("searchInput").addEventListener("input", renderEvents);

document.getElementById("ticketsOpen").addEventListener("click", () => {
  const text = saved.tickets ? "You have " + saved.tickets + " tickets. Show this page at the door." : "No tickets yet. Press Get ticket on any event.";
  showAlert("My tickets", text);
});

function draft() {
  return {
    title: document.getElementById("fTitle").value.trim() || "Your event name",
    cat: filters.fCat,
    city: filters.fCity,
    venue: document.getElementById("fVenue").value.trim() || "Venue",
    date: document.getElementById("fDate").value,
    time: document.getElementById("fTime").value,
    price: Number(document.getElementById("fPrice").value) || 0,
    left: 300,
    photo: events.find((e) => e.cat === filters.fCat).photo
  };
}

function renderPreview() {
  document.getElementById("titleCount").textContent = document.getElementById("fTitle").value.length + " / 40";
  document.getElementById("previewCard").innerHTML = cardHTML(draft(), 0);
  document.querySelector("#previewCard .card").classList.add("in");
}

document.getElementById("hostForm").addEventListener("input", renderPreview);
document.getElementById("resetForm").addEventListener("click", () => setTimeout(renderPreview));

document.getElementById("hostForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const item = draft();
  if (item.title === "Your event name" || item.venue === "Venue" || !item.date || dateOf(item) < today) {
    showAlert("Almost there", "Add a name, a venue and a future date for your event.");
    return;
  }
  saved.hosted.push(item);
  save();
  renderEvents();
  showAlert("Your event is live", item.title + " is now in the events list.");
});

function showAlert(title, text) {
  document.getElementById("alertTitle").textContent = title;
  document.getElementById("alertText").textContent = text;
  document.getElementById("alert").classList.add("show");
}

document.getElementById("alertOk").addEventListener("click", () => document.getElementById("alert").classList.remove("show"));

function showToast(text) {
  const toast = document.getElementById("toast");
  toast.querySelector("span").textContent = text;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2200);
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add("visible", "in");
    entry.target.querySelectorAll("[data-count]").forEach((num) => {
      let step = 0;
      const timer = setInterval(() => {
        num.textContent = Math.round((num.dataset.count * ++step) / 30);
        if (step === 30) clearInterval(timer);
      }, 35);
    });
    observer.unobserve(entry.target);
  });
}, { threshold: 0.15 });

document.querySelectorAll(".split-title").forEach((title) => {
  const letters = [...title.textContent].map((l, i) => `<span style="--i:${i};--r:${Math.random() * 20 - 10}deg">${l === " " ? "&nbsp;" : l}</span>`);
  title.innerHTML = letters.join("");
});

window.addEventListener("scroll", () => {
  const mask = document.getElementById("maskText");
  const part = (window.innerHeight - mask.getBoundingClientRect().top) / window.innerHeight;
  mask.style.backgroundPosition = "50% " + Math.min(100, Math.max(0, part * 50)) + "%";
  document.getElementById("header").classList.toggle("is-scrolled", window.scrollY > 20);
});

document.getElementById("hero").addEventListener("mousemove", (event) => {
  const x = event.clientX / window.innerWidth - 0.5;
  const y = event.clientY / window.innerHeight - 0.5;
  document.querySelectorAll("[data-depth]").forEach((layer) => {
    layer.style.translate = `${x * layer.dataset.depth}px ${y * layer.dataset.depth}px`;
  });
});

let loaded = 0;
const loader = setInterval(() => {
  loaded += 2;
  document.getElementById("loaderCount").textContent = String(loaded).padStart(3, "0");
  document.getElementById("loaderFill").style.width = loaded + "%";
  if (loaded < 100) return;
  clearInterval(loader);
  document.body.classList.replace("is-loading", "is-ready");
  document.querySelectorAll(".reveal, .split-title, .roam, .about-grid, .hero-stats").forEach((item) => observer.observe(item));
}, 30);

document.getElementById("fDate").min = today.toISOString().slice(0, 10);
document.getElementById("ticketCount").textContent = saved.tickets;
renderEvents();
renderPreview();
