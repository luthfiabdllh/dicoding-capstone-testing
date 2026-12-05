@cashier
Feature: Cashier POS Order Operations, Void, Additional Orders, and Receipts
  Cashiers can filter order queues, confirm cash payments, advance fulfillment,
  void unpaid orders with Owner PIN, create additional orders, and print receipts.

  @p1 @queue
  Scenario: Cashier switches between active order queue tabs and refreshes
    When the cashier opens the cashier POS page and ensures a shift is open
    And the cashier switches across all order queue tabs
    Then each queue tab becomes active without errors

  @p0 @fulfillment
  Scenario: Cashier opens shift, confirms a pending cash order, and transitions to delivered
    Given an active table QR token is available
    And a customer has created a pending "cash" order
    When the cashier opens the cashier POS page and ensures a shift is open
    And the cashier confirms cash payment for the latest pending order
    And the cashier advances the order through fulfillment statuses
    Then the customer order tracking page reflects the paid and updated fulfillment status

  @p1 @void
  Scenario Outline: Void order form validates required reason and 4-digit Owner PIN
    Given an active table QR token is available
    And a customer has created a pending "cash" order
    When the cashier opens the cashier POS page and ensures a shift is open
    And the cashier selects the pending order in the payment queue
    And the cashier opens the void order modal
    And the cashier submits void with reason "<reason>" and Owner PIN "<pin>"
    Then the cashier sees the form validation message "<message>"

    Examples:
      | reason       | pin  | message                        |
      |              | 1234 | Alasan wajib diisi.            |
      | Salah pesan  | 12   | PIN Owner harus 4 digit angka. |

  @p0 @void
  Scenario: Void order rejects an invalid Owner PIN and succeeds with valid Owner PIN
    Given an active table QR token is available
    And a customer has created a pending "cash" order
    When the cashier opens the cashier POS page and ensures a shift is open
    And the cashier selects the pending order in the payment queue
    And the cashier opens the void order modal
    And the cashier submits void with reason "Pelanggan batal pesan" and Owner PIN "9999"
    Then the cashier sees a void rejection error toast
    When the cashier submits void with reason "Pelanggan batal pesan" and valid Owner PIN
    Then the order is voided successfully

  @p1 @additional-order
  Scenario: Additional order modal validates empty cart and creates a new cash invoice
    Given an active table QR token is available
    And a customer has created a pending "cash" order
    When the cashier opens the cashier POS page and ensures a shift is open
    And the cashier selects the pending order in the payment queue
    And the cashier opens the additional order modal
    And the cashier submits the additional order without selecting any menu
    Then the cashier sees the form validation message "Tambahkan minimal satu menu."
    When the cashier adds a menu item in the additional order modal and submits
    Then the additional order invoice is created successfully

  @p0 @receipt
  Scenario: Print receipt button appears only after payment and opens valid receipt page
    Given an active table QR token is available
    And a customer has created a pending "cash" order
    When the cashier opens the cashier POS page and ensures a shift is open
    And the cashier selects the pending order in the payment queue
    Then the print receipt button is not visible for the unpaid order
    When the cashier confirms cash payment for the latest pending order
    And the cashier opens the receipt for the paid order
    Then the receipt page displays the restaurant details, invoice number, and thank you note

  @p1 @qris @additional-order
  Scenario: Cashier creates a QRIS additional order, inspects the manual QRIS panel, and settles it
    Given an active table QR token is available
    And a customer has created a pending "cash" order
    When the cashier opens the cashier POS page and ensures a shift is open
    And the cashier selects the pending order in the payment queue
    And the cashier creates an additional order with "QRIS" payment method
    Then the cashier sees the manual QRIS payment panel for the additional order and settles it to paid
