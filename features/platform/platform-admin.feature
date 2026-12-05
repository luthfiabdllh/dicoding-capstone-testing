@platform
Feature: Platform Admin Tenant Management and AI Assistant Usage
  The Platform Admin can search tenants, inspect tenant details, validate
  new tenant onboarding fields, and drill into cross-tenant AI assistant usage.

  @p0
  Scenario: Platform Admin logs in and views tenant list and AI assistant usage
    Given the platform admin is logged into the platform console
    When the platform admin opens the tenants page
    Then the platform admin sees the registered tenant list
    When the platform admin opens the assistant usage page
    Then the platform admin sees the cross-tenant AI assistant summary

  @p1 @platform-tenants
  Scenario: Platform Admin searches tenants and opens tenant detail page
    Given the platform admin is logged into the platform console
    When the platform admin opens the tenants page
    And the platform admin searches tenants for "Banyu Bening"
    Then the platform admin sees the registered tenant list
    When the platform admin opens the first tenant detail page
    Then the platform tenant detail page loads without errors

  @p1 @platform-tenants
  Scenario: Create tenant modal validates required restaurant and owner fields
    Given the platform admin is logged into the platform console
    When the platform admin opens the tenants page
    And the platform admin opens the create tenant modal and submits empty form
    Then the create tenant modal shows validation errors

  @p1 @platform-assistant
  Scenario: Platform Admin drills down into a tenant AI assistant usage detail page
    Given the platform admin is logged into the platform console
    When the platform admin opens the assistant usage page
    And the platform admin opens the first tenant assistant detail page
    Then the platform assistant tenant detail page loads without errors

  @p2 @redirect
  Scenario Outline: Legacy platform route <legacyPath> redirects to /platform/tenants
    Given the platform admin is logged into the platform console
    When the platform admin opens legacy platform path "<legacyPath>"
    Then the platform browser redirects to "/platform/tenants"

    Examples:
      | legacyPath          |
      | /platform/admins    |
      | /platform/audit-log |
