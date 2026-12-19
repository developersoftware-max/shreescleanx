/* Shree's CleanX — site behaviour */

const SITE = {
  // WhatsApp number in international format, digits only.
  whatsapp: "917302562455",
  email: "shreescleanx@gmail.com",
  // Optional: paste a form-service endpoint (for example a Formspree or
  // Web3Forms URL) to receive enquiries by email. While it is empty,
  // the enquiry form hands the message over to WhatsApp instead.
  enquiryEndpoint: "",
};

const waLink = (text) =>
  `https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`;

const tickInterest = (value) => {
  const box = document.querySelector(`#enquiry-form input[name="interest"][value="${value}"]`);
  if (box) box.checked = true;
};

/* ---------- Mobile navigation ---------- */
(() => {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
  };

  toggle.addEventListener("click", () => {
    setOpen(toggle.getAttribute("aria-expanded") !== "true");
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });

  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) setOpen(false);
  });
})();

/* ---------- WhatsApp order messages ---------- */
const rupees = (n) => `₹${n.toLocaleString("en-IN")}`;

// A product's details from its order button, e.g. "Golden Diva Bar (75 g, ₹80)".
const parseOrder = (text) => {
  const m = text?.match(/^(.*) \(([^,]+), ₹(\d+)\)$/);
  return m && { name: m[1], size: m[2], price: Number(m[3]) };
};

// Each line gives the price of one, e.g. "• 2 × ₹80 each [Golden Diva Bar (75 g)] – ₹160".
const orderMessage = (items, ask = "Please confirm availability and the courier charge.") =>
  [
    "Hello Shree's CleanX, I would like to order:",
    ...items.map((i) => `• ${i.qty} × ${rupees(i.price)} each [${i.name} (${i.size})] – ${rupees(i.qty * i.price)}`),
    `Total at MRP: ${rupees(items.reduce((n, i) => n + i.qty * i.price, 0))}, plus courier charges`,
    ask,
  ].join("\n");

// "Order on WhatsApp" on a product: the same message, for one of that item.
document.querySelectorAll("[data-order]").forEach((link) => {
  const product = link.getAttribute("data-order");
  const item = parseOrder(product);
  const ask = link.getAttribute("data-ask") || undefined;
  link.href = waLink(
    item
      ? orderMessage([{ ...item, qty: 1 }], ask)
      : `Hello Shree's CleanX, I would like to order the ${product}. ${ask || "Please confirm availability and the courier charge."}`
  );
});

document.querySelectorAll("[data-whatsapp]").forEach((link) => {
  link.href = waLink("Hello Shree's CleanX, I would like to know more about your handmade soaps.");
});

