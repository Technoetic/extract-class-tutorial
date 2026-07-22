const FEEDBACK = {
  music: {
    correct: "결제 날짜와 카드는 음악 목록과 다른 이유로 바뀌어요. ‘결제 정보’라는 새 경계가 자연스럽습니다.",
    wrong: "플레이리스트 자체가 바뀌는 정보인지, 결제처럼 전혀 다른 순간에 바뀌는 정보인지 다시 비교해보세요.",
  },
  map: {
    correct: "장소는 그대로여도 출발 시각과 알림 방식은 자주 달라져요. ‘이동 알림 설정’이 독립할 이유가 충분합니다.",
    wrong: "장소의 특징과 붙어 있는 정보보다, 시간과 생활 패턴 때문에 따로 움직이는 묶음을 찾아보세요.",
  },
  market: {
    correct: "판매자 신뢰와 거래 이력은 어떤 판매 글에서도 다시 쓰여요. ‘판매자 프로필’이 자기 자리를 얻었습니다.",
    wrong: "이 판매 글에만 속하는지, 여러 판매 글에서 같은 모습으로 다시 등장하는지 살펴보세요.",
  },
};

const SCENARIOS = ["music", "map", "market"];

export class ScenarioQuiz {
  constructor(root, eventBus) {
    this.root = root;
    this.eventBus = eventBus;
    this.tabs = [...root.querySelectorAll("[data-scenario-tab]")];
    this.panels = [...root.querySelectorAll("[data-scenario-panel]")];
    this.completed = new Set();
    this.bindTabs();
    this.bindAnswers();
  }

  bindTabs() {
    this.tabs.forEach((tab) => {
      tab.addEventListener("click", () => this.openScenario(tab.dataset.scenarioTab));
      tab.addEventListener("keydown", (event) => this.navigateTabs(event, tab));
    });
  }

  bindAnswers() {
    this.panels.forEach((panel) => {
      panel.querySelectorAll("[data-answer]").forEach((button) => {
        button.addEventListener("click", () => this.checkAnswer(panel, button));
      });
    });
  }

  openScenario(name) {
    this.tabs.forEach((tab) => {
      const selected = tab.dataset.scenarioTab === name;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    this.panels.forEach((panel) => {
      panel.hidden = panel.dataset.scenarioPanel !== name;
    });
  }

  navigateTabs(event, tab) {
    if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const currentIndex = SCENARIOS.indexOf(tab.dataset.scenarioTab);
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const nextName = SCENARIOS[(currentIndex + direction + SCENARIOS.length) % SCENARIOS.length];
    this.openScenario(nextName);
    this.tabs.find((candidate) => candidate.dataset.scenarioTab === nextName)?.focus();
  }

  checkAnswer(panel, button) {
    const name = panel.dataset.scenarioPanel;
    const feedback = panel.querySelector("[data-answer-feedback]");
    panel.querySelectorAll("[data-answer]").forEach((candidate) => candidate.classList.remove("is-wrong"));

    if (button.dataset.answer === "wrong") {
      button.classList.add("is-wrong");
      feedback.innerHTML = `<strong>한 번 더 살펴볼까요?</strong> ${FEEDBACK[name].wrong}`;
      return;
    }

    button.classList.add("is-correct");
    panel.querySelectorAll("[data-answer]").forEach((candidate) => {
      candidate.disabled = true;
    });
    feedback.innerHTML = `<strong>경계를 찾았어요!</strong> ${FEEDBACK[name].correct}`;
    this.completed.add(name);
    this.renderProgress(name);

    if (this.completed.size === SCENARIOS.length) {
      this.eventBus.emit("activity:complete", { activity: "practice" });
      return;
    }

    const nextName = SCENARIOS.find((scenario) => !this.completed.has(scenario));
    window.setTimeout(() => this.openScenario(nextName), 1100);
  }

  renderProgress(name) {
    this.root.querySelector(`[data-quiz-progress="${name}"]`)?.classList.add("is-complete");
    this.root.querySelector(`[data-scenario-tab="${name}"]`)?.classList.add("is-complete");
  }
}
