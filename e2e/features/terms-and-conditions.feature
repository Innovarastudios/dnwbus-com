Feature: Terms and Conditions Review
  As a parent
  I want to read and acknowledge the terms and conditions
  So that I understand my obligations

  Background:
    Given I am logged in as a parent
    And I am on the registration review step

  @P0
  Scenario: Cannot proceed without checking acknowledgment
    Given the terms and conditions are displayed
    And the acknowledgment checkbox is unchecked
    Then the "Submit Registration" button should be disabled
    When I try to click the "Submit Registration" button
    Then I should see "Please accept the terms and conditions to continue"
    And I should remain on the review step

  @P0
  Scenario: T&C text is fully readable and formatted
    When I view the terms and conditions section
    Then I should see the complete terms and conditions text
    And the text should be properly formatted with sections
    And the text should include "Payment Terms"
    And the text should include "Service Agreement"
    And the text should include "Cancellation Policy"
    And the font size should be at least 14px
    And there should be adequate line spacing for readability