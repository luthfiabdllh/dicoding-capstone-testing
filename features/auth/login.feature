@auth
Feature: Tenant Staff Login

  Background:
    Given the staff user opens the tenant login page

  @p0 @login-success
  Scenario Outline: Successful login redirects each staff role properly
    When the staff user logs in with "<role>" credentials
    Then the staff user is redirected to the "<expectedUrl>" workspace

    Examples:
      | role    | expectedUrl |
      | owner   | /dashboard  |
      | admin   | /app        |
      | cashier | /app        |

  @p0 @login-failed
  Scenario: Failed login with invalid credentials
    When the staff user enters invalid credentials and submits
    Then the staff user sees a login error alert

  @p1 @login-empty
  Scenario: Failed login when fields are empty
    When the staff user submits the empty login form
    Then the staff user sees required field validation messages
