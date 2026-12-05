@settings @security @api-settings
Feature: Store Settings API Authentication and RBAC Guards
  Store configuration, catalog, and table management APIs must enforce
  authentication and role-based access control.

  @p0
  Scenario Outline: Unauthenticated GET <apiPath> is rejected with HTTP 401
    When an unauthenticated client sends GET "<apiPath>" to the settings API
    Then the settings API rejects the request with HTTP status 401

    Examples:
      | apiPath                           |
      | /api/v1/restaurant-config         |
      | /api/v1/restaurant-config/info    |
      | /api/v1/restaurant-config/tax-rates |
      | /api/v1/categories                |
      | /api/v1/tables                    |

  @p0 @rbac
  Scenario Outline: Cashier GET <apiPath> is rejected with HTTP 403
    When the logged-in cashier sends GET "<apiPath>" to the settings API
    Then the settings API rejects the request with HTTP status 403

    Examples:
      | apiPath                             |
      | /api/v1/restaurant-config           |
      | /api/v1/restaurant-config/tax-rates |
      | /api/v1/categories                  |
      | /api/v1/tables                      |

  @p0 @rbac
  Scenario: Owner can read restaurant config but is forbidden from Admin-only categories and tables APIs
    When the logged-in owner sends GET "/api/v1/restaurant-config" to the settings API
    Then the settings API responds with HTTP status 200
    When the logged-in owner sends GET "/api/v1/categories" to the settings API
    Then the settings API rejects the request with HTTP status 403
    When the logged-in owner sends GET "/api/v1/tables" to the settings API
    Then the settings API rejects the request with HTTP status 403
