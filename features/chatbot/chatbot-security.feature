@chatbot @security
Feature: Chatbot API Session and Service Token Security
  Public chatbot endpoints must require valid table tokens and Bearer session tokens,
  and internal chatbot complaint endpoints must reject unauthenticated callers.

  @p0 @api-chatbot
  Scenario: GET chat history without Bearer session token is rejected with HTTP 401
    Given an active table QR token is available
    When an unauthenticated API client calls GET chatbot history for the active table
    Then the API rejects the request with HTTP status 401

  @p0 @api-chatbot
  Scenario: POST chat messages without Bearer session token is rejected with HTTP 401
    Given an active table QR token is available
    When an unauthenticated API client calls POST chatbot messages for the active table
    Then the API rejects the request with HTTP status 401

  @p1 @api-chatbot
  Scenario: POST chat session with invalid table token is rejected with HTTP 404
    When an API client creates a chatbot session for invalid table token "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
    Then the API rejects the request with HTTP status 404

  @p0 @api-chatbot
  Scenario: Internal chatbot complaints endpoint without X-Service-Token is rejected with HTTP 401
    When an unauthenticated API client calls POST internal chatbot complaints without a service token
    Then the API rejects the request with HTTP status 401
