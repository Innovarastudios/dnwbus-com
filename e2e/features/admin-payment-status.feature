Feature: Admin Registration Payment Status
  As an administrator
  I want to mark registrations as paid
  So that I can track payment status

  Background:
    Given I am logged in as an administrator
    And I am on the admin portal registrations page

  @P0
  Scenario: Paid/unpaid status toggle
    Given I view a registration with status "Unpaid"
    When I click the payment status toggle
    Then the status should change to "Paid"
    And the toggle should show as active/checked
    When I click the payment status toggle again
    Then the status should change to "Unpaid"
    And the toggle should show as inactive/unchecked

  @P0
  Scenario: Payment status persists after page reload
    Given I have a registration with ID "REG-12345"
    When I change its status to "Paid"
    And I refresh the page
    Then registration "REG-12345" should still show status "Paid"

  @P0
  Scenario: Bulk payment status update
    Given I have selected 5 unpaid registrations
    When I click "Mark as Paid" from the bulk actions menu
    Then all 5 registrations should show status "Paid"
    And I should see a success message "5 registrations marked as paid"