@auth
Feature: Tenant Staff Login and Session Lifecycle
  Staff users (Owner, Admin, Cashier) authenticate on their tenant domain
  with client-side validation, safe redirect handling, persistent sessions,
  and clean logout.

  @p0 @login-success
  Scenario Outline: Successful login redirects each staff role properly
    Given the staff user opens the tenant login page
    When the staff user logs in with "<role>" credentials
    Then the staff user is redirected to the "<expectedUrl>" workspace

    Examples:
      | role    | expectedUrl |
      | owner   | /dashboard  |
      | admin   | /app        |
      | cashier | /app        |

  @p1 @login-case-insensitive
  Scenario: Login succeeds with uppercase and padded email
    Given the staff user opens the tenant login page
    When the staff user logs in with uppercase padded "admin" email
    Then the staff user is redirected to the "/app" workspace

  @p1 @login-keyboard
  Scenario: Staff user can submit the login form using the Enter key
    Given the staff user opens the tenant login page
    When the staff user logs in with "owner" credentials by pressing Enter
    Then the staff user is redirected to the "/dashboard" workspace

  @p0 @login-failed
  Scenario: Failed login with valid email and wrong password
    Given the staff user opens the tenant login page
    When the staff user logs in with "owner" email and wrong password
    Then the staff user sees a login error alert

  @p1 @login-failed
  Scenario: Failed login with unregistered email
    Given the staff user opens the tenant login page
    When the staff user enters invalid credentials and submits
    Then the staff user sees a login error alert

  @p1 @login-validation
  Scenario Outline: Granular client-side validation on tenant login form
    Given the staff user opens the tenant login page
    When the staff user submits tenant login with email "<email>" and password "<password>"
    Then the staff user sees the validation message "<message>"

    Examples:
      | email                           | password | message                        |
      |                                 |          | Masukkan email yang valid.     |
      |                                 |          | Kata sandi minimal 8 karakter. |
      | not-an-email                    | password | Masukkan email yang valid.     |
      | banyubening.owner@tumbass.my.id | 1234567  | Kata sandi minimal 8 karakter. |
      |                                 | password | Masukkan email yang valid.     |
      | banyubening.owner@tumbass.my.id |          | Kata sandi minimal 8 karakter. |

  @p0 @login-redirect
  Scenario: Deep-link redirect returns user to requested page after login
    When an unauthenticated visitor opens the tenant route "/reviews"
    Then the visitor is redirected to the tenant login page
    When the staff user logs in with "admin" credentials
    Then the staff user is redirected to the "/reviews" workspace

  @p0 @login-security
  Scenario Outline: Open-redirect attempts in login query safely fall back to tenant workspace
    Given the staff user opens the tenant login page with redirect "<maliciousRedirect>"
    When the staff user logs in with "admin" credentials
    Then the staff user remains on the tenant host at "/app"

    Examples:
      | maliciousRedirect         |
      | https://evil.example.com  |
      | //evil.example.com/phish  |

  @p1 @login-guard
  Scenario Outline: Unauthenticated access to protected tenant routes redirects to login
    When an unauthenticated visitor opens the tenant route "<protectedPath>"
    Then the visitor is redirected to the tenant login page

    Examples:
      | protectedPath |
      | /dashboard    |
      | /reviews      |
      | /cashier      |

  @p1 @login-session
  Scenario: Authenticated session persists across page reload and auto-redirects away from login
    Given the staff user opens the tenant login page
    When the staff user logs in with "owner" credentials
    Then the staff user is redirected to the "/dashboard" workspace
    When the user reloads the current browser page
    Then the staff user is redirected to the "/dashboard" workspace
    When an unauthenticated visitor opens the tenant route "/login"
    Then the staff user is redirected to the "/dashboard" workspace

  @p0 @logout
  Scenario: Logging out clears the tenant session and blocks protected routes
    Given the staff user opens the tenant login page
    When the staff user logs in with "owner" credentials
    Then the staff user is redirected to the "/dashboard" workspace
    When the staff user clicks logout
    Then the visitor is redirected to the tenant login page
    When an unauthenticated visitor opens the tenant route "/dashboard"
    Then the visitor is redirected to the tenant login page
