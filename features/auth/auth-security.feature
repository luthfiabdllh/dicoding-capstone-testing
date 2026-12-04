@auth @security
Feature: Auth Surface Isolation, Change-Password Guard, CSRF, and Token Security
  Authentication enforces strict surface host isolation, password-change route guards,
  CSRF protection on state-changing endpoints, and refresh-token reuse detection.

  @p1 @surface-isolation
  Scenario: Opening /login on the public host redirects to the public landing page
    When a visitor opens "/login" on the "public" surface
    Then the browser redirects away from "/login" on the "public" surface

  @p1 @surface-isolation
  Scenario: Opening /login on the platform host redirects to the platform console
    When a visitor opens "/login" on the "platform" surface
    Then the browser redirects to "/platform" on the "platform" surface

  @p1 @surface-isolation
  Scenario: Opening /platform/tenants on a tenant host is blocked from platform console
    When a visitor opens "/platform/tenants" on the "tenant" surface
    Then the platform admin console is not accessible on the tenant host

  @p1 @change-password
  Scenario: Login page with changed=true query displays password changed banner
    When an unauthenticated visitor opens the tenant route "/login?changed=true"
    Then the staff user sees the password changed confirmation banner

  @p1 @change-password
  Scenario: Unauthenticated access to /change-password redirects to login
    When an unauthenticated visitor opens the tenant route "/change-password"
    Then the visitor is redirected to the tenant login page

  @p1 @change-password
  Scenario: Authenticated user without mustChangePassword is redirected away from /change-password
    When a logged-in "admin" navigates to "/change-password"
    Then the "admin" is redirected away from "/change-password"

  @p0 @api-auth
  Scenario: Unauthenticated GET /api/v1/auth/me is rejected with HTTP 401
    When an unauthenticated API client calls GET "/api/v1/auth/me" on the tenant host
    Then the API rejects the request with HTTP status 401

  @p0 @api-auth
  Scenario: Unauthenticated POST /api/v1/auth/refresh is rejected with HTTP 401
    When an unauthenticated API client calls POST "/api/v1/auth/refresh" on the tenant host
    Then the API rejects the request with HTTP status 401

  @p0 @csrf
  Scenario: Authenticated POST /api/v1/auth/logout without X-CSRF-Token is rejected with HTTP 403
    When an authenticated API client calls logout without a CSRF token
    Then the API rejects the request with HTTP status 403

  @p0 @token-reuse
  Scenario: Replaying a rotated refresh token is detected and rejected with HTTP 401
    When an API client rotates its refresh token and replays the old refresh token
    Then the API rejects the request with HTTP status 401
