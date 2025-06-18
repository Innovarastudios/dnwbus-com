Feature: Mobile Experience
  As a parent using a mobile device
  I want to complete registration on my phone
  So that I can register anywhere

  @P0
  Scenario: All buttons functional on touch devices
    Given I am using a mobile device
    When I navigate to the registration form
    Then all buttons should respond to touch events
    And buttons should have a minimum touch target size of 44x44 pixels
    And there should be no hover-only interactions
    And all dropdown menus should be touch-friendly

  @P0
  Scenario: Forms adapt to mobile screens
    Given I am using a mobile device with 375px width
    When I view any registration form step
    Then form fields should stack vertically
    And form fields should be full width
    And labels should be above fields, not beside them
    And the form should fit within the viewport without horizontal scrolling

  @P0
  Scenario: Works on iOS devices
    Given I am using an iPhone with Safari browser
    When I complete the entire registration process
    Then all form inputs should work correctly
    And date pickers should use native iOS controls
    And the registration should complete successfully
    And there should be no iOS-specific rendering issues

  @P0
  Scenario: Works on Android devices
    Given I am using an Android device with Chrome browser
    When I complete the entire registration process
    Then all form inputs should work correctly
    And date pickers should use native Android controls
    And the registration should complete successfully
    And there should be no Android-specific rendering issues