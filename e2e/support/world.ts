import {
  World as CucumberWorld,
  setWorldConstructor,
} from '@cucumber/cucumber';
import { Browser, chromium, Page } from '@playwright/test';
import config from './config';

export class MyWorld<
  TData extends Record<string, unknown> = Record<string, unknown>,
> extends CucumberWorld {
  browser!: Browser;
  page!: Page;
  data: TData = {} as TData;

  async launchBrowser() {
    this.browser = await chromium.launch({ headless: config.headless });
    this.page = await this.browser.newPage({ ignoreHTTPSErrors: true });
  }

  async closeBrowser() {
    if (this.browser) {
      await this.browser.close();
    }
  }
}

setWorldConstructor(MyWorld);
