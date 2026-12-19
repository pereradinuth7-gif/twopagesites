"use strict";

document.documentElement.classList.add("js");

const menuToggle = document.querySelector(".menu-toggle");
const primaryNavigation = document.querySelector("#primary-navigation");
const copyrightYear = document.querySelector("#copyright-year");
const projectEnquiryForm = document.querySelector("#project-enquiry-form");

const WHATSAPP_PHONE_NUMBER = "94786788925";

if (projectEnquiryForm instanceof HTMLFormElement) {
  const packageField = projectEnquiryForm.elements.namedItem("package");
  const maintenanceField = projectEnquiryForm.elements.namedItem("maintenance");
  const query = new URLSearchParams(window.location.search);
  const requestedPackage = query.get("package");
  const packageOptions = {
    starter: "Starter",
    growth: "Growth",
    custom: "Custom",
  };

  if (
    maintenanceField instanceof HTMLInputElement &&
    (query.get("maintenance") === "yes" || requestedPackage?.toLowerCase() === "maintenance")
  ) {
    maintenanceField.checked = true;
  }

  if (
    packageField instanceof HTMLSelectElement &&
    requestedPackage &&
    Object.hasOwn(packageOptions, requestedPackage.toLowerCase())
  ) {
    packageField.value = packageOptions[requestedPackage.toLowerCase()];
  }

  projectEnquiryForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!projectEnquiryForm.reportValidity()) {
      return;
    }

    const formData = new FormData(projectEnquiryForm);
    const selectedPackage = formData.get("package");
    const maintenanceRequested = formData.has("maintenance");
    const message = [
      maintenanceRequested
        ? "Hi twopagesites, I'd like to discuss a website project and ongoing maintenance."
        : "Hi twopagesites, I'd like to discuss a website project.",
      "",
      `Name: ${formData.get("name")}`,
      `Business: ${formData.get("business")}`,
      `Email: ${formData.get("email") || "Not provided"}`,
      `Website package: ${selectedPackage}`,
      `Website maintenance: ${maintenanceRequested ? "Yes, please discuss options." : "No, not at this time."}`,
    ].join("\n");

    window.location.assign(
      `https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(message)}`,
    );
  });
}

function setMenuOpen(isOpen) {
  if (!menuToggle || !primaryNavigation) {
    return;
  }

  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  primaryNavigation.classList.toggle("is-open", isOpen);
}

if (menuToggle && primaryNavigation) {
  menuToggle.addEventListener("click", () => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    setMenuOpen(!isOpen);
  });

  primaryNavigation.addEventListener("click", (event) => {
    if (event.target instanceof Element && event.target.closest("a")) {
      setMenuOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
    if (event.key === "Escape" && isOpen) {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 760) {
      setMenuOpen(false);
    }
  });
}

if (copyrightYear) {
  copyrightYear.textContent = String(new Date().getFullYear());
}

function setupRevealAnimations() {
  const revealElements = document.querySelectorAll("[data-reveal]");

  revealElements.forEach((element) => {
    const group = element.closest(".service-grid, .process-list, .pricing-grid, .enquiry-steps");
    if (group) {
      const index = Array.from(group.querySelectorAll("[data-reveal]")).indexOf(element);
      element.style.setProperty("--reveal-delay", `${Math.max(index, 0) * 90}ms`);
    }
  });

  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      });
    },
    {
      rootMargin: "0px 0px -8% 0px",
      threshold: 0.12,
    },
  );

  revealElements.forEach((element) => observer.observe(element));
}

function setupFaqAccordion() {
  const faqButtons = document.querySelectorAll(".faq-button");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  faqButtons.forEach((button) => {
    const answerId = button.getAttribute("aria-controls");
    const answer = answerId ? document.getElementById(answerId) : null;

    if (!(answer instanceof HTMLElement)) {
      return;
    }

    answer.hidden = true;
    answer.style.height = "0px";
    answer.style.opacity = "0";

    button.addEventListener("click", () => {
      if (answer.dataset.animating === "true") {
        return;
      }

      const shouldOpen = button.getAttribute("aria-expanded") !== "true";

      if (reducedMotion.matches || typeof answer.animate !== "function") {
        button.setAttribute("aria-expanded", String(shouldOpen));
        answer.hidden = !shouldOpen;
        return;
      }

      answer.dataset.animating = "true";
      answer.style.overflow = "hidden";

      if (shouldOpen) {
        answer.hidden = false;
        const targetHeight = answer.scrollHeight;
        answer.style.height = "0px";
        answer.style.opacity = "0";
        button.setAttribute("aria-expanded", "true");

        const animation = answer.animate(
          [
            { height: "0px", opacity: 0 },
            { height: `${targetHeight}px`, opacity: 1 },
          ],
          { duration: 240, easing: "ease-out" },
        );

        animation.onfinish = () => {
          answer.style.removeProperty("height");
          answer.style.removeProperty("opacity");
          answer.style.removeProperty("overflow");
          delete answer.dataset.animating;
        };
        return;
      }

      const currentHeight = answer.scrollHeight;
      answer.style.height = `${currentHeight}px`;
      answer.style.opacity = "1";

      const animation = answer.animate(
        [
          { height: `${currentHeight}px`, opacity: 1 },
          { height: "0px", opacity: 0 },
        ],
        { duration: 220, easing: "ease-in" },
      );

      animation.onfinish = () => {
        button.setAttribute("aria-expanded", "false");
        answer.hidden = true;
        answer.style.removeProperty("height");
        answer.style.removeProperty("opacity");
        answer.style.removeProperty("overflow");
        delete answer.dataset.animating;
      };
    });
  });
}

setupRevealAnimations();
setupFaqAccordion();
