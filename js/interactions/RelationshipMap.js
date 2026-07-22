export class RelationshipMap {
  constructor(root, eventBus) {
    this.root = root;
    this.eventBus = eventBus;
    this.button = root.querySelector("[data-connection-toggle]");
    this.copy = root.querySelector("[data-connection-copy]");
    this.button.addEventListener("click", () => this.toggle());
  }

  toggle() {
    const isFlowing = !this.root.classList.contains("is-flowing");
    this.root.classList.toggle("is-flowing", isFlowing);
    this.button.setAttribute("aria-pressed", String(isFlowing));
    this.button.lastChild.textContent = isFlowing ? " 관계 흐름 끄기" : " 관계 흐름 켜기";
    this.copy.innerHTML = isFlowing
      ? "<strong>따로 집중하고, 필요할 때 협력해요.</strong> 분리의 목적은 고립이 아니라 선명한 책임입니다."
      : "<strong>각자 쉬는 중.</strong> 관계 흐름을 켜서 협력하는 모습을 다시 확인하세요.";

    if (isFlowing) this.eventBus.emit("activity:complete", { activity: "connect" });
  }
}
