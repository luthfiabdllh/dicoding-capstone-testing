@ordering
Feature: Customer QR Ordering, Cart Manipulation, Discovery, and Co-Purchase Recommendations
  Customers scan a table QR to browse categories, search menus, manage cart quantities,
  validate checkout fields, receive co-purchase recommendations, and track orders.

  @p0 @mobile
  Scenario: Customer opens menu via valid table QR and completes a cash checkout
    Given an active table QR token is available
    When the customer opens the QR menu page
    Then the customer sees the restaurant catalog and available items
    When the customer adds an available menu item to the cart
    And the customer completes checkout with "cash" payment
    Then the customer is redirected to the order tracking page with pending cash instructions
    When the customer clicks refresh status on the order tracking page
    Then the customer is redirected to the order tracking page with pending cash instructions

  @p1
  Scenario: Customer checks out without optional name using local 08 phone format
    Given an active table QR token is available
    When the customer opens the QR menu page
    And the customer adds an available menu item to the cart
    And the customer completes cash checkout without a name using local phone format
    Then the customer is redirected to the order tracking page with pending cash instructions

  @p1 @mobile @validation
  Scenario Outline: Checkout form validates required and well-formed phone number
    Given an active table QR token is available
    When the customer opens the QR menu page
    And the customer adds an available menu item to the cart
    And the customer attempts cash checkout with phone "<phone>"
    Then the customer sees the checkout validation message "Masukkan nomor telepon yang dapat dihubungi."

    Examples:
      | phone |
      |       |
      | 123   |

  @p1 @discovery
  Scenario: Customer switches between menu category tabs
    Given an active table QR token is available
    When the customer opens the QR menu page
    Then the customer sees the restaurant catalog and available items
    When the customer selects the menu category "Minuman"
    And the customer selects the menu category "Snack"
    And the customer selects the menu category "Makanan"
    Then the customer sees the restaurant catalog and available items

  @p1 @discovery
  Scenario: Customer searches menu items and sees empty state for unmatched keyword
    Given an active table QR token is available
    When the customer opens the QR menu page
    And the customer searches the menu for "Mie Goreng"
    Then the menu list displays "Mie Goreng Jawa"
    When the customer searches the menu for "MenuYangTidakAda999"
    Then the menu search displays an empty state

  @p1 @cart
  Scenario: Customer increments, decrements, and removes an item from the cart
    Given an active table QR token is available
    When the customer opens the QR menu page
    And the customer adds an available menu item to the cart
    And the customer increments the cart item quantity
    Then the cart shows quantity "2"
    When the customer decrements the cart item quantity
    Then the cart shows quantity "1"
    When the customer removes the item from the cart
    Then the cart becomes empty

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

  @p2
  Scenario: Invalid order tracking token shows order not found feedback
    When the customer opens the order tracking page with token "invalid-order-token-000000"
    Then the customer sees an order not found error state

  @p0 @anti-spam
  Scenario: Table pending order anti-spam limit blocks the 4th unpaid order with HTTP 409 and cleans up
    Given an active table QR token is available
    When a client fills the table up to 3 pending unpaid orders and attempts a 4th unpaid order
    Then the 4th unpaid order is rejected with HTTP status 409 and error code "TABLE_PENDING_ORDER_LIMIT"
