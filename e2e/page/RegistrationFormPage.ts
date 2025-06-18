import { Page } from '@playwright/test';

export class RegistrationFormPage {
  constructor(
    private page: Page,
    private baseUrl: string,
  ) {}

  get url() {
    return `${this.baseUrl}/portal/registration`;
  }

  async goto() {
    await this.page.goto(this.url);
  }

  // Navigation methods
  async clickBackButton() {
    await this.page.click('button:has-text("Back")');
  }

  async clickNextButton() {
    await this.page.click('button:has-text("Next")');
  }

  async clickSubmitButton() {
    await this.page.click('button:has-text("Submit Registration")');
  }

  async getCurrentStep(): Promise<string> {
    const activeStep = await this.page.locator('.step-indicator.active').textContent();
    return activeStep || '';
  }

  async getActiveStepNumber(): Promise<string> {
    const stepNumber = await this.page.locator('.step-indicator.active').getAttribute('data-step');
    return stepNumber || '';
  }

  // Parent Information step
  async fillParentFirstName(firstName: string) {
    await this.page.fill('input[name="parentFirstName"]', firstName);
  }

  async fillParentLastName(lastName: string) {
    await this.page.fill('input[name="parentLastName"]', lastName);
  }

  async fillParentEmail(email: string) {
    await this.page.fill('input[name="parentEmail"]', email);
  }

  async fillParentPhone(phone: string) {
    await this.page.fill('input[name="parentPhone"]', phone);
  }

  // Student Information step
  async fillStudentFirstName(firstName: string) {
    await this.page.fill('input[name="firstName"]', firstName);
  }

  async fillStudentLastName(lastName: string) {
    await this.page.fill('input[name="lastName"]', lastName);
  }

  async fillDateOfBirth(dob: string) {
    await this.page.fill('input[name="dateOfBirth"]', dob);
  }

  async selectSchool(school: string) {
    await this.page.selectOption('select[name="school"]', school);
  }

  async selectGrade(grade: string) {
    await this.page.selectOption('select[name="grade"]', grade);
  }

  // Route Selection step
  async selectRoute(routeName: string) {
    await this.page.click(`label:has-text("${routeName}")`);
  }

  async isDoorToDoorCheckboxVisible(): Promise<boolean> {
    return this.page.locator('input[type="checkbox"][name="doorToDoor"]').isVisible();
  }

  async checkDoorToDoorService() {
    await this.page.check('input[type="checkbox"][name="doorToDoor"]');
  }

  async uncheckDoorToDoorService() {
    await this.page.uncheck('input[type="checkbox"][name="doorToDoor"]');
  }

  async isDoorToDoorChecked(): Promise<boolean> {
    return this.page.locator('input[type="checkbox"][name="doorToDoor"]').isChecked();
  }

  async fillHomeAddress(address: string) {
    await this.page.fill('input[name="homeAddress"]', address);
  }

  async fillSpecialInstructions(instructions: string) {
    await this.page.fill('textarea[name="specialInstructions"]', instructions);
  }

  async isHomeAddressFieldVisible(): Promise<boolean> {
    return this.page.locator('input[name="homeAddress"]').isVisible();
  }

  async isSpecialInstructionsFieldVisible(): Promise<boolean> {
    return this.page.locator('textarea[name="specialInstructions"]').isVisible();
  }

  // Schedule step
  async selectDismissalTime(time: string) {
    await this.page.selectOption('select[name="dismissalTime"]', time);
  }

  async selectBusStop(stop: string) {
    await this.page.selectOption('select[name="busStop"]', stop);
  }

  // Review step
  async getTermsAndConditionsText(): Promise<string> {
    return await this.page.locator('.terms-conditions-content').textContent() || '';
  }

  async isTermsCheckboxEnabled(): Promise<boolean> {
    return this.page.locator('input[type="checkbox"][name="acceptTerms"]').isEnabled();
  }

  async checkTermsAndConditions() {
    await this.page.check('input[type="checkbox"][name="acceptTerms"]');
  }

  async scrollTermsToBottom() {
    const termsContainer = this.page.locator('.terms-conditions-scroll-container');
    await termsContainer.evaluate(el => {
      el.scrollTop = el.scrollHeight;
    });
  }

  async getTotalPrice(): Promise<string> {
    return await this.page.locator('.total-price').textContent() || '';
  }

  async getRoutePrice(childName: string): Promise<string> {
    return await this.page.locator(`.price-row:has-text("${childName}")`).locator('.price').textContent() || '';
  }

  async getDoorToDoorFee(): Promise<string> {
    return await this.page.locator('.door-to-door-fee').textContent() || '';
  }

  // Field value getters
  async getFieldValue(fieldName: string): Promise<string> {
    return await this.page.inputValue(`input[name="${fieldName}"]`);
  }

  async getTextareaValue(fieldName: string): Promise<string> {
    return await this.page.inputValue(`textarea[name="${fieldName}"]`);
  }

  // Progress indicator
  async isProgressIndicatorVisible(): Promise<boolean> {
    return this.page.locator('.progress-indicator').isVisible();
  }

  // Error messages
  async getErrorMessage(): Promise<string> {
    return await this.page.locator('.error-message').first().textContent() || '';
  }

  async hasErrorMessage(message: string): Promise<boolean> {
    return this.page.locator(`.error-message:has-text("${message}")`).isVisible();
  }

  // Form validation
  async isSubmitButtonEnabled(): Promise<boolean> {
    return this.page.locator('button:has-text("Submit Registration")').isEnabled();
  }

  async isNextButtonEnabled(): Promise<boolean> {
    return this.page.locator('button:has-text("Next")').isEnabled();
  }
}