export class HeroOrbit {
  constructor(root) {
    this.root = root;
    this.core = root.querySelector(".hero-orbit__core");
    this.message = root.querySelector("[data-orbit-message]");
    this.buttons = [...root.querySelectorAll("[data-orbit-task]")];
    this.defaultMessage = "역할 5개를<br />혼자 처리 중";
    this.bindEvents();
  }

  bindEvents() {
    this.buttons.forEach((button) => {
      button.addEventListener("click", () => this.activate(button));
    });
  }

  activate(button) {
    const alreadyActive = button.classList.contains("is-active");
    this.buttons.forEach((item) => item.classList.remove("is-active"));
    button.classList.toggle("is-active", !alreadyActive);
    this.core.classList.remove("is-poked");
    void this.core.offsetWidth;

    if (alreadyActive) {
      this.message.innerHTML = this.defaultMessage;
      return;
    }

    this.core.classList.add("is-poked");
    this.message.innerHTML = `${button.dataset.orbitTask}까지<br />한곳이 기억해요`;
  }
}