/* ---------- Order several items in one WhatsApp message ---------- */
(() => {
  const bar = document.getElementById("order-bar");
  const panel = document.getElementById("order-panel");
  if (!bar || !panel) return;

  const KEY = "shrees-order";
  const MAX = 99;
  const summary = bar.querySelector("[data-order-summary]");
  const openButton = bar.querySelector(".order-bar-summary");
  const list = panel.querySelector("[data-order-items]");
  const totalEl = panel.querySelector("[data-order-total]");
  const sendLinks = [...document.querySelectorAll("[data-order-send]")];

  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  // A spoken note for screen readers when the order changes.
  const status = document.createElement("p");
  status.className = "visually-hidden";
  status.setAttribute("aria-live", "polite");
  document.body.append(status);

  // Kept for this browser tab only: the list follows the visitor from page
  // to page, and is gone once they close the tab.
  const load = () => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(KEY));
      return Array.isArray(saved)
        ? saved.filter(
            (i) => i && typeof i.id === "string" && typeof i.name === "string" &&
              Number.isFinite(i.price) && Number.isInteger(i.qty) && i.qty > 0
          )
        : [];
    } catch {
      return [];
    }
  };
  const save = () => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(items));
    } catch {
      /* Storage can be blocked; the order still works on this page. */
    }
  };
  let items = load();

  const slots = [...document.querySelectorAll("[data-add-order]")]
    .map((slot) => {
      const card = slot.closest(".product[id]");
      const item = parseOrder(card?.querySelector("[data-order]")?.getAttribute("data-order"));
      return item && { slot, product: { id: card.id, ...item } };
    })
    .filter(Boolean);
  const catalog = new Map(slots.map(({ product }) => [product.id, product]));

  const find = (id) => items.find((i) => i.id === id);
  const totals = () => ({
    count: items.reduce((n, i) => n + i.qty, 0),
    total: items.reduce((n, i) => n + i.qty * i.price, 0),
  });
  const describe = ({ count, total }) => `${count} ${count === 1 ? "item" : "items"}, ${rupees(total)}`;

  const message = () => orderMessage(items);

  const stepper = (p, qty, text) => `<span class="stepper">
      <button type="button" data-act="less" data-id="${esc(p.id)}" aria-label="${
        qty > 1 ? `One fewer ${esc(p.name)}` : `Remove ${esc(p.name)} from your order`
      }">−</button>
      <output>${text}</output>
      <button type="button" data-act="more" data-id="${esc(p.id)}" aria-label="One more ${esc(p.name)}"${
        qty >= MAX ? " disabled" : ""
      }>+</button>
    </span>`;

  const render = () => {
    const t = totals();

    slots.forEach(({ slot, product }) => {
      const qty = find(product.id)?.qty || 0;
      slot.innerHTML = qty
        ? stepper(product, qty, `${qty} in your order`)
        : `<button class="btn btn-outline" type="button" data-act="add" data-id="${esc(product.id)}">Add to my order</button>`;
    });

    bar.hidden = !t.count;
    document.body.classList.toggle("has-order", t.count > 0);
    summary.textContent = describe(t);

    list.innerHTML = t.count
      ? items
          .map(
            (i) => `<li class="order-item">
        <div><span class="order-item-name">${esc(i.name)}</span><span class="order-item-meta">${esc(i.size)}, ${rupees(i.price)} each</span></div>
        ${stepper(i, i.qty, String(i.qty))}
        <span class="order-item-sum">${rupees(i.qty * i.price)}</span>
      </li>`
          )
          .join("")
      : `<li class="order-empty">Your order is empty. Add soaps from the Products page.</li>`;
    totalEl.textContent = rupees(t.total);
    panel.classList.toggle("is-empty", !t.count);

    const href = waLink(message());
    sendLinks.forEach((a) => (a.href = href));
  };

  const setQty = (id, qty) => {
    const product = find(id) || catalog.get(id);
    if (!product) return;
    qty = Math.max(0, Math.min(MAX, qty));
    const existing = find(id);
    if (existing) {
      if (qty) existing.qty = qty;
      else items = items.filter((i) => i !== existing);
    } else if (qty) {
      const { name, size, price } = product;
      items.push({ id, name, size, price, qty });
    }
    save();
    render();
    status.textContent = `${product.name}: ${qty ? `${qty} in your order` : "removed"}. Your order: ${describe(totals())}.`;
  };

  document.addEventListener("click", (e) => {
    const control = e.target.closest("[data-act]");
    if (!control) return;
    const { act, id } = control.dataset;
    const qty = find(id)?.qty || 0;
    const inPanel = panel.contains(control);
    const slot = control.closest("[data-add-order]");

    setQty(id, act === "less" ? qty - 1 : qty + 1);

    // The controls are redrawn, so put focus back on the matching one.
    const scope = inPanel ? list : slot;
    if (!scope) return;
    const sel = (a) => `[data-act="${a}"][data-id="${CSS.escape(id)}"]`;
    const next = scope.querySelector(sel(act)) || scope.querySelector(sel(act === "less" ? "add" : "more"));
    (next || (inPanel ? panel.querySelector(".order-close") : null))?.focus();
  });

  openButton.addEventListener("click", () => {
    render();
    if (typeof panel.showModal === "function") panel.showModal();
    else panel.setAttribute("open", "");
  });

  const close = () => (typeof panel.close === "function" ? panel.close() : panel.removeAttribute("open"));
  panel.querySelectorAll("[data-order-close]").forEach((b) => b.addEventListener("click", close));

  // A click on the dimmed page around the panel closes it.
  panel.addEventListener("click", (e) => {
    if (e.target !== panel) return;
    const r = panel.getBoundingClientRect();
    const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!inside) close();
  });

  panel.querySelector("[data-order-clear]").addEventListener("click", () => {
    items = [];
    save();
    render();
    status.textContent = "Your order is cleared.";
    close();
  });

  // Coming back with the browser's Back button can show an older copy of the page.
  addEventListener("pageshow", (e) => {
    if (e.persisted) {
      items = load();
      render();
    }
  });

  render();
})();

/* ---------- Footer year ---------- */
document.querySelectorAll("[data-year]").forEach((el) => {
  el.textContent = new Date().getFullYear();
});

/* ---------- Home: set the bars down on the tray ---------- */
(() => {
  const tray = document.querySelector(".tray-list");
  if (!tray) return;
  [...tray.children].forEach((li, i) => li.style.setProperty("--i", i));

  const start = () => tray.classList.add("is-ready");
  if (!("IntersectionObserver" in window)) return start();

  const io = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        start();
        io.disconnect();
      }
    },
    { threshold: 0.2 }
  );
  io.observe(tray);
})();

