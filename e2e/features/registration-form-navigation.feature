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
    When I proceed to the "Student Information" step
    And I proceed to the "Review" step
    And I click the "Back" button
    Then I should be on the "Student Information" step

  @P0
  Scenario: Form data persists when navigating back
    Given I am on the "Student Information" step
    When I fill in "Name" with "John Doe"
    And I fill in "Age" with "14"
    And I select "Grade 8" from "Grade"
    And I proceed to the next step
    And I click the "Back" button
    Then the "Name" field should contain "John Doe"
    And the "Age" field should contain "14"
    And the "Grade" field should contain "Grade 8"

  @P0
  Scenario: Changes can be made and saved after navigating back
    Given I am on the "Student Information" step
    And I have filled in "Name" with "John Doe"
    When I proceed to the next step
    And I click the "Back" button
    And I clear the "Name" field
    And I fill in "Name" with "Jane Doe"
    And I proceed to the next step
    And I click the "Back" button
    Then the "Name" field should contain "Jane Doe"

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