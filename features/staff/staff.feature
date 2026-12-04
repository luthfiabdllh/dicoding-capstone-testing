@staff
Feature: Staff Management
  Owners can access the staff management page to inspect tenant employees.

  @p1
  Scenario: Owner opens the staff management page
    When the logged-in owner opens the staff management page
    Then the staff management page loads without errors
