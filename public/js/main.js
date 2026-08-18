// main.js — talks to the Express backend, handles nav, animations, rooms, and the booking form.

const checkIcon = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6 9 17l-5-5"/></svg>`;

async function loadRooms() {
  const grid = document.getElementById("room-grid");
  const roomSelect = document.getElementById("roomId");

  try {
    const res = await fetch("/api/rooms");
    const rooms = await res.json();

    grid.innerHTML = "";
    rooms.forEach((room, index) => {
      const card = document.createElement("div");
      card.className = "room-card";

      const tally = Array.from({ length: room.capacity })
        .map((_, i) => `<i class="${i < room.seatsLeft ? "" : "taken"}"></i>`)
        .join("");

      const tagText = room.seatsLeft <= 1 ? "Almost full" : index === 2 ? "Most private" : "Popular";

      card.innerHTML = `
        <div class="room-banner"><span class="room-tag">${tagText}</span></div>
        <div class="room-body">
          <h3>${room.name}</h3>
          <div class="room-price">Rs ${room.price.toLocaleString()}<span>per month</span></div>
          <div class="room-seats">
            <div class="tally">${tally}</div>
            <span class="seats-label">${room.seatsLeft} of ${room.capacity} seats open</span>
          </div>
          <ul class="room-features">
            ${room.features.map((f) => `<li>${checkIcon}${f}</li>`).join("")}
          </ul>
          <a href="#book" class="room-cta" data-room-id="${room.id}">Book this room</a>
        </div>
      `;
      grid.appendChild(card);

      const opt = document.createElement("option");
      opt.value = room.id;
      opt.textContent = `${room.name} — Rs ${room.price.toLocaleString()}/mo (${room.seatsLeft} left)`;
      roomSelect.appendChild(opt);
    });

    // Clicking "Book this room" pre-selects the room in the form below.
    document.querySelectorAll(".room-cta").forEach((btn) => {
      btn.addEventListener("click", () => {
        roomSelect.value = btn.dataset.roomId;
      });
    });
  } catch (err) {
    grid.innerHTML = `<p class="loading">Could not load rooms right now. Please refresh the page.</p>`;
    console.error(err);
  }
}

function setupForm() {
  const form = document.getElementById("inquiry-form");
  const status = document.getElementById("form-status");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    status.textContent = "Sending…";
    status.className = "form-status";

    const data = {
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      email: form.email.value.trim(),
      roomId: form.roomId.value,
      message: form.message.value.trim()
    };

    try {
      const res = await fetch("/api/inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      const result = await res.json();

      if (!res.ok) throw new Error(result.error || "Something went wrong.");

      status.innerHTML = `Thank you — we've received your inquiry and will call you soon. Prefer it faster? <a href="https://wa.me/923125303149?text=Hi%2C%20I%20just%20sent%20a%20booking%20inquiry%20for%20${encodeURIComponent(data.roomId)}%2C%20my%20name%20is%20${encodeURIComponent(data.name)}." target="_blank" rel="noopener" style="color:var(--whatsapp);font-weight:600;">Message us on WhatsApp</a>.`;
      status.className = "form-status ok";
      form.reset();
    } catch (err) {
      status.textContent = err.message;
      status.className = "form-status err";
    }
  });
}

// ---------- Sticky nav shadow on scroll ----------
function setupNavScroll() {
  const nav = document.getElementById("site-nav");
  if (!nav) return;
  window.addEventListener("scroll", () => {
    nav.classList.toggle("scrolled", window.scrollY > 12);
  });
}

// ---------- Mobile menu toggle ----------
function setupMobileNav() {
  const toggle = document.getElementById("nav-toggle");
  const links = document.getElementById("nav-links");
  if (!toggle || !links) return;
  toggle.addEventListener("click", () => links.classList.toggle("open"));
  links.querySelectorAll("a").forEach((a) =>
    a.addEventListener("click", () => links.classList.remove("open"))
  );
}

// ---------- Scroll-reveal animation ----------
function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("visible"));
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );
  items.forEach((el) => observer.observe(el));
}

loadRooms();
setupForm();
setupNavScroll();
setupMobileNav();
setupReveal();
