@settings
Feature: Store Settings (Restaurant Profile, Info, Tax, Products, QR Tables)
  Owners and Admins can configure restaurant profile, info, and tax rates,
  while Admins manage menu products, categories, and QR tables.

  @p1
  Scenario Outline: Owner opens the <section> store settings page
    When the logged-in owner opens the store settings "<section>" section
    Then the store settings "<section>" section loads without errors

    Examples:
      | section    |
      | restaurant |
      | info       |
      | tax        |

  @p1 @settings-tax
  Scenario Outline: Tax rate form rejects invalid rate "<rate>"
    When the logged-in owner opens the store settings "tax" section
    And the owner submits tax rate "<rate>"
    Then the owner sees store settings validation message "<message>"

    Examples:
      | rate | message                                     |
      |      | Tarif wajib diisi.                          |
      | 150  | Tarif harus berada di antara 0% dan 100%.   |

  @p1
  Scenario Outline: Admin opens the <section> store settings page
    When the logged-in admin opens the store settings "<section>" section
    Then the admin sees the store settings "<section>" section loaded without errors

    Examples:
      | section    |
      | restaurant |
      | info       |
      | tax        |
      | products   |
      | tables     |

  @p1 @settings-products
  Scenario: Admin searches products, validates empty category modal, and opens new product editor
    When the logged-in admin opens the store settings "products" section
    And the admin searches store products for "Ayam"
    And the admin opens the new category modal and submits empty form
    Then the admin sees store settings validation message "Nama kategori wajib diisi."
    When the logged-in admin opens the store settings "products" section
    And the admin opens the new product editor page
    Then the admin sees the new product editor loaded without errors

  @p1 @settings-tables
  Scenario: Admin searches QR tables and validates empty create table modal
    When the logged-in admin opens the store settings "tables" section
    And the admin searches store tables for "O02"
    And the admin opens the new table modal and submits empty form
    Then the admin sees store settings validation message "Kode meja wajib diisi."
    And the admin sees store settings validation message "Nama meja wajib diisi."

  @p1 @settings-products
  Scenario: New product editor validates required fields and existing product editor loads curation panels
    When the logged-in admin opens the store settings "products" section
    And the admin opens the new product editor page
    And the admin submits the empty product editor form
    Then the admin sees store settings validation message "Pilih kategori produk."
    And the admin sees store settings validation message "Nama produk wajib diisi."
    When the logged-in admin opens the store settings "products" section
    And the admin opens the first existing product editor page
    Then the admin sees the existing product editor with image and recommendation panels

  @p2 @redirect
  Scenario: Navigating to /settings root redirects to /settings/restaurant
    When the logged-in owner navigates to tenant path "/settings"
    Then the owner browser redirects to tenant path "/settings/restaurant"
