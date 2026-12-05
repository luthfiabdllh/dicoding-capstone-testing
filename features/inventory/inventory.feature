@inventory
Feature: Inventory, Recipes, Purchases, Restock, and Stock Opname
  Tenant admins and owners can monitor warehouse stock, purchases,
  recipes, expiry tracking, restock suggestions, and stock opname.

  @p1
  Scenario Outline: Admin opens the <section> inventory module
    When the logged-in admin opens the inventory "<section>" section
    Then the inventory "<section>" section loads without errors

    Examples:
      | section        |
      | warehouse      |
      | purchases      |
      | recipes        |
      | expiry         |
      | stock-opname   |
      | restock        |
      | restock/drafts |

  @p1 @rbac
  Scenario: Owner views warehouse stock in read-only mode without add-ingredient controls
    When the logged-in owner opens the inventory warehouse section
    Then the owner sees warehouse stock without the add ingredient button

  @p1 @warehouse
  Scenario: Admin drills down into the first ingredient detail in warehouse
    When the logged-in admin opens the inventory "warehouse" section
    And the admin opens the first ingredient detail in warehouse
    Then the ingredient detail page loads without errors

  @p1 @warehouse @validation
  Scenario Outline: Add ingredient modal validates required name and threshold
    When the logged-in admin opens the inventory "warehouse" section
    And the admin opens the add ingredient modal
    And the admin submits the ingredient form with name "<name>" and threshold "<threshold>"
    Then the admin sees the inventory validation message "<message>"

    Examples:
      | name      | threshold | message                                           |
      |           | 10        | Nama bahan wajib diisi.                           |
      | Bahan Uji |           | Batas minimum harus bilangan bulat 0 atau lebih.  |

  @p1 @warehouse
  Scenario: Admin creates a unique ingredient and finds it via warehouse search
    When the logged-in admin opens the inventory "warehouse" section
    And the admin opens the add ingredient modal
    And the admin creates a unique E2E ingredient with threshold "15"
    Then the newly created E2E ingredient appears in the warehouse search results

  @p1 @purchases @validation
  Scenario: New purchase draft form validates unselected ingredient
    When the logged-in admin opens the inventory "purchases/new" section
    And the admin submits the empty purchase draft form
    Then the admin sees the inventory validation message "Pilih bahan."

  @p0 @purchases
  Scenario: Admin creates a purchase draft for a new ingredient, receives stock, and sees updated warehouse stock
    When the logged-in admin opens the inventory "warehouse" section
    And the admin opens the add ingredient modal
    And the admin creates a unique E2E ingredient with threshold "5"
    And the admin creates a purchase draft for that ingredient with quantity "25" and cost "50000"
    And the admin receives the purchase stock
    Then the warehouse displays stock quantity "25" for that ingredient

  @p1 @recipes
  Scenario: Admin opens the first menu recipe editor
    When the logged-in admin opens the inventory "recipes" section
    And the admin opens the first menu recipe editor
    Then the recipe editor page loads with save controls

  @p2 @redirect
  Scenario: Navigating to /inventory root redirects to /inventory/warehouse
    When the logged-in admin navigates to tenant path "/inventory"
    Then the browser redirects to tenant path "/inventory/warehouse"
