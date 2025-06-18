Feature: Parent Account Creation
  As a parent
  I want to create an account for bus registration
  So that I can register my children for the school bus service

  Background:
    Given I am on the signup page

  @P0
  Scenario: Registration button is functional on signup form
    When I fill in "First Name" with "John"
    And I fill in "Last Name" with "Doe"
    And I fill in "Phone Number" with "555-123-4567"
    And I fill in "Email" with "parent@example.com"
    And I fill in "Password" with "SecurePass123!"
    And I fill in "Confirm Password" with "SecurePass123!"
    Then the "Register" button should be enabled
    When I click on the "Register" button
    Then I should see "A confirmation link has been sent to your email."

  @P0
  Scenario: Form validates email format
    When I fill in "First Name" with "John"
    And I fill in "Last Name" with "Doe"
    And I fill in "Phone Number" with "555-123-4567"
    And I fill in "Email" with "invalid-email"
    And I fill in "Password" with "SecurePass123!"
    And I fill in "Confirm Password" with "SecurePass123!"
    Then I should see "Invalid email"

  @P0
  Scenario: Form validates password requirements
    When I fill in "First Name" with "John"
    And I fill in "Last Name" with "Doe"
    And I fill in "Phone Number" with "555-123-4567"
    And I fill in "Email" with "parent@example.com"
    And I fill in "Password" with "weak"
    And I fill in "Confirm Password" with "weak"
    Then I should see "Password must be 8-32 characters long"

  @P0
  Scenario: User can log in after registration
    Given I have successfully registered with email "parent@example.com" and password "SecurePass123!"
    When I am on the login page
    And I fill in "Email" with "parent@example.com"
    And I fill in "Password" with "SecurePass123!"
    And I click on the "Login" button
    Then I should be logged in
    And I should see the parent portal dashboard

  @P0
  Scenario: Duplicate email addresses are prevented
    Given a user exists with email "existing@example.com"
    When I fill in "First Name" with "John"
    And I fill in "Last Name" with "Doe"
    And I fill in "Phone Number" with "555-123-4567"
    And I fill in "Email" with "existing@example.com"
    And I fill in "Password" with "SecurePass123!"
    And I fill in "Confirm Password" with "SecurePass123!"
    And I click on the "Register" button
    Then I should see "An error occurred during signup"
    And I should remain on the signup page