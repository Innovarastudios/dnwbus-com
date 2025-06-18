Feature: Domain and Infrastructure Configuration
  As a system administrator
  I want dnwbus.com properly configured
  So that the site is accessible and secure

  @P0
  Scenario: A records point to hosting
    When I perform a DNS lookup for "dnwbus.com"
    Then the A record should point to the hosting server IP
    And the DNS response should be received within 100ms
    And the TTL should be appropriate for production use

  @P0
  Scenario: SSL certificate installed
    When I access "https://dnwbus.com"
    Then the SSL certificate should be valid
    And the certificate should not be expired
    And the certificate should be issued by a trusted CA
    And the certificate should include "dnwbus.com" in the subject
    And HTTPS should be enforced with proper redirects

  @P0
  Scenario: DNS propagation complete
    When I check DNS from multiple global locations
    Then "dnwbus.com" should resolve consistently
    And all DNS servers should return the same A record
    And DNS propagation should be complete worldwide
    And there should be no NXDOMAIN responses