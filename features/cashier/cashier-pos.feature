@cashier
Feature: Cashier Shift and POS Order Operations

  @p0
  Scenario: Cashier opens shift, confirms a pending cash order, and transitions to delivered
    Given an active table QR token is available
    And a customer has created a pending "cash" order
    When the cashier opens the cashier POS page and ensures a shift is open
    And the cashier confirms cash payment for the latest pending order
    And the cashier advances the order through fulfillment statuses
    Then the customer order tracking page reflects the paid and updated fulfillment status
