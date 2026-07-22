const SUCCESS_MESSAGES = {
  recipient: "좋아요. 연락처는 주문보다 배달받는 사람과 함께 움직여요.",
  address: "정확해요. 주소와 요청사항은 배달 정보의 한 식구예요.",
  method: "맞아요. 결제 수단은 결제 정책이 바뀔 때 함께 움직여요.",
  refund: "좋아요. 환불과 영수증은 돈의 흐름을 아는 클래스가 맡으면 선명해져요.",
};

const ZONE_NAMES = {
  delivery: "배달 정보",
  payment: "결제 정보",
};

export class ExtractLab {
  constructor(root, eventBus) {
    this.root = root;
    this.eventBus = eventBus;
    this.items = [...root.querySelectorAll(".responsibility:not(.is-fixed)")];
    this.zones = [...root.querySelectorAll("[data-drop-zone]")];
    this.feedback = root.querySelector("[data-lab-feedback]");
    this.count = root.querySelector("[data-lab-count]");
    this.sourceLoad = root.querySelector("[data-source-load]");
    this.progressDots = [...root.querySelectorAll(".lab-progress__dots i")];
    this.hintButton = root.querySelector("[data-hint-button]");
    this.selectedItem = null;
    this.completed = new Set();
    this.bindItems();
    this.bindZones();
    this.hintButton.addEventListener("click", () => this.showHint());
  }

  bindItems() {
    this.items.forEach((item) => {
      item.addEventListener("dragstart", (event) => this.onDragStart(event, item));
      item.addEventListener("dragend", () => this.onDragEnd(item));
      item.addEventListener("click", () => this.selectItem(item));
    });
  }

  bindZones() {
    this.zones.forEach((zone) => {
      zone.addEventListener("dragover", (event) => {
        if (!this.selectedItem) return;
        event.preventDefault();
        zone.classList.add("is-drop-active");
      });
      zone.addEventListener("dragleave", (event) => {
        if (!zone.contains(event.relatedTarget)) zone.classList.remove("is-drop-active");
      });
      zone.addEventListener("drop", (event) => {
        event.preventDefault();
        zone.classList.remove("is-drop-active");
        this.placeSelectedIn(zone);
      });
      zone.addEventListener("click", (event) => {
        if (event.target.closest(".responsibility")) return;
        this.placeSelectedIn(zone);
      });
      zone.addEventListener("keydown", (event) => {
        if ((event.key === "Enter" || event.key === " ") && this.selectedItem) {
          event.preventDefault();
          this.placeSelectedIn(zone);
        }
      });
    });
  }

  onDragStart(event, item) {
    if (item.dataset.placed === "true") {
      event.preventDefault();
      return;
    }
    this.selectItem(item);
    item.classList.add("is-dragging");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", item.dataset.responsibility);
  }

  onDragEnd(item) {
    item.classList.remove("is-dragging");
    this.zones.forEach((zone) => zone.classList.remove("is-drop-active"));
  }

  selectItem(item) {
    if (item.dataset.placed === "true") return;
    const isSameItem = this.selectedItem === item;
    this.items.forEach((candidate) => candidate.classList.remove("is-selected", "is-hinted"));
    this.zones.forEach((zone) => zone.classList.remove("is-drop-active"));
    this.selectedItem = isSameItem ? null : item;

    if (this.selectedItem) {
      item.classList.add("is-selected");
      const target = this.root.querySelector(`[data-drop-zone="${item.dataset.target}"]`);
      this.setFeedback("선택했어요.", `이 역할이 바뀌는 이유와 어울리는 새 자리를 골라주세요.`);
      target?.setAttribute("aria-describedby", "lab-selection-hint");
    }
  }

  placeSelectedIn(zone) {
    if (!this.selectedItem || zone.dataset.dropZone === "order") return;
    const item = this.selectedItem;
    const targetName = item.dataset.target;

    if (zone.dataset.dropZone !== targetName) {
      zone.classList.remove("is-drop-active");
      zone.classList.add("is-drop-wrong");
      window.setTimeout(() => zone.classList.remove("is-drop-wrong"), 500);
      this.setFeedback("조금 어색한 조합이에요.", `${item.querySelector("strong").textContent}은(는) ${ZONE_NAMES[targetName]}가 바뀔 때 함께 움직여요.`);
      return;
    }

    const taskContainer = zone.querySelector(`[data-target-tasks="${targetName}"]`);
    taskContainer.querySelector(".drop-placeholder")?.remove();
    item.classList.remove("is-selected", "is-dragging", "is-hinted");
    item.classList.add("is-placed");
    item.dataset.placed = "true";
    item.draggable = false;
    item.querySelector(".responsibility__grip")?.remove();
    taskContainer.append(item);

    this.completed.add(item.dataset.responsibility);
    this.selectedItem = null;
    this.updateProgress();
    this.updateZone(zone);
    this.setFeedback("제자리를 찾았어요.", SUCCESS_MESSAGES[item.dataset.responsibility]);
  }

  updateZone(zone) {
    const itemCount = zone.querySelectorAll(".responsibility").length;
    zone.querySelector(".empty-badge").textContent = `역할 ${itemCount}개`;
    zone.classList.toggle("is-complete", itemCount === 2);
  }

  updateProgress() {
    const completedCount = this.completed.size;
    this.count.textContent = completedCount;
    this.sourceLoad.textContent = `역할 ${6 - completedCount}개`;
    this.progressDots.forEach((dot, index) => dot.classList.toggle("is-filled", index < completedCount));

    if (completedCount === this.items.length) {
      this.root.classList.add("is-complete");
      this.feedback.querySelector("span").innerHTML = '<svg aria-hidden="true"><use href="./assets/icons.svg#spark"></use></svg>';
      this.setFeedback("분리가 완성됐어요!", "주문은 가벼워졌고, 새 클래스들은 각자의 변경 이유를 갖게 됐습니다.");
      this.eventBus.emit("activity:complete", { activity: "separate" });
    }
  }

  showHint() {
    const nextItem = this.items.find((item) => item.dataset.placed !== "true");
    if (!nextItem) {
      this.setFeedback("이미 모두 찾았어요.", "세 클래스가 각자 한 가지 이유로만 바뀌는지 바라보세요.");
      return;
    }

    this.items.forEach((item) => item.classList.remove("is-hinted"));
    this.zones.forEach((zone) => zone.classList.remove("is-drop-active"));
    const targetZone = this.root.querySelector(`[data-drop-zone="${nextItem.dataset.target}"]`);
    nextItem.classList.add("is-hinted");
    targetZone.classList.add("is-drop-active");
    this.setFeedback("두 곳을 반짝이게 했어요.", `${nextItem.querySelector("strong").textContent} → ${ZONE_NAMES[nextItem.dataset.target]}`);
    window.setTimeout(() => {
      nextItem.classList.remove("is-hinted");
      targetZone.classList.remove("is-drop-active");
    }, 1800);
  }

  setFeedback(title, message) {
    this.feedback.querySelector("p").innerHTML = `<strong>${title}</strong> ${message}`;
  }
}
