Feature: Signup

  Scenario: Get to the signup page
    Given I am on the home page
    When I click on the "Sign up" link
    Then I should see the signup page

  @manual
  Scenario: Signup with valid credentials
    Given I am on the signup page
    When I fill in the signup form with valid credentials
    And I click on the "Register" button
    Then I should see a success message
    And I should receive an email with a link to verify my account