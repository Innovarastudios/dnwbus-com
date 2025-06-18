Feature: Homepage Call-to-Actions
  As a website visitor
  I want clear action buttons
  So that I know what to do next

  Background:
    Given I am on the homepage

  @P0
  Scenario: Register/Login prominently displayed
    When I view the homepage header
    Then I should see a "Register/Login" button
    And the button should be in the top navigation area
    And the button should have high contrast colors
    And the button text should be at least 16px
    When I scroll down the page
    Then the "Register/Login" button should remain visible in the header