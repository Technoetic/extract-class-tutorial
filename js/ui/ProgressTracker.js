const STEP_ORDER = ["discover", "separate", "connect", "practice"];

export class ProgressTracker {
  constructor({ eventBus, store }) {
    this.eventBus = eventBus;
    this.store = store;
    this.links = [...document.querySelectorAll("[data-progress-link]")];
    this.counter = document.querySelector("[data-completion-count]");
    this.visibleSections = new Map();
    this.observeSections();
    this.bindEvents();
  }

  bindEvents() {
    this.eventBus.on("activity:complete", ({ activity }) => this.store.complete(activity));
    this.eventBus.on("store:updated", (state) => this.renderCompletion(state));
  }

  observeSections() {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const name = entry.target.dataset.section;
          if (STEP_ORDER.includes(name)) {
            this.visibleSections.set(entry.target, entry.isIntersecting ? entry.intersectionRatio : 0);
          }
        });
        this.renderActiveSection();
      },
      { rootMargin: "-25% 0px -50%", threshold: [0, 0.2, 0.5, 0.8] },
    );

    document.querySelectorAll("[data-section]").forEach((section) => observer.observe(section));
  }

  renderActiveSection() {
    const visible = [...this.visibleSections.entries()]
      .filter(([, ratio]) => ratio > 0)
      .sort((a, b) => b[1] - a[1])[0];

    if (!visible) return;
    const activeName = visible[0].dataset.section;
    this.links.forEach((link) => link.classList.toggle("is-active", link.dataset.progressLink === activeName));
  }

  renderCompletion({ completed, count }) {
    this.counter.textContent = count;
    this.links.forEach((link) => {
      const isComplete = completed.includes(link.dataset.progressLink);
      link.classList.toggle("is-complete", isComplete);
      link.querySelector("span").textContent = isComplete ? "✓" : `0${STEP_ORDER.indexOf(link.dataset.progressLink) + 1}`;
    });
  }
}
