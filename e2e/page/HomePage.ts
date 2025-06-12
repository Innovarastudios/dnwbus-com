import { Page } from '@playwright/test';

export class HomePage {
  constructor(
    private page: Page,
    private baseUrl: string,
  ) {}

  get url() {
    return this.baseUrl;
  }

  async goto() {
    await this.page.goto(this.url);
  }

  async isLoaded(): Promise<boolean> {
    return this.page.getByText('Darchei Noam Ways').isVisible();
  }
}
