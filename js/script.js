/* ==========================================================================
   Bulbul Hasan, Portfolio scripts
   One file is shared by all pages. Every init function first checks whether
   its elements exist on the current page, so it is safe to load everywhere.
   ========================================================================== */

// Tell CSS that JavaScript is running (used by the .reveal animation)
document.documentElement.classList.add("js");

document.addEventListener("DOMContentLoaded", function () {
  initThemeToggle();
  initMobileNav();
  initPhotoStack();
  setFooterYear();
  initImageFallbacks();
  initReveal();
  initGalleryFilter();
  initLightbox();
  initContactForm();
});


/* --------------------------------------------------------------------------
   0. Dark / light theme toggle
   theme.js sets the starting theme; this button switches it and saves
   the choice so it is remembered on every page.
   -------------------------------------------------------------------------- */
function initThemeToggle() {
  const button = document.querySelector(".theme-toggle");
  if (!button) return;

  const root = document.documentElement;
  const icon = button.querySelector(".theme-icon");
  const label = button.querySelector(".theme-label");

  function updateButton() {
    const isDark = root.getAttribute("data-theme") === "dark";
    // The button shows the theme you can switch TO
    icon.textContent = isDark ? "☀" : "☾";
    label.textContent = isDark ? "Light" : "Dark";
    button.setAttribute("aria-pressed", String(isDark));
  }

  button.addEventListener("click", function () {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("theme", next);
    } catch (e) {
      // Saving is optional; the theme still changes for this page
    }
    updateButton();
  });

  updateButton();
}


/* --------------------------------------------------------------------------
   1. Mobile navigation toggle
   -------------------------------------------------------------------------- */
function initMobileNav() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;

  function setOpen(isOpen) {
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.querySelector(".visually-hidden").textContent = isOpen ? "Close menu" : "Open menu";
    nav.classList.toggle("is-open", isOpen);
  }

  toggle.addEventListener("click", function () {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    setOpen(!isOpen);
  });

  // Close the menu after a link is chosen
  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      setOpen(false);
    });
  });

  // Close with the Escape key
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      toggle.focus();
    }
  });
}


/* --------------------------------------------------------------------------
   1b. Home page photo stack
   Clicking the stack sends the front photo to the back and moves every
   other photo one step forward, by updating each card's data-pos.
   -------------------------------------------------------------------------- */
function initPhotoStack() {
  const stack = document.querySelector("[data-stack]");
  if (!stack) return;

  const cards = stack.querySelectorAll(".polaroid");
  const total = cards.length;

  function next() {
    cards.forEach(function (card) {
      const pos = Number(card.dataset.pos);
      card.dataset.pos = (pos - 1 + total) % total; // 0 goes to the back
    });
  }

  // Click anywhere on the stack (the round button is inside it, so it works too)
  stack.addEventListener("click", next);
}


/* --------------------------------------------------------------------------
   2. Current year in footer
   -------------------------------------------------------------------------- */
function setFooterYear() {
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
}


/* --------------------------------------------------------------------------
   3. Image placeholders
   If an image file does not exist yet, show a labelled placeholder box
   (styled by .media.is-missing in CSS) instead of a broken-image icon.
   -------------------------------------------------------------------------- */
function markMissing(img) {
  const wrapper = img.closest(".media");
  if (wrapper) wrapper.classList.add("is-missing");
}

function watchImage(img) {
  img.addEventListener("error", function () {
    markMissing(img);
  });
  img.addEventListener("load", function () {
    const wrapper = img.closest(".media");
    if (wrapper) wrapper.classList.remove("is-missing");
  });
  // The image may have failed before this script ran
  if (img.complete && img.naturalWidth === 0) {
    markMissing(img);
  }
}

function initImageFallbacks() {
  document.querySelectorAll(".media img").forEach(watchImage);
}


/* --------------------------------------------------------------------------
   4. Fade-in on scroll
   -------------------------------------------------------------------------- */
function initReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  // Older browsers: just show everything
  if (!("IntersectionObserver" in window)) {
    items.forEach(function (el) {
      el.classList.add("is-visible");
    });
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  items.forEach(function (el) {
    observer.observe(el);
  });
}


/* --------------------------------------------------------------------------
   5. Gallery category filter
   Buttons have data-filter="street" etc. Photos have data-category="street".
   -------------------------------------------------------------------------- */
function initGalleryFilter() {
  const buttons = document.querySelectorAll(".filter-btn");
  const items = document.querySelectorAll(".gallery-item");
  if (!buttons.length || !items.length) return;

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      const filter = button.dataset.filter;

      // Update which button looks active
      buttons.forEach(function (b) {
        const active = b === button;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", String(active));
      });

      // Show matching photos, hide the rest
      items.forEach(function (item) {
        const match = filter === "all" || item.dataset.category === filter;
        item.hidden = !match;
      });
    });
  });
}


/* --------------------------------------------------------------------------
   6. Lightbox
   Click a photo to view it larger. Works with mouse, keyboard
   (Enter to open, ← → to move, Esc to close) and respects the active filter.
   -------------------------------------------------------------------------- */
function initLightbox() {
  const lightbox = document.getElementById("lightbox");
  const gallery = document.querySelector(".gallery");
  if (!lightbox || !gallery) return;

  const lbImg = lightbox.querySelector(".lightbox-img");
  const lbMedia = lightbox.querySelector(".media");
  const lbTitle = lightbox.querySelector(".lightbox-title");
  const lbMeta = lightbox.querySelector(".lightbox-meta");
  const lbCaption = lightbox.querySelector(".lightbox-caption");
  const lbCounter = lightbox.querySelector(".lightbox-counter");
  const closeBtn = lightbox.querySelector(".lightbox-close");
  const prevBtn = lightbox.querySelector(".lightbox-prev");
  const nextBtn = lightbox.querySelector(".lightbox-next");

  let visibleItems = [];
  let currentIndex = 0;
  let lastFocused = null;

  watchImage(lbImg);

  function show(index) {
    // Wrap around at both ends
    currentIndex = (index + visibleItems.length) % visibleItems.length;
    const item = visibleItems[currentIndex];
    const img = item.querySelector("img");

    lbMedia.classList.remove("is-missing");
    lbMedia.dataset.label = item.querySelector(".media").dataset.label;
    lbImg.src = img.getAttribute("src");
    lbImg.alt = img.alt;
    lbTitle.textContent = item.querySelector(".caption-title").textContent;
    lbMeta.textContent = item.querySelector(".photo-meta").textContent;
    lbCaption.textContent = item.querySelector(".photo-caption").textContent;
    lbCounter.textContent = (currentIndex + 1) + " / " + visibleItems.length;
  }

  function open(item) {
    visibleItems = Array.from(gallery.querySelectorAll(".gallery-item:not([hidden])"));
    lastFocused = document.activeElement;
    show(visibleItems.indexOf(item));
    lightbox.hidden = false;
    document.body.classList.add("no-scroll");
    closeBtn.focus();
  }

  function close() {
    lightbox.hidden = true;
    document.body.classList.remove("no-scroll");
    if (lastFocused) lastFocused.focus(); // return focus to the clicked photo
  }

  gallery.querySelectorAll(".gallery-item button").forEach(function (button) {
    button.addEventListener("click", function () {
      open(button.closest(".gallery-item"));
    });
  });

  closeBtn.addEventListener("click", close);
  prevBtn.addEventListener("click", function () { show(currentIndex - 1); });
  nextBtn.addEventListener("click", function () { show(currentIndex + 1); });

  // Clicking the dark background (not the photo) closes the lightbox
  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) close();
  });

  document.addEventListener("keydown", function (event) {
    if (lightbox.hidden) return;
    if (event.key === "Escape") close();
    if (event.key === "ArrowLeft") show(currentIndex - 1);
    if (event.key === "ArrowRight") show(currentIndex + 1);

    // Keep Tab focus inside the lightbox
    if (event.key === "Tab") {
      const focusable = [closeBtn, prevBtn, nextBtn];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
}


/* --------------------------------------------------------------------------
   7. Contact form validation
   Frontend only: this checks the input in the browser. It does NOT send or
   store the message anywhere (see sendMessage() at the bottom).
   -------------------------------------------------------------------------- */
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const status = document.getElementById("form-status");
  const message = form.elements["message"];
  const counter = document.getElementById("message-count");
  const MIN_MESSAGE = 20;

  // Each rule returns an error text, or "" when the field is valid
  const rules = {
    fullname: function () {
      const value = form.elements["fullname"].value.trim();
      if (value === "") return "Please enter your full name.";
      if (value.length < 2) return "Name must be at least 2 characters.";
      return "";
    },
    email: function () {
      const value = form.elements["email"].value.trim();
      const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
      if (value === "") return "Please enter your email address.";
      if (!pattern.test(value)) return "Please enter a valid email, e.g. name@example.com.";
      return "";
    },
    purpose: function () {
      return form.querySelector('input[name="purpose"]:checked')
        ? ""
        : "Please choose a purpose of contact.";
    },
    interest: function () {
      return form.querySelector('input[name="interest"]:checked')
        ? ""
        : "Please select at least one area of interest.";
    },
    subject: function () {
      return form.elements["subject"].value === "" ? "Please choose a subject." : "";
    },
    message: function () {
      const length = message.value.trim().length;
      if (length === 0) return "Please write a message.";
      if (length < MIN_MESSAGE) return "Message must be at least " + MIN_MESSAGE + " characters (currently " + length + ").";
      return "";
    }
  };

  // Show or clear the error for one field. Returns true if valid.
  function validateField(name) {
    const error = rules[name]();
    const errorEl = document.getElementById(name + "-error");
    const inputs = form.querySelectorAll('[name="' + name + '"]');

    errorEl.textContent = error;
    inputs.forEach(function (input) {
      if (error) {
        input.setAttribute("aria-invalid", "true");
      } else {
        input.removeAttribute("aria-invalid");
      }
    });
    return error === "";
  }

  // Live character counter for the message
  function updateCounter() {
    counter.textContent = message.value.trim().length + " characters";
  }
  message.addEventListener("input", updateCounter);
  updateCounter();

  // Re-check a field as soon as the user changes it (only after a first error)
  Object.keys(rules).forEach(function (name) {
    form.querySelectorAll('[name="' + name + '"]').forEach(function (input) {
      const eventName = (input.type === "radio" || input.type === "checkbox" || input.tagName === "SELECT") ? "change" : "input";
      input.addEventListener(eventName, function () {
        if (document.getElementById(name + "-error").textContent) {
          validateField(name);
        }
      });
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault(); // stop the browser from reloading the page

    let firstInvalid = null;
    Object.keys(rules).forEach(function (name) {
      const valid = validateField(name);
      if (!valid && !firstInvalid) {
        firstInvalid = form.querySelector('[name="' + name + '"]');
      }
    });

    status.className = "form-status";

    if (firstInvalid) {
      status.classList.add("is-error");
      status.textContent = "Please fix the highlighted fields and try again.";
      firstInvalid.focus();
      return;
    }

    const name = form.elements["fullname"].value.trim();
    status.classList.add("is-success");
    status.textContent =
      "Thank you, " + name + "! Your message passed validation. " +
      "Note: this is a frontend demo, so the message has not been sent or stored.";

    form.reset();
    updateCounter();
  });
}

/*
   Future improvement: real message delivery.
   A form service (e.g. Formspree) or a backend would be connected here,
   for example with fetch() or jQuery's $.ajax(). Not active in this version.

function sendMessage(formData) {
  return fetch("https://formspree.io/f/YOUR_FORM_ID", {
    method: "POST",
    body: formData,
    headers: { Accept: "application/json" }
  });
}
*/