/* ---------- Products: filter by skin type ---------- */
(() => {
  const filter = document.querySelector(".filter");
  if (!filter) return;
  const chips = [...filter.querySelectorAll(".chip")];
  const products = [...document.querySelectorAll("li.product[data-for]")];
  const count = document.querySelector(".filter-count");

  const apply = (value) => {
    let shown = 0;
    products.forEach((p) => {
      const tags = (p.dataset.for || "").split(" ");
      const match = value === "all" || tags.includes(value);
      p.hidden = !match;
      if (match) shown += 1;
    });
    chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === value)));
    if (count) count.textContent = `Showing ${shown} of ${products.length} bars`;
  };

  filter.addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    apply(chip.dataset.filter);
    // If the buttons are pinned and you were part-way down the bars, go back to the first bar shown
    // (the list may now be much shorter, so work from where the count sits on the page)
    const strip = filter.closest(".filter-bar");
    if (strip && count) {
      const pinnedBottom = parseFloat(getComputedStyle(strip).top) + strip.offsetHeight;
      const target = count.getBoundingClientRect().top + scrollY - pinnedBottom - 8;
      if (scrollY > target) window.scrollTo({ top: target, behavior: "instant" });
    }
  });

  apply("all");
})();

/* ---------- Contact: enquiry form ---------- */
(() => {
  const form = document.getElementById("enquiry-form");
  if (!form) return;
  const thanks = document.getElementById("enquiry-thanks");
  const thanksTitle = document.getElementById("thanks-title");
  const thanksText = document.getElementById("thanks-text");
  const thanksActions = document.getElementById("thanks-actions");

  // Pre-tick an interest when arriving from "Request a quote" or "Become a dealer".
  const preset = new URLSearchParams(location.search).get("interest");
  if (preset && /^[a-z-]+$/.test(preset)) tickInterest(preset);

  const rules = {
    name: (v) => (v.trim().length >= 2 ? "" : "Enter your full name."),
    mobile: (v) => {
      const digits = v.replace(/\D/g, "");
      const local = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
      return /^[6-9]\d{9}$/.test(local)
        ? ""
        : "Enter a 10-digit mobile number so we can call or WhatsApp you back.";
    },
    email: (v) =>
      !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())
        ? ""
        : "Check the email address, or leave it empty.",
    city: (v) => (v.trim().length >= 2 ? "" : "Enter your city and state."),
  };

  const check = (input) => {
    const rule = rules[input.name];
    if (!rule) return true;
    const message = rule(input.value);
    const field = input.closest(".field");
    const error = field.querySelector(".field-error");
    field.classList.toggle("has-error", Boolean(message));
    input.setAttribute("aria-invalid", message ? "true" : "false");
    error.textContent = message;
    return !message;
  };

  Object.keys(rules).forEach((name) => {
    const input = form.elements[name];
    input.addEventListener("blur", () => {
      if (input.value) check(input);
    });
    input.addEventListener("input", () => {
      if (input.closest(".field").classList.contains("has-error")) check(input);
    });
  });

  const compose = (data) => {
    const lines = [
      "New enquiry from the Shree's CleanX website",
      "",
      `Name: ${data.name}`,
    ];
    if (data.company) lines.push(`Company / organisation: ${data.company}`);
    lines.push(`Mobile: ${data.mobile}`);
    if (data.email) lines.push(`Email: ${data.email}`);
    lines.push(`City / state: ${data.city}`);
    if (data.interests.length) lines.push(`Interested in: ${data.interests.join(", ")}`);
    if (data.message) lines.push("", `Message: ${data.message}`);
    return lines.join("\n");
  };

  const showThanks = (viaWhatsApp, text) => {
    form.hidden = true;
    thanks.hidden = false;
    if (viaWhatsApp) {
      thanksTitle.textContent = "One last step";
      thanksText.textContent =
        "Your enquiry is written out and ready. Press Send on WhatsApp, then send the message, and our team will contact you shortly via phone, WhatsApp, or email.";
      thanksActions.hidden = false;
      document.getElementById("thanks-wa").href = waLink(text);
      document.getElementById("thanks-email").href = `mailto:${SITE.email}?subject=${encodeURIComponent(
        "Enquiry from the website"
      )}&body=${encodeURIComponent(text)}`;
    }
    thanks.focus();
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const inputs = Object.keys(rules).map((n) => form.elements[n]);
    const results = inputs.map(check);
    const firstBad = inputs[results.indexOf(false)];
    if (firstBad) {
      firstBad.focus();
      return;
    }

    const data = {
      name: form.elements.name.value.trim(),
      company: form.elements.company.value.trim(),
      mobile: form.elements.mobile.value.trim(),
      email: form.elements.email.value.trim(),
      city: form.elements.city.value.trim(),
      interests: [...form.querySelectorAll('input[name="interest"]:checked')].map(
        (b) => b.dataset.label
      ),
      message: form.elements.message.value.trim(),
    };
    const text = compose(data);
    const button = form.querySelector('button[type="submit"]');

    if (SITE.enquiryEndpoint) {
      button.disabled = true;
      button.textContent = "Sending…";
      try {
        const res = await fetch(SITE.enquiryEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ ...data, interests: data.interests.join(", "), _subject: "Website enquiry" }),
        });
        if (!res.ok) throw new Error(String(res.status));
        showThanks(false, text);
      } catch {
        button.disabled = false;
        button.textContent = "Send enquiry";
        const status = document.getElementById("form-status");
        status.textContent =
          "Your enquiry could not be sent. Check your connection and try again, or WhatsApp us on +91 73025 62455.";
      }
      return;
    }

    showThanks(true, text);
  });
})();

