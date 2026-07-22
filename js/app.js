import { EventBus } from "./core/EventBus.js";
import { LearningStore } from "./core/LearningStore.js";
import { FragmentLoader } from "./core/FragmentLoader.js";
import { Toast } from "./ui/Toast.js";
import { ProgressTracker } from "./ui/ProgressTracker.js";
import { HeroOrbit } from "./interactions/HeroOrbit.js";
import { StressSimulator } from "./interactions/StressSimulator.js";
import { ExtractLab } from "./interactions/ExtractLab.js";
import { RelationshipMap } from "./interactions/RelationshipMap.js";
import { CompareSlider } from "./interactions/CompareSlider.js";
import { ScenarioQuiz } from "./interactions/ScenarioQuiz.js";
import { FinishExperience } from "./interactions/FinishExperience.js";

class ExtractClassApp {
  constructor() {
    this.eventBus = new EventBus();
    this.store = new LearningStore(this.eventBus);
    this.fragmentLoader = new FragmentLoader();
  }

  async start() {
    try {
      await this.fragmentLoader.loadAll();
      this.initializeExperiences();
      document.documentElement.classList.add("is-ready");
      this.restoreDeepLink();
    } catch (error) {
      this.renderLoadError(error);
    }
  }

  restoreDeepLink() {
    if (!window.location.hash) return;
    window.requestAnimationFrame(() => {
      document.querySelector(window.location.hash)?.scrollIntoView();
    });
  }

  initializeExperiences() {
    const toast = new Toast(document.querySelector("[data-toast]"));

    new ProgressTracker({ eventBus: this.eventBus, store: this.store });
    new HeroOrbit(document.querySelector("[data-hero-orbit]"));
    new StressSimulator(document.querySelector("[data-stress-board]"), this.eventBus);
    new ExtractLab(document.querySelector("[data-extract-lab]"), this.eventBus);
    new RelationshipMap(document.querySelector("[data-relationship-map]"), this.eventBus);
    new CompareSlider(document.querySelector("[data-compare-slider]"));
    new ScenarioQuiz(document.querySelector("[data-scenario-quiz]"), this.eventBus);
    new FinishExperience({
      root: document.querySelector(".recap-card"),
      store: this.store,
      eventBus: this.eventBus,
      toast,
    });
  }

  renderLoadError(error) {
    const main = document.querySelector("main");
    const isLocalFile = window.location.protocol === "file:";
    main.innerHTML = `
      <section class="section" style="padding-top: 10rem; text-align: center">
        <p class="step-label"><span>!</span> 화면을 열 수 없어요</p>
        <h1 style="font-size: clamp(2.5rem, 7vw, 5rem)">${isLocalFile ? "작은 웹 서버가 필요해요" : "화면 조각을 불러오지 못했어요"}</h1>
        <p style="color: var(--ink-soft)">${isLocalFile ? "이 프로젝트 폴더에서 제공된 시작 명령을 실행해 주세요." : error.message}</p>
      </section>`;
  }
}

new ExtractClassApp().start();
