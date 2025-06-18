Feature: Door-to-Door Pricing Display
  As a parent
  I want to see the door-to-door service pricing
  So that I understand the additional costs

  Background:
    Given I am logged in as a parent
    And I have selected a route with door-to-door availability

  @P0
  Scenario: Total calculation includes all fees
    Given I have selected "BCM North" route with base price $1,500
    And I have 2 children registered
    When I select door-to-door service for both children
    Then the total should be $2,275
    # Calculation: $1,500 (base) + $700 (first child D2D) + $75 (additional child D2D)

  @P0
  Scenario: Per-family fee charged only once
    Given I have selected "BCM North" route
    And I have 3 children registered
    When I select door-to-door service for all children
    Then I should see the family fee of $700 charged once
    And I should see additional child fees of $75 for 2 children
    And the door-to-door total should be $850

  @P0
  Scenario: Round trip door-to-door pricing rules
    Given I have selected a round-trip route
    When I select door-to-door service for 1 child
    Then the door-to-door fee should be $700
    When I select door-to-door service for 2 children
    Then the door-to-door fee should be $775
    When I select door-to-door service for 3 children
    Then the door-to-door fee should be $850

  @P0
  Scenario: One-way door-to-door pricing rules
    Given I have selected a one-way route
    When I select door-to-door service for 1 child
    Then the door-to-door fee should be $420
    When I select door-to-door service for 2 children
    Then the door-to-door fee should be $460
    When I select door-to-door service for 3 children
    Then the door-to-door fee should be $500