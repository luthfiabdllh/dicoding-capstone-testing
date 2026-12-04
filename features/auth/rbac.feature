@auth @rbac
Feature: Role-Based Access Control (Owner, Admin, Cashier)

  @p0
  Scenario: Cashier cannot access Owner dashboard or Reviews moderation
    Given a logged-in cashier navigates to "/dashboard"
    Then the cashier is blocked from viewing the owner dashboard
    When the cashier navigates to "/reviews"
    Then the cashier is blocked from viewing the reviews dashboard

  @p0
  Scenario: Owner has read-only access on the Reviews dashboard
    Given a logged-in owner opens the reviews dashboard
    Then the owner sees read-only sentiment controls without manual relabel mutation
