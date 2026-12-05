@reporting @security @api-reporting
Feature: Reporting API Authentication, RBAC, and Query Validation Guards
  Reporting API endpoints must enforce authentication, role-based access control,
  and date-range validation rules.

  @p0
  Scenario Outline: Unauthenticated GET <apiPath> is rejected with HTTP 401
    When an unauthenticated client sends GET "<apiPath>" on the tenant host
    Then the reporting API rejects the request with HTTP status 401

    Examples:
      | apiPath                   |
      | /api/v1/reports/overview  |
      | /api/v1/reports/shifts    |
      | /api/v1/reports/assistant |

  @p0 @rbac
  Scenario Outline: Cashier GET <apiPath> is rejected with HTTP 403
    When the logged-in cashier sends GET "<apiPath>"
    Then the reporting API rejects the request with HTTP status 403

    Examples:
      | apiPath                   |
      | /api/v1/reports/overview  |
      | /api/v1/reports/shifts    |
      | /api/v1/reports/assistant |

  @p0 @rbac
  Scenario: Admin is forbidden from owner financial reports but allowed on assistant report
    When the logged-in admin sends GET "/api/v1/reports/overview"
    Then the reporting API rejects the request with HTTP status 403
    When the logged-in admin sends GET "/api/v1/reports/shifts"
    Then the reporting API rejects the request with HTTP status 403
    When the logged-in admin sends GET "/api/v1/reports/assistant"
    Then the reporting API responds with HTTP status 200

  @p1
  Scenario Outline: Owner GET with invalid date range <query> on <endpoint> is rejected with HTTP 400
    When the logged-in owner sends GET "<endpoint><query>"
    Then the reporting API rejects the request with HTTP status 400

    Examples:
      | endpoint                  | query                          |
      | /api/v1/reports/overview  | ?from=2026-12-10&to=2026-12-01 |
      | /api/v1/reports/overview  | ?from=2025-01-01&to=2026-12-01 |
      | /api/v1/reports/assistant | ?from=2026-10-01&to=2026-12-01 |
