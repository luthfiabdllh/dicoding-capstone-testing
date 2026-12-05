@chatbot @security @api-complaints
Feature: Chat Complaints API Security and Cashier Zero-Summary Privacy
  Complaint endpoints must enforce authentication, block Cashiers from full
  complaint summaries, and strip chat summaries from cashier active alerts.

  @p0
  Scenario Outline: Unauthenticated GET <apiPath> is rejected with HTTP 401
    When an unauthenticated client sends GET "<apiPath>" to the complaints API
    Then the complaints API rejects the request with HTTP status 401

    Examples:
      | apiPath                    |
      | /api/v1/complaints         |
      | /api/v1/complaints/summary |
      | /api/v1/cashier/complaints |

  @p0 @rbac
  Scenario: Cashier is forbidden from Owner/Admin complaint history and summary endpoints
    When the logged-in cashier sends GET "/api/v1/complaints" to the complaints API
    Then the complaints API rejects the request with HTTP status 403
    When the logged-in cashier sends GET "/api/v1/complaints/summary" to the complaints API
    Then the complaints API rejects the request with HTTP status 403

  @p0 @privacy
  Scenario: Cashier active complaints endpoint returns HTTP 200 without leaking customer chat summaries
    When the logged-in cashier sends GET "/api/v1/cashier/complaints" to the complaints API
    Then the cashier complaints response succeeds without any summary field in active items
