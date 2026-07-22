const ACTIVITY_SECTIONS = {
  discover: "#discover",
  separate: "#separate",
  connect: "#connect",
  practice: "#practice",
};

export class FinishExperience {
  constructor({ root, store, eventBus, toast }) {
    this.root = root;
    this.store = store;
    this.eventBus = eventBus;
    this.toast = toast;
    this.button = root.querySelector("[data-finish-button]");
    this.label = root.querySelector("[data-finish-label]");
    this.eventBus.on("store:updated", ({ count }) => this.render(count));
    this.button.addEventListener("click", () => this.finish());
  }

  render(count) {
    this.label.textContent = count === 4 ? "학습 감각 확인하기" : `활동 ${count} / 4 완료`;
  }

  finish() {
    if (this.store.count < 4) {
      const nextActivity = Object.keys(ACTIVITY_SECTIONS).find((activity) => !this.store.has(activity));
      document.querySelector(ACTIVITY_SECTIONS[nextActivity])?.scrollIntoView({ behavior: "smooth" });
      this.toast.show("아직 만나지 않은 활동으로 안내할게요.");
      return;
    }

    this.root.classList.add("is-finished");
    this.label.textContent = "Extract Class 감각 획득!";
    this.button.disabled = true;
    this.toast.show("역할의 경계를 보는 감각이 생겼어요 ✦", 3200);
  }
}
