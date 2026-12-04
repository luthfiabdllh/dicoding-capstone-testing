@cashier @shift
Feature: Cashier Shift Lifecycle and Closed-Shift Guard
  Cashiers must open a shift before accepting payments, voiding orders,
  or adding additional orders, and can close their shift with counted cash.

  @p0
  Scenario: Closed shift disables payment, void, and additional order actions
    Given an active table QR token is available
    And a customer has created a pending "cash" order
    When the cashier ensures the shift is closed on the POS page
    And the cashier selects the pending order in the payment queue
    Then the cashier sees the closed shift warning and disabled order actions

  @p0
  Scenario: Cashier can open a shift and close it with counted cash
    When the cashier opens the cashier POS page and ensures a shift is closed
    And the cashier opens a new shift with opening cash "200000"
    Then the cashier shift status shows an active open shift
    When the cashier closes the active shift with counted cash "200000"
    Then the cashier shift status shows the shift is closed
