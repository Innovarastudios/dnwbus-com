export class Singleton<T, K extends string = string> {
  private value: T | null;

  constructor(private globalKey: K) {
    this.value = this.global[this.globalKey] || null;
  }

  get global() {
    return global as unknown as {
      [key in K]: T;
    };
  }

  get current(): T | null {
    return this.value;
  }

  set current(value: T) {
    this.value = value;
    if (process.env.NODE_ENV !== 'production') {
      // avoid multiple instances in nextjs dev mode with hot reloading
      this.global[this.globalKey] = value;
    }
  }

  async currentOrInit(init: () => Promise<T>): Promise<T> {
    if (this.current) {
      return this.current;
    }
    this.current = await init();
    return this.current;
  }
}
