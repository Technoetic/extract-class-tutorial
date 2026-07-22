export class FragmentLoader {
  constructor(root = document) {
    this.root = root;
  }

  async loadAll() {
    const outlets = [...this.root.querySelectorAll("[data-fragment]")];

    await Promise.all(
      outlets.map(async (outlet) => {
        const name = outlet.dataset.fragment;
        const response = await fetch(`./fragments/${name}.html`);

        if (!response.ok) {
          throw new Error(`${name} 화면 조각을 불러오지 못했습니다.`);
        }

        outlet.replaceWith(this.toFragment(await response.text()));
      }),
    );
  }

  toFragment(markup) {
    const template = document.createElement("template");
    template.innerHTML = markup.trim();
    return template.content;
  }
}
