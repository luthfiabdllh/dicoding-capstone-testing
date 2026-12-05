@staff @security @api-staff
Feature: Staff API Authentication and Role Hierarchy Guards
  Staff API endpoints must reject unauthenticated callers, block Cashiers,
  and prevent cross-role staff creation.

  @p0
  Scenario: Unauthenticated GET /api/v1/staff is rejected with HTTP 401
    When an unauthenticated client sends GET "/api/v1/staff" to the staff API
    Then the staff API rejects the request with HTTP status 401

  @p0 @rbac
  Scenario: Cashier sees zero staff accounts on GET and is rejected with HTTP 403 on POST
    When the logged-in cashier sends GET "/api/v1/staff" to the staff API
    Then the staff API returns an empty staff list for the cashier
    When the logged-in cashier attempts to create a staff account with role "cashier"
    Then the staff API rejects the request with HTTP status 403

  @p0 @rbac
  Scenario: Cross-role staff creation is rejected with HTTP 403
    When the logged-in admin attempts to create a staff account with role "admin"
    Then the staff API rejects the request with HTTP status 403
    When the logged-in owner attempts to create a staff account with role "cashier"
    Then the staff API rejects the request with HTTP status 403
