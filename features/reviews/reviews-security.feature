@reviews @security @api-reviews
Feature: Reviews API Authentication, RBAC, and Payload Validation Guards
  Reviews API endpoints must enforce authentication, Admin-only relabel RBAC,
  and strict rating/token validation.

  @p0
  Scenario Outline: Unauthenticated GET <apiPath> is rejected with HTTP 401
    When an unauthenticated client sends GET "<apiPath>" to the reviews API
    Then the reviews API rejects the request with HTTP status 401

    Examples:
      | apiPath                 |
      | /api/v1/reviews         |
      | /api/v1/reviews/summary |
      | /api/v1/reviews/export  |

  @p0 @rbac
  Scenario Outline: Cashier GET <apiPath> is rejected with HTTP 403
    When the logged-in cashier sends GET "<apiPath>" to the reviews API
    Then the reviews API rejects the request with HTTP status 403

    Examples:
      | apiPath                 |
      | /api/v1/reviews         |
      | /api/v1/reviews/summary |

  @p0 @rbac
  Scenario: Owner cannot call Admin-only manual sentiment or retry-sentiment endpoints
    When the logged-in owner sends PATCH "/api/v1/reviews/00000000-0000-4000-8000-000000000001/sentiment" with CSRF token
    Then the reviews API rejects the request with HTTP status 403
    When the logged-in owner sends POST "/api/v1/reviews/00000000-0000-4000-8000-000000000001/retry-sentiment" with CSRF token
    Then the reviews API rejects the request with HTTP status 403

  @p1
  Scenario Outline: Public review POST rejects invalid rating <rating> with HTTP 400
    When a public review POST is sent for token "nonexistent-order-token-000000000001" with rating <rating>
    Then the reviews API rejects the request with HTTP status 400

    Examples:
      | rating |
      | 0      |
      | 6      |

  @p1
  Scenario: Public review POST rejects unknown order token with HTTP 404
    When a public review POST is sent for token "nonexistent-order-token-000000000001" with rating 5
    Then the reviews API rejects the request with HTTP status 404
