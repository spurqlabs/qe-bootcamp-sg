Feature: Demoblaze contact form

  @DMSG-TC-002 @Contact @HappyPath @AC-1 @AC-2 @smoke
  Scenario: Automated - DMSG-TC-002: Verify customer can send a message with all details filled
    Given the user launches the Demoblaze website
    When the user opens the Contact dialog
    Then the New message dialog should be displayed
    When the user enters the contact details from the test data
    Then each contact field should contain the value entered
    When the user sends the message
    Then the confirmation message should match the test data
    And the Contact dialog should be closed
