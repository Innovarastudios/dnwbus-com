Feature: Registration form

  Scenario: Get to the registration page
    Given I am on the home page
    When I click on the "Register" link
    Then I should see the registration page

  @manual
  Scenario: Registration with valid credentials
    Given I am on the registration page
    When I fill in the registration form with valid credentials
    And I click on the "Register" button
    Then I should see a success message
    And I should receive an email with a link to verify my account

  @manual
  Scenario: Registration with invalid credentials
    Given I am on the registration page
    When I fill in the registration form with invalid credentials
    And I click on the "Register" button
    Then I should see an error message indicating the issues with my submission