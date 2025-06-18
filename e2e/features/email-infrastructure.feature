Feature: Email Infrastructure
  As a system administrator
  I want email properly configured
  So that transactional emails deliver successfully

  Background:
    Given the email system is configured

  @P0
  Scenario: Test emails deliver successfully
    When I send a test email to "test@example.com"
    Then the email should be delivered within 60 seconds
    And the email should not go to spam
    And the email headers should be properly formatted
    And there should be no bounce notifications

  @P0
  Scenario: From address uses @dnwbus.com
    When I send any transactional email
    Then the "From" address should be "noreply@dnwbus.com"
    And the "Reply-To" address should be "support@dnwbus.com"
    And the sender domain should be "dnwbus.com"
    And the email should pass domain authentication