@security
Feature: API Security, Service Token Guard, and Review Constraints
  Internal AI endpoints must reject requests without a valid service token,
  and public review submission must enforce order payment and idempotency rules.

  @p2
  Scenario: Internal AI sentiment endpoint rejects requests without X-Service-Token
    When an unauthenticated client calls the internal AI sentiment endpoint without a token
    Then the API rejects the request with HTTP status 401

  @p2
  Scenario: Internal AI sentiment endpoint rejects requests with an invalid X-Service-Token
    When an unauthenticated client calls the internal AI sentiment endpoint with token "invalid-service-token"
    Then the API rejects the request with HTTP status 401

  @p2
  Scenario: Unpaid order cannot receive a customer review via public API
    Given an active table QR token is available
    When the customer opens the QR menu page
    And the customer adds an available menu item to the cart
    And the customer completes checkout with "cash" payment
    And a client submits a review directly via public API for the unpaid order
    Then the API rejects the request with HTTP status 409
