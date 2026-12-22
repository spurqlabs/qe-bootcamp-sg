Feature: Demoblaze home page

  @smoke
  Scenario: Home page displays the product categories
    Given the user launches the Demoblaze website
    Then the page title should match the test data
    And the categories section should be displayed
    And all categories from the test data should be displayed
