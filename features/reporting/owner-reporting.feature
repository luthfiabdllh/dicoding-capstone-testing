@reporting
Feature: Owner Reporting, Finance, Shifts, and AI Assistant Insights
  Owners can monitor revenue KPIs, financial reports, cashier shifts,
  and AI assistant analytics, while Admins can monitor AI assistant analytics.

  @p0
  Scenario: Owner opens the dashboard overview and sees all KPI and operational panels
    When the logged-in owner opens the dashboard overview page
    Then the owner dashboard overview page loads without errors
    And the owner sees all dashboard KPI cards and operational panels

  @p1 @reporting-filter
  Scenario: Owner switches period presets and preserves period across drill-down links
    When the logged-in owner opens the dashboard overview page
    And the owner selects the "7 hari" reporting period
    Then the reporting URL reflects period "7d"
    When the owner selects the "30 hari" reporting period
    Then the reporting URL reflects period "30d"
    When the owner drills down to the finance report from the dashboard
    Then the owner finance report loads without errors
    And the reporting URL reflects period "30d"
    When the owner navigates back to the dashboard from the report
    Then the owner dashboard overview page loads without errors
    And the reporting URL reflects period "30d"

  @p1 @reporting-validation
  Scenario: Custom date range rejects reversed dates and ranges over 366 days
    When the logged-in owner opens the dashboard overview page
    And the owner applies custom reporting dates from "2026-12-10" to "2026-12-01"
    Then the reporting custom date form shows error "Periksa kembali tanggal mulai dan selesai"
    When the owner applies custom reporting dates from "2025-01-01" to "2026-12-01"
    Then the reporting custom date form shows error "Rentang laporan maksimal 366 hari"

  @p1
  Scenario: Owner opens the finance and shifts reports
    When the logged-in owner opens the dashboard finance page
    Then the owner finance report loads without errors
    And the owner sees the finance breakdown and internal tax recap panels
    When the logged-in owner opens the dashboard shifts page
    Then the owner shifts report loads without errors
    And the owner sees the closed shifts table or empty state

  @p1 @reporting-assistant
  Scenario: Owner views AI assistant analytics and sees 30-day retention guard for older dates
    When the logged-in owner opens the assistant analytics page
    Then the assistant analytics page loads without errors
    And the user sees the AI assistant KPI and analytics panels
    When the logged-in owner opens the assistant analytics page with dates outside 30-day retention
    Then the assistant analytics page shows the 30-day retention notice

  @p1 @reporting-assistant @rbac
  Scenario: Restaurant Admin can access the AI assistant analytics page
    When the logged-in admin opens the assistant analytics page
    Then the admin sees the assistant analytics page loaded without errors
    And the admin sees the AI assistant KPI and analytics panels

  @p0 @reporting-integration
  Scenario: Paid cash order in cashier POS increments paid transaction count on Owner Dashboard
    Given an active table QR token is available
    When the logged-in owner opens the dashboard overview page
    And the owner records the current paid order count on the dashboard
    Given a customer has created a pending "cash" order
    When the cashier opens the cashier POS page and ensures a shift is open
    And the cashier confirms cash payment for the latest pending order
    When the logged-in owner opens the dashboard overview page
    Then the paid order count on the dashboard has increased by at least 1
