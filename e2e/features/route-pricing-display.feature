Feature: Route Pricing Display
  As an administrator
  I want route prices to display correctly in registration
  So that parents are charged correctly

  Background:
    Given I am on the route selection step of registration

  @P0
  Scenario: Prices display correctly in registration form
    When I view the available routes
    Then I should see "BCM North" with price "$1,500"
    And I should see "BCM South" with price "$1,500"
    And I should see "BYES + Yesodei" with price "$1,650"
    And I should see "High Schools (TBY/BCH/BYHS/Bnos)" with price "$1,650"
    And I should see "One-way AM" with price "$1,195"
    And I should see "One-way PM" with price "$1,195"

  @P0
  Scenario: Price updates when route is selected
    When I select "BCM North" route
    Then the registration summary should show "$1,500" as the base price
    When I change selection to "BYES + Yesodei" route
    Then the registration summary should update to show "$1,650" as the base price

  @P0
  Scenario: Multiple children pricing displays correctly
    Given I am registering 2 children
    When I select "BCM North" route for both children
    Then the total price should display as "$3,000"
    And the breakdown should show:
      | Child 1 - BCM North | $1,500 |
      | Child 2 - BCM North | $1,500 |
      | Total               | $3,000 |