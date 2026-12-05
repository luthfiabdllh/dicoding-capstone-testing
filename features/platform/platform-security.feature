@platform @security
Feature: Platform Admin API Authentication Guards
  Protected Platform Admin API endpoints must reject unauthenticated callers
  with HTTP 401.

  @p0 @api-platform
  Scenario Outline: Unauthenticated GET <apiPath> is rejected with HTTP 401
    When an unauthenticated API client calls GET "<apiPath>" on the platform host
    Then the API rejects the request with HTTP status 401

    Examples:
      | apiPath                         |
      | /api/v1/platform/me             |
      | /api/v1/platform/tenants        |
      | /api/v1/platform/sentiment      |
      | /api/v1/platform/assistant-usage |
