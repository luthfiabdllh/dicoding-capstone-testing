@reporting
Feature: Owner Reporting, Finance, Shifts, and AI Assistant Insights
  Owners can monitor revenue KPIs, financial reports, cashier shifts,
  and AI assistant analytics.

  @p0
  Scenario: Owner opens the dashboard overview
    When the logged-in owner opens the dashboard overview page
    Then the owner dashboard overview page loads without errors

  @p1
  Scenario: Owner opens the finance and shifts reports
    When the logged-in owner opens the dashboard finance page
    Then the owner finance report loads without errors
    When the logged-in owner opens the dashboard shifts page
    Then the owner shifts report loads without errors

  @p1
  Scenario: Owner opens the AI assistant analytics page
    When the logged-in owner opens the assistant analytics page
    Then the assistant analytics page loads without errors
