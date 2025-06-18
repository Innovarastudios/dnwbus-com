Feature: Registration Form Navigation
  As a parent filling out the registration form
  I want to navigate back to previous steps
  So that I can review and modify my entries

  Background:
    Given I am logged in as a parent
    And I am on the registration form

  @P0
  Scenario: Back button functions on all form steps
    Given I am on the "Student Information" step
    When I click the "Back" button
    Then I should be on the "Parent Information" step
    When I proceed to the "Route Selection" step
    And I click the "Back" button
    Then I should be on the "Student Information" step
    When I proceed to the "Schedule" step
    And I click the "Back" button
    Then I should be on the "Route Selection" step
    When I proceed to the "Review" step
    And I click the "Back" button
    Then I should be on the "Schedule" step

  @P0
  Scenario: Form data persists when navigating back
    Given I am on the "Student Information" step
    When I fill in "First Name" with "John"
    And I fill in "Last Name" with "Doe"
    And I fill in "Date of Birth" with "01/01/2010"
    And I proceed to the "Route Selection" step
    And I click the "Back" button
    Then the "First Name" field should contain "John"
    And the "Last Name" field should contain "Doe"
    And the "Date of Birth" field should contain "01/01/2010"

  @P0
  Scenario: Changes can be made and saved after navigating back
    Given I am on the "Student Information" step
    And I have filled in "First Name" with "John"
    When I proceed to the "Route Selection" step
    And I click the "Back" button
    And I clear the "First Name" field
    And I fill in "First Name" with "Jane"
    And I proceed to the "Route Selection" step
    And I click the "Back" button
    Then the "First Name" field should contain "Jane"

  @P0
  Scenario: Progress indicator shows current step
    Given I am on the "Parent Information" step
    Then the progress indicator should show step "1" as active
    And the progress indicator should show "Parent Information" as the current step
    When I proceed to the "Student Information" step
    Then the progress indicator should show step "2" as active
    And the progress indicator should show "Student Information" as the current step
    When I proceed to the "Route Selection" step
    Then the progress indicator should show step "3" as active
    And the progress indicator should show "Route Selection" as the current step