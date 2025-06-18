Feature: Door-to-Door Service
  As a parent
  I want to select and configure door-to-door service
  So that my children can be picked up and dropped off at home

  Background:
    Given I am logged in as a parent
    And I am on the route selection step

  @P0
  Scenario: Checkbox visible for routes with door-to-door availability
    When I select "BCM North" route
    Then I should see a "Door-to-Door Service" checkbox
    When I select "BCM South" route
    Then I should see a "Door-to-Door Service" checkbox
    When I select "BYES" route
    Then I should see a "Door-to-Door Service" checkbox

  @P0
  Scenario: Selection enables additional form fields
    Given I have selected "BCM North" route
    When I check the "Door-to-Door Service" checkbox
    Then I should see the "Home Address" field
    And I should see the "Special Instructions" field
    When I uncheck the "Door-to-Door Service" checkbox
    Then I should not see the "Home Address" field
    And I should not see the "Special Instructions" field

  @P0
  Scenario: Saves selection to database
    Given I have selected "BCM North" route
    When I check the "Door-to-Door Service" checkbox
    And I fill in "Home Address" with "123 Main Street, Monsey, NY 10952"
    And I proceed to the next step
    And I complete the registration
    Then the door-to-door service selection should be saved in the database
    And the home address should be saved as "123 Main Street, Monsey, NY 10952"

  @P0
  Scenario: Not available for Minyan routes
    When I select "Minyan - Darchei/Ohr Chaim" route
    Then I should not see a "Door-to-Door Service" checkbox
    When I select "Minyan - South Yeshivas" route
    Then I should not see a "Door-to-Door Service" checkbox

  @P0
  Scenario: Address field appears when service selected
    Given I have selected "BCM North" route
    When I check the "Door-to-Door Service" checkbox
    Then the "Home Address" field should be visible immediately
    And the "Home Address" field should be marked as required

  @P0
  Scenario: Fields are required when service is selected
    Given I have selected "BCM North" route
    And I have checked the "Door-to-Door Service" checkbox
    When I try to proceed without filling in "Home Address"
    Then I should see "Home Address is required for door-to-door service"
    And I should remain on the current step

  @P0
  Scenario: Data persists through form navigation
    Given I have selected "BCM North" route
    And I have checked the "Door-to-Door Service" checkbox
    When I fill in "Home Address" with "123 Main Street, Monsey, NY 10952"
    And I fill in "Special Instructions" with "Blue house with white fence"
    And I proceed to the next step
    And I navigate back to the route selection step
    Then the "Door-to-Door Service" checkbox should be checked
    And the "Home Address" field should contain "123 Main Street, Monsey, NY 10952"
    And the "Special Instructions" field should contain "Blue house with white fence"