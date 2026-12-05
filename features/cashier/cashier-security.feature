@cashier @security @api-cashier
Feature: Cashier Shifts, Orders, and Realtime API Security Guards
  Cashier-only endpoints must reject unauthenticated requests and forbid
  Owner and Admin roles from operating cashier shifts or realtime credentials.

  @p0
  Scenario Outline: Unauthenticated GET <apiPath> is rejected with HTTP 401
    When an unauthenticated client sends GET "<apiPath>" to the cashier API
    Then the cashier API rejects the request with HTTP status 401

    Examples:
      | apiPath                      |
      | /api/v1/orders               |
      | /api/v1/shifts/current       |
      | /api/v1/realtime/credentials |

  @p0 @rbac
  Scenario Outline: Owner and Admin are forbidden from Cashier-only <apiPath>
    When the logged-in owner sends GET "<apiPath>" to the cashier API
    Then the cashier API rejects the request with HTTP status 403
    When the logged-in admin sends GET "<apiPath>" to the cashier API
    Then the cashier API rejects the request with HTTP status 403

    Examples:
      | apiPath                      |
      | /api/v1/shifts/current       |
      | /api/v1/realtime/credentials |

  @p0 @rbac
  Scenario: Owner and Admin cannot open a cashier shift via POST /api/v1/shifts
    When the logged-in owner sends POST "/api/v1/shifts" to the cashier API
    Then the cashier API rejects the request with HTTP status 403
    When the logged-in admin sends POST "/api/v1/shifts" to the cashier API
    Then the cashier API rejects the request with HTTP status 403
