export class CompareSlider {
  constructor(root) {
    this.root = root;
    this.input = root.querySelector("[data-compare-input]");
    this.input.addEventListener("input", () => this.render());
  }

  render() {
    this.root.style.setProperty("--split", `${this.input.value}%`);
  }
}