/* ---------- Single-page preview: one view per page, routed by #hash ---------- */
(() => {
  const views = [...document.querySelectorAll("[data-view]")];
  if (!views.length) return;
  const navLinks = [...document.querySelectorAll(".site-nav a[data-route]")];
  const footLinks = [...document.querySelectorAll(".site-footer a[data-route]")];
  const cta = document.querySelector(".cta");
  const shortcuts = { quote: ["enquiry", "bulk"], dealer: ["enquiry", "dealer"] };
  let current = null;

  const show = () => {
    let name = decodeURIComponent(location.hash.slice(1)) || "home";
    let preset = null;
    if (shortcuts[name]) [name, preset] = shortcuts[name];

    let view = views.find((v) => v.dataset.view === name);
    const target = view ? null : document.getElementById(name);
    if (!view && target) {
      // A target outside every view (like the skip link's #main) keeps the current view.
      view = target.closest("[data-view]") || current;
    }
    if (!view) view = views[0];

    views.forEach((v) => (v.hidden = v !== view));
    navLinks.forEach((a) =>
      a.dataset.route === view.dataset.view
        ? a.setAttribute("aria-current", "page")
        : a.removeAttribute("aria-current")
    );
    // The footer's Explore list leaves out the page you are on.
    footLinks.forEach((a) => (a.parentElement.hidden = a.dataset.route === view.dataset.view));
    if (cta) cta.hidden = view.hasAttribute("data-no-cta");
    if (preset) tickInterest(preset);

    if (target && view.contains(target)) target.scrollIntoView({ behavior: "instant" });
    else if (view !== current) window.scrollTo({ top: 0, behavior: "instant" });
    current = view;
  };

  addEventListener("hashchange", show);
  show();
})();

/* ---------- Products: mark the category you are looking at in the category links ---------- */
(() => {
  const bar = document.querySelector(".cat-bar");
  if (!bar) return;
  const nav = bar.querySelector(".cat-nav");
  const pairs = [...nav.querySelectorAll('a[href^="#"]')]
    .map((a) => [a, document.getElementById(a.getAttribute("href").slice(1))])
    .filter(([, section]) => section);
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;
  let active = null;
  let queued = false;

  const update = () => {
    queued = false;
    if (!bar.offsetParent) return; // the Products view is hidden in the preview
    const rect = bar.getBoundingClientRect();
    const height = `${Math.round(rect.height)}px`;
    if (root.style.getPropertyValue("--cat-bar-h") !== height) root.style.setProperty("--cat-bar-h", height);
    let next = null;
    // Only once the links have reached the header, so nothing looks picked at the top of the page
    if (rect.top <= parseFloat(getComputedStyle(bar).top) + 40) {
      for (const [a, section] of pairs) if (section.getBoundingClientRect().top <= rect.bottom + 32) next = a;
    }
    if (next === active) return;
    if (active) active.removeAttribute("aria-current");
    if (next) next.setAttribute("aria-current", "true");
    active = next;
    if (next && nav.scrollWidth > nav.clientWidth) {
      const n = nav.getBoundingClientRect();
      const a = next.getBoundingClientRect();
      nav.scrollBy({ left: a.left - n.left - (n.width - a.width) / 2, behavior: calm.matches ? "auto" : "smooth" });
    }
  };
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  };

  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  addEventListener("hashchange", queue);
  update();
})();

/* ---------- Gallery: the silent ingredients video plays while it is on screen ---------- */
(() => {
  const videos = [...document.querySelectorAll("video[data-autoplay]")];
  if (!videos.length || !("IntersectionObserver" in window)) return;
  // Leave it still for people who ask for less motion or less data.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData) return;

  videos.forEach((video) => {
    video.muted = true;
    let pausedByUs = false;
    let stoppedByVisitor = false;
    video.addEventListener("pause", () => {
      if (pausedByUs) pausedByUs = false;
      else stoppedByVisitor = true;
    });
    video.addEventListener("play", () => {
      stoppedByVisitor = false;
    });
    new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !stoppedByVisitor) {
          video.play().catch(() => {});
        } else if (!entry.isIntersecting && !video.paused) {
          pausedByUs = true;
          video.pause();
        }
      },
      { threshold: 0.5 }
    ).observe(video);
  });
})();
