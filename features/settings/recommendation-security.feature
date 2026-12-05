@settings @recommendation @security @api-recommendation
Feature: Menu Recommendation Curation and Cashier Recommendation API Guards
  Recommendation endpoints must block unauthenticated callers, enforce Admin-only
  curation mutations, and allow Cashier add-on recommendations.

  @p0
  Scenario Outline: Unauthenticated GET <apiPath> is rejected with HTTP 401
    When an unauthenticated client sends GET "<apiPath>" to the recommendation API
    Then the recommendation API rejects the request with HTTP status 401

    Examples:
      | apiPath                         |
      | /api/v1/recommendation-settings |
      | /api/v1/cashier/recommendations |

  @p0 @rbac
  Scenario: Cashier is forbidden from recommendation curation settings but allowed on cashier recommendations
    When the logged-in cashier sends GET "/api/v1/recommendation-settings" to the recommendation API
    Then the recommendation API rejects the request with HTTP status 403
    When the logged-in cashier sends GET "/api/v1/cashier/recommendations" to the recommendation API
    Then the recommendation API responds with HTTP status 200

  @p0 @rbac
  Scenario: Owner can view recommendation settings but cannot mutate category roles or menu companions
    When the logged-in owner sends GET "/api/v1/recommendation-settings" to the recommendation API
    Then the recommendation API responds with HTTP status 200
    When the logged-in owner sends PATCH "/api/v1/recommendation-settings/categories/00000000-0000-4000-8000-000000000001" to the recommendation API
    Then the recommendation API rejects the request with HTTP status 403
    When the logged-in owner sends PUT "/api/v1/recommendation-settings/menu-items/00000000-0000-4000-8000-000000000001" to the recommendation API
    Then the recommendation API rejects the request with HTTP status 403
