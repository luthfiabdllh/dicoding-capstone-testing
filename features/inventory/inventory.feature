@inventory
Feature: Inventory, Recipes, Purchases, and Stock Opname
  Tenant admins and owners can manage warehouse stock, purchases,
  recipes, expiry tracking, and stock opname.

  @p1
  Scenario Outline: Admin opens the <section> inventory module
    When the logged-in admin opens the inventory "<section>" section
    Then the inventory "<section>" section loads without errors

    Examples:
      | section      |
      | warehouse    |
      | purchases    |
      | recipes      |
      | expiry       |
      | stock-opname |
