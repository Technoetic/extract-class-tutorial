const PULSE_SEQUENCE = ["address", "payment", "notice", "contact", "payment"];

export class StressSimulator {
  constructor(root, eventBus) {
    this.root = root;
    this.eventBus = eventBus;
    this.toggle = root.querySelector("[data-stress-toggle]");
    this.label = root.querySelector("[data-stress-label]");
    this.bar = root.querySelector("[data-load-bar]");
    this.value = root.querySelector("[data-load-value]");
    this.state = root.querySelector("[data-order-state]");
    this.insight = root.querySelector("[data-stress-insight] p");
    this.tasks = [...root.querySelectorAll("[data-task-pulse]")];
    this.interval = null;
    this.index = 0;
    this.toggle.addEventListener("click", () => this.setStressed(!this.isStressed));
  }

  get isStressed() {
    return this.toggle.getAttribute("aria-checked") === "true";
  }

  setStressed(isStressed) {
    this.toggle.setAttribute("aria-checked", String(isStressed));
    this.toggle.querySelector("em").textContent = isStressed ? "평온하게 끄기" : "바쁜 저녁 켜기";
    this.root.classList.toggle("is-stressed", isStressed);
    this.label.textContent = isStressed ? "주문 몰리는 저녁" : "평온한 오후";
    this.bar.style.width = isStressed ? "92%" : "24%";
    this.bar.style.background = isStressed ? "var(--danger)" : "var(--mint-dark)";
    this.value.textContent = isStressed ? "92%" : "24%";
    this.state.textContent = isStressed ? "변경 밀림" : "접수 완료";

    window.clearInterval(this.interval);
    this.tasks.forEach((task) => task.classList.remove("is-pulsing"));

    if (isStressed) {
      this.insight.innerHTML = "<strong>서로 다른 변경이 충돌해요.</strong> 주문, 배달, 결제는 움직이는 이유가 다릅니다. 이제 경계를 나눌 순간이에요.";
      this.pulseNext();
      this.interval = window.setInterval(() => this.pulseNext(), 680);
      this.eventBus.emit("activity:complete", { activity: "discover" });
    } else {
      this.insight.innerHTML = "<strong>다시 평온해졌어요.</strong> 하지만 역할을 나누지 않으면 다음 바쁜 저녁에도 같은 일이 반복됩니다.";
    }
  }

  pulseNext() {
    const name = PULSE_SEQUENCE[this.index % PULSE_SEQUENCE.length];
    this.tasks.forEach((task) => task.classList.toggle("is-pulsing", task.dataset.taskPulse === name));
    this.index += 1;
  }
}
