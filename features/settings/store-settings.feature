@settings
Feature: Store Settings (Restaurant Profile, Info, Tax, Products, QR Tables)
  Owners can access store configuration pages for restaurant profile,
  contact info, tax and service fees, menu products, and QR tables.

  @p1
  Scenario Outline: Owner opens the <section> store settings page
    When the logged-in owner opens the store settings "<section>" section
    Then the store settings "<section>" section loads without errors

    Examples:
      | section    |
      | restaurant |
      | info       |
      | tax        |
      | products   |
      | tables     |
