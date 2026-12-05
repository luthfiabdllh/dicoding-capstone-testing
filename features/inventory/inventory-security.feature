@inventory @security @api-inventory
Feature: Inventory API Authentication and Role-Based Write Guards
  Inventory endpoints must block unauthenticated callers and Cashiers,
  and restrict Owners to read-only access while reserving mutations for Admins.

  @p0
  Scenario Outline: Unauthenticated GET <apiPath> is rejected with HTTP 401
    When an unauthenticated client sends GET "<apiPath>" to the inventory API
    Then the inventory API rejects the request with HTTP status 401

    Examples:
      | apiPath               |
      | /api/v1/ingredients   |
      | /api/v1/purchases     |
      | /api/v1/stock-opnames |

  @p0 @rbac
  Scenario Outline: Cashier GET <apiPath> is rejected with HTTP 403
    When the logged-in cashier sends GET "<apiPath>" to the inventory API
    Then the inventory API rejects the request with HTTP status 403

    Examples:
      | apiPath               |
      | /api/v1/ingredients   |
      | /api/v1/purchases     |
      | /api/v1/stock-opnames |

  @p0 @rbac
  Scenario: Owner can read ingredients but is forbidden from Admin-only inventory mutations
    When the logged-in owner sends GET "/api/v1/ingredients" to the inventory API
    Then the inventory API responds with HTTP status 200
    When the logged-in owner attempts POST "/api/v1/ingredients" on the inventory API
    Then the inventory API rejects the request with HTTP status 403
    When the logged-in owner attempts POST "/api/v1/purchases" on the inventory API
    Then the inventory API rejects the request with HTTP status 403
    When the logged-in owner attempts POST "/api/v1/stock-opnames" on the inventory API
    Then the inventory API rejects the request with HTTP status 403
