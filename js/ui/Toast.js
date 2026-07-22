export class Toast {
  constructor(element) {
    this.element = element;
    this.timer = null;
  }

  show(message, duration = 2200) {
    window.clearTimeout(this.timer);
    this.element.textContent = message;
    this.element.classList.add("is-visible");
    this.timer = window.setTimeout(() => this.element.classList.remove("is-visible"), duration);
  }
}
