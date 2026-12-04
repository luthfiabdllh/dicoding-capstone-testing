@ordering
Feature: Customer QR Ordering and Co-Purchase Recommendations

  @p0 @mobile
  Scenario: Customer opens menu via valid table QR and completes a cash checkout
    Given an active table QR token is available
    When the customer opens the QR menu page
    Then the customer sees the restaurant catalog and available items
    When the customer adds an available menu item to the cart
    And the customer completes checkout with "cash" payment
    Then the customer is redirected to the order tracking page with pending cash instructions

  @recommendation @p1 @mobile
  Scenario: Co-purchase recommendation strip appears after adding a menu item
    Given an active table QR token is available
    When the customer opens the QR menu page
    And the customer adds an available menu item to the cart
    Then the customer sees co-purchase menu recommendations

  @p2
  Scenario: Invalid table QR token shows not found feedback
    When the customer opens the QR menu page with token "invalid-qr-token-000000"
    Then the customer sees a table not found error state
