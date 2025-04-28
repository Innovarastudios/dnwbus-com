export class Singleton<T> {
  private value: T | null;

  constructor() {
    this.value = null;
  }

  get current(): T | null {
    return this.value;
  }

  set current(value: T) {
    this.value = value;
  }

  currentOrInit(init: () => T): T;
  currentOrInit(init: () => Promise<T>): Promise<T>;
  currentOrInit(init: () => T | Promise<T>): T | Promise<T> {
    if (this.current) {
      return this.current;
    }
    const result = init();
    if (result instanceof Promise) {
      result.then((value) => {
        this.current = value;
      });
    } else {
      this.current = result;
    }
    return result;
  }
}
