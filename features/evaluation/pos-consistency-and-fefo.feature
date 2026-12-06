@evaluation
Feature: QR Table POS Three-Screen Consistency and FEFO Inventory-to-Dashboard Reconciliation
  Order numbers, items, quantities, totals, and payment statuses must match identically
  across Customer Tracking, Cashier POS, and Printable Receipt, and paid orders must
  deduct stock strictly in FEFO order while updating revenue, tax, and HPP with zero variance.

  @p0 @eval-pos
  Scenario: QR table order matches identically across Customer Tracking, Cashier POS, and Receipt after cash settlement
    Given an active table QR token is available
    When a customer orders one menu item via QR and records the tracking details
    And the cashier verifies the same order in POS, confirms cash payment, and inspects the printable receipt
    Then the invoice number, item name, quantity, grand total, and paid status match across customer tracking, cashier POS, and receipt

  @p0 @eval-fefo
  Scenario: Two-batch FEFO ingredient deduction and Owner Dashboard revenue, tax, and HPP reconcile with zero variance
    Given an active table QR token is available
    When an admin sets up a recipe-tracked menu with two ingredient batches of different expiry dates and costs and records pre-transaction snapshots
    And a customer orders one portion of that menu and the cashier confirms cash payment
    Then the earlier-expiring batch is deducted first and the dashboard revenue, tax, and HPP match expected values with zero variance
