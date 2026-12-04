@auth @rbac
Feature: Role-Based Access Control (Owner, Admin, Cashier)
  Each tenant role is restricted to its authorized routes and mutations.

  @p0
  Scenario Outline: Cashier is blocked from unauthorized routes
    When a logged-in "cashier" navigates to "<blockedPath>"
    Then the "cashier" is redirected away from "<blockedPath>"

    Examples:
      | blockedPath          |
      | /dashboard           |
      | /reviews             |
      | /staff               |
      | /settings/restaurant |
      | /inventory/warehouse |
      | /assistant           |

  @p0
  Scenario Outline: Admin is blocked from Owner-only and Cashier-only routes
    When a logged-in "admin" navigates to "<blockedPath>"
    Then the "admin" is redirected away from "<blockedPath>"

    Examples:
      | blockedPath |
      | /dashboard  |
      | /cashier    |

  @p0
  Scenario: Owner is blocked from Cashier-only route
    When a logged-in "owner" navigates to "/cashier"
    Then the "owner" is redirected away from "/cashier"

  @p0
  Scenario: Owner has read-only access on the Reviews dashboard
    Given a logged-in owner opens the reviews dashboard
    Then the owner sees read-only sentiment controls without manual relabel mutation
