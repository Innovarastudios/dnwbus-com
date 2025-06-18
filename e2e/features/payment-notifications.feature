Feature: Payment Notifications
  As a parent
  I want to receive confirmation of my registration
  So that I know my children are enrolled

  Background:
    Given I am logged in as a parent
    And I have completed the registration process

  @P0
  Scenario: Email sent upon registration completion
    When I click "Submit Registration" on the final step
    And the registration is processed successfully
    Then an email should be sent to my registered email address within 5 minutes
    And the email subject should be "DNW Bus Registration Confirmation"
    And the email should be from "noreply@dnwbus.com"

  @P0
  Scenario: Email includes registration summary
    Given I have registered 2 children for "BCM North" route
    When I receive the confirmation email
    Then the email should include:
      | Child 1 Name    | John Doe           |
      | Child 1 Route   | BCM North          |
      | Child 1 School  | BCM Elementary     |
      | Child 2 Name    | Jane Doe           |
      | Child 2 Route   | BCM North          |
      | Child 2 School  | BCM Elementary     |
      | Total Cost      | $3,000             |
      | Registration ID | [Registration Number] |