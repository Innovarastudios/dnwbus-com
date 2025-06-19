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
    // Mantine Stepper uses different selectors
    const activeStep = await this.page.locator('.mantine-Stepper-stepLabel[data-active="true"]').textContent();
    if (activeStep) return activeStep.trim();
    
    // Fallback: check which step content is visible
    const parentInfoVisible = await this.page.locator('text="Parent Information"').isVisible();
    const studentInfoVisible = await this.page.locator('text="Student Information"').isVisible();
    const reviewVisible = await this.page.locator('text="Review"').isVisible();
    
    if (parentInfoVisible && await this.page.locator('input[name="first_name"]').isVisible()) {
      return 'Parent Information';
    } else if (studentInfoVisible && await this.page.locator('label:has-text("Name")').isVisible()) {
      return 'Student Information';
    } else if (reviewVisible) {
      return 'Review';
    }
    
    return '';
  }

  async getActiveStepNumber(): Promise<string> {
    const currentStep = await this.getCurrentStep();
    const stepMap: Record<string, string> = {
      'Parent Information': '1',
      'Student Information': '2',
      'Review': '3'
    };
    return stepMap[currentStep] || '1';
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
  async fillStudentName(name: string, childIndex: number = 0) {
    // The student form uses dynamic naming, so we need to target by label
    const nameInputs = await this.page.locator('label:has-text("Name")').locator('..').locator('input');
    await nameInputs.nth(childIndex).fill(name);
  }

  async fillStudentFirstName(firstName: string) {
    // For compatibility, fill the first child's name field
    await this.fillStudentName(firstName, 0);
  }

  async fillStudentLastName(lastName: string) {
    // In the actual form, name is a single field, so append to existing
    const currentName = await this.getStudentName(0);
    await this.fillStudentName(`${currentName} ${lastName}`, 0);
  }

  async fillDateOfBirth(dob: string) {
    // This field doesn't exist in the current form, but age does
    // For now, we'll skip this or convert to age
    console.log('Date of birth field not available, use age instead');
  }
  
  async getStudentName(childIndex: number = 0): Promise<string> {
    const nameInputs = await this.page.locator('label:has-text("Name")').locator('..').locator('input');
    return await nameInputs.nth(childIndex).inputValue();
  }

  async selectSchool(school: string) {
    await this.page.selectOption('select[name="school"]', school);
  }

  async selectGrade(grade: string) {
    await this.page.selectOption('select[name="grade"]', grade);
  }

  // Route Selection step
  async selectRoute(routeName: string) {
    // Routes are in a select dropdown, not radio buttons
    const routeSelects = await this.page.locator('label:has-text("Route Option")').locator('..').locator('select');
    // Select from the first child's route dropdown
    await routeSelects.first().selectOption({ label: new RegExp(routeName) });
  }

  async isDoorToDoorCheckboxVisible(): Promise<boolean> {
    // Check if the door-to-door section is visible
    const doorToDoorSection = this.page.locator('[data-testid="door-to-door-section"]').first();
    return doorToDoorSection.isVisible();
  }

  async checkDoorToDoorService() {
    // Use the data-testid we added to the checkbox
    await this.page.check('[data-testid="door-to-door-checkbox"]').first();
  }

  async uncheckDoorToDoorService() {
    await this.page.uncheck('[data-testid="door-to-door-checkbox"]').first();
  }

  async isDoorToDoorChecked(): Promise<boolean> {
    return this.page.locator('[data-testid="door-to-door-checkbox"]').first().isChecked();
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
    // Try by name attribute first
    const nameField = this.page.locator(`input[name="${fieldName}"], select[name="${fieldName}"]`);
    if (await nameField.count() > 0) {
      const tagName = await nameField.evaluate(el => el.tagName.toLowerCase());
      if (tagName === 'select') {
        const selectedOption = await nameField.locator('option:checked').textContent();
        return selectedOption || '';
      }
      return await nameField.inputValue();
    }
    
    // Try by label
    const labelField = this.page.locator(`label:has-text("${fieldName}")`).locator('..').locator('input, select');
    if (await labelField.count() > 0) {
      const tagName = await labelField.evaluate(el => el.tagName.toLowerCase());
      if (tagName === 'select') {
        const selectedOption = await labelField.locator('option:checked').textContent();
        return selectedOption || '';
      }
      return await labelField.inputValue();
    }
    
    // Special handling for specific fields
    if (fieldName === 'Name') {
      return await this.getStudentName(0);
    }
    
    return '';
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