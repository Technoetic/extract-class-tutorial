export class LearningStore {
  constructor(eventBus) {
    this.eventBus = eventBus;
    this.completedActivities = new Set();
  }

  complete(activity) {
    const sizeBefore = this.completedActivities.size;
    this.completedActivities.add(activity);

    if (this.completedActivities.size !== sizeBefore) {
      this.eventBus.emit("store:updated", this.snapshot());
    }
  }

  has(activity) {
    return this.completedActivities.has(activity);
  }

  get count() {
    return this.completedActivities.size;
  }

  snapshot() {
    return {
      completed: [...this.completedActivities],
      count: this.count,
      total: 4,
    };
  }
}
