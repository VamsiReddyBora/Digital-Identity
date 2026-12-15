/* Portfolio interactive filters & copy helpers */
document.addEventListener("DOMContentLoaded", () => {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".project-card");

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.filter;
      filterBtns.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");

      cards.forEach((card) => {
        const match = cat === "all" || card.dataset.category === cat;
        card.style.display = match ? "flex" : "none";
      });
    });
  });

  const navToggle = document.getElementById("nav-toggle");
  const mobileMenu = document.getElementById("mobile-menu");
  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const open = mobileMenu.hasAttribute("hidden");
      if (open) {
        mobileMenu.removeAttribute("hidden");
      } else {
        mobileMenu.setAttribute("hidden", "");
      }
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.setAttribute("hidden", "");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const val = btn.dataset.copy;
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        const orig = btn.textContent;
        btn.textContent = "Copied";
        setTimeout(() => { btn.textContent = orig; }, 1600);
      } catch {
        btn.textContent = val;
      }
    });
  });

  // Minimal Contact Box (email + message)
  const contactForm = document.getElementById("contact-form");
  const emailInput = document.getElementById("contact-email");
  const msgInput = document.getElementById("contact-message");
  const statusEl = document.getElementById("contact-status");

  if (contactForm && emailInput && msgInput && statusEl) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const sender = emailInput.value.trim();
      const bodyText = msgInput.value.trim();
      if (!sender || !bodyText) return;

      const body = `From: ${sender}\n\n${bodyText}`;
      const mailHref = `mailto:vamsireddy2534@gmail.com?subject=${encodeURIComponent(`Portfolio message from ${sender}`)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailHref;

      statusEl.innerHTML = "";
      const note = document.createTextNode("Prepared in mail client · ");
      const link = document.createElement("a");
      link.href = mailHref;
      link.textContent = "Open Mail ↗";
      statusEl.append(note, link);
    });
  }
});
