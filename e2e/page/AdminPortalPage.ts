import { Page } from '@playwright/test';

export class AdminPortalPage {
  constructor(
    private page: Page,
    private baseUrl: string,
  ) {}

  get url() {
    return `${this.baseUrl}/portal/admin`;
  }

  async goto() {
    await this.page.goto(this.url);
  }

  async gotoRegistrations() {
    await this.page.goto(`${this.url}/registrations`);
  }

  // Registration management
  async getRegistrationStatus(registrationId: string): Promise<string> {
    const row = this.page.locator(`tr:has-text("${registrationId}")`);
    return await row.locator('.payment-status').textContent() || '';
  }

  async togglePaymentStatus(registrationId: string) {
    const row = this.page.locator(`tr:has-text("${registrationId}")`);
    await row.locator('.payment-status-toggle').click();
  }

  async selectRegistration(registrationId: string) {
    const row = this.page.locator(`tr:has-text("${registrationId}")`);
    await row.locator('input[type="checkbox"]').check();
  }

  async selectMultipleRegistrations(registrationIds: string[]) {
    for (const id of registrationIds) {
      await this.selectRegistration(id);
    }
  }

  async clickBulkAction(action: string) {
    await this.page.click('button:has-text("Bulk Actions")');
    await this.page.click(`button:has-text("${action}")`);
  }

  async markSelectedAsPaid() {
    await this.clickBulkAction('Mark as Paid');
  }

  async filterByPaymentStatus(status: 'paid' | 'unpaid') {
    await this.page.selectOption('select[name="paymentStatusFilter"]', status);
  }

  async exportRegistrations() {
    await this.page.click('button:has-text("Export")');
  }

  // Route management
  async gotoRoutes() {
    await this.page.goto(`${this.url}/routes`);
  }

  async editRoute(routeName: string) {
    const row = this.page.locator(`tr:has-text("${routeName}")`);
    await row.locator('button:has-text("Edit")').click();
  }

  async setRoutePrice(price: string) {
    await this.page.fill('input[name="price"]', price);
  }

  async saveRoute() {
    await this.page.click('button:has-text("Save")');
  }

  // Stop management
  async gotoStops() {
    await this.page.goto(`${this.url}/stops`);
  }

  async addNewStop() {
    await this.page.click('button:has-text("Add Stop")');
  }

  async fillStopLatitude(lat: string) {
    await this.page.fill('input[name="latitude"]', lat);
  }

  async fillStopLongitude(lng: string) {
    await this.page.fill('input[name="longitude"]', lng);
  }

  async fillStopAddress(address: string) {
    await this.page.fill('input[name="address"]', address);
  }

  async saveStop() {
    await this.page.click('button:has-text("Save Stop")');
  }

  // Bulk import
  async gotoBulkImport() {
    await this.page.goto(`${this.url}/import`);
  }

  async downloadTemplate() {
    await this.page.click('button:has-text("Download Template")');
  }

  async uploadFile(filePath: string) {
    await this.page.setInputFiles('input[type="file"]', filePath);
  }

  async startImport() {
    await this.page.click('button:has-text("Import")');
  }

  async getImportResult(): Promise<string> {
    return await this.page.locator('.import-result').textContent() || '';
  }

  async getImportErrors(): Promise<string[]> {
    const errors = await this.page.locator('.import-error').allTextContents();
    return errors;
  }

  // Common elements
  async getSuccessMessage(): Promise<string> {
    return await this.page.locator('.success-message').textContent() || '';
  }

  async getErrorMessage(): Promise<string> {
    return await this.page.locator('.error-message').textContent() || '';
  }

  async waitForSuccessMessage(message: string) {
    await this.page.waitForSelector(`.success-message:has-text("${message}")`);
  }

  async isLoggedInAsAdmin(): Promise<boolean> {
    try {
      await this.page.waitForSelector('.admin-header', { timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  // Payment date recording
  async setPaymentDate(registrationId: string, date: string) {
    const row = this.page.locator(`tr:has-text("${registrationId}")`);
    await row.locator('input[name="paymentDate"]').fill(date);
  }

  // Audit trail
  async viewAuditTrail(registrationId: string) {
    const row = this.page.locator(`tr:has-text("${registrationId}")`);
    await row.locator('button:has-text("View History")').click();
  }

  async getAuditEntries(): Promise<string[]> {
    return await this.page.locator('.audit-entry').allTextContents();
  }
}