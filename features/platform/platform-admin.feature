@platform
Feature: Platform Admin Tenant and Assistant Management

  @p0
  Scenario: Platform Admin logs in and views tenant list and AI assistant usage
    Given the platform admin is logged into the platform console
    When the platform admin opens the tenants page
    Then the platform admin sees the registered tenant list
    When the platform admin opens the platform AI assistant page
    Then the platform admin sees aggregated assistant usage metrics
