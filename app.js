const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".primary-navigation");
const siteHeader = document.querySelector(".site-header");
const servicesViewport = document.querySelector(".services-viewport");
const serviceCards = [...document.querySelectorAll(".service-card")];
const previousButton = document.querySelector(".carousel-previous");
const nextButton = document.querySelector(".carousel-next");
const moreProjectsButton = document.querySelector(".more-projects");
const moreProjectsGrid = document.querySelector("#more-projects");
const contactForm = document.querySelector("#contact-form");
const yearLabel = document.querySelector("#current-year");

document.querySelectorAll('img[loading="lazy"]').forEach((image) => {
  image.classList.add("lazy-image");

  const revealImage = () => image.classList.add("is-loaded");
  if (image.complete) {
    revealImage();
    return;
  }

  image.addEventListener("load", revealImage, { once: true });
  image.addEventListener("error", revealImage, { once: true });
});

if (yearLabel) {
  yearLabel.textContent = String(new Date().getFullYear());
}

function closeNavigation() {
  menuToggle?.setAttribute("aria-expanded", "false");
  menuToggle?.setAttribute("aria-label", "Open navigation");
  navigation?.classList.remove("is-open");
}

menuToggle?.addEventListener("click", () => {
  const isExpanded = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isExpanded));
  menuToggle.setAttribute("aria-label", isExpanded ? "Open navigation" : "Close navigation");
  navigation?.classList.toggle("is-open", !isExpanded);
});

navigation?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", closeNavigation);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle?.getAttribute("aria-expanded") === "true") {
    closeNavigation();
    menuToggle.focus();
  }
});

document.addEventListener("click", (event) => {
  if (
    menuToggle?.getAttribute("aria-expanded") === "true"
    && event.target instanceof Node
    && !siteHeader?.contains(event.target)
  ) {
    closeNavigation();
  }
});

const navigationSections = [...(navigation?.querySelectorAll('a[href^="#"]') || [])]
  .map((link) => ({ link, section: document.querySelector(link.getAttribute("href")) }))
  .filter(({ section }) => section);

if ("IntersectionObserver" in window) {
  const navigationObserver = new IntersectionObserver((entries) => {
    const activeEntry = entries
      .filter((entry) => entry.isIntersecting)
      .sort((first, second) => first.boundingClientRect.top - second.boundingClientRect.top)[0];

    if (!activeEntry) return;
    navigationSections.forEach(({ link, section }) => {
      if (section === activeEntry.target) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }, { rootMargin: "-20% 0px -70% 0px" });

  navigationSections.forEach(({ section }) => navigationObserver.observe(section));
}

function updateCarouselControls() {
  if (!servicesViewport || !previousButton || !nextButton) return;
  const maxScroll = servicesViewport.scrollWidth - servicesViewport.clientWidth;
  const hasOverflow = maxScroll > 2;
  previousButton.disabled = !hasOverflow || servicesViewport.scrollLeft <= 2;
  nextButton.disabled = !hasOverflow || servicesViewport.scrollLeft >= maxScroll - 2;
}

function scrollServices(direction) {
  if (!servicesViewport || serviceCards.length === 0) return;
  const firstCard = serviceCards[0];
  const gap = Number.parseFloat(getComputedStyle(servicesViewport.querySelector(".services-track")).columnGap) || 0;
  const cardWidth = firstCard.getBoundingClientRect().width + gap;
  servicesViewport.scrollBy({ left: direction * cardWidth, behavior: "smooth" });
}

previousButton?.addEventListener("click", () => scrollServices(-1));
nextButton?.addEventListener("click", () => scrollServices(1));
servicesViewport?.addEventListener("scroll", updateCarouselControls, { passive: true });
window.addEventListener("resize", updateCarouselControls);
updateCarouselControls();

moreProjectsButton?.addEventListener("click", (event) => {
  event.preventDefault();
  const isExpanded = moreProjectsButton.getAttribute("aria-expanded") === "true";
  moreProjectsButton.setAttribute("aria-expanded", String(!isExpanded));
  moreProjectsGrid.hidden = isExpanded;
  moreProjectsButton.innerHTML = isExpanded
    ? 'See More Projects <span aria-hidden="true">↗</span>'
    : 'Show Fewer Projects <span aria-hidden="true">↗</span>';
});

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;

  const formData = new FormData(contactForm);
  const projectType = String(formData.get("project-type"));
  const message = [
    `Name: ${formData.get("name")}`,
    `Email: ${formData.get("email")}`,
    `Project type: ${projectType}`,
    "",
    String(formData.get("message")),
  ].join("\n");
  const subject = encodeURIComponent(`Apex Arc inquiry — ${projectType}`);
  const body = encodeURIComponent(message);

  window.location.href = `mailto:hello@apexarc.studio?subject=${subject}&body=${body}`;
});

const revealTargets = document.querySelectorAll(".about, .services, .process, .portfolio, .contact-section, .site-footer");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !prefersReducedMotion) {
  const staggeredItems = document.querySelectorAll([
    ".statistics .statistic",
    ".services-track .service-card",
    ".process-steps article",
    ".portfolio-grid > .portfolio-column",
    ".more-projects-grid > .project-card",
    ".contact-intro",
    ".contact-form",
  ].join(", "));

  staggeredItems.forEach((element, index) => {
    element.classList.add("stagger-reveal");
    element.style.setProperty("--stagger-delay", `${(index % 4) * 90}ms`);
  });

  revealTargets.forEach((element) => element.classList.add("reveal-on-scroll"));
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -15% 0px", threshold: 0.1 });

  revealTargets.forEach((element) => revealObserver.observe(element));
}
