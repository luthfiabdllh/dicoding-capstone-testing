@reviews @sentiment
Feature: Customer Order Review Submission and One-Review Guard

  @p0 @mobile
  Scenario: Review CTA is hidden before payment and appears after order is paid
    Given an active table QR token is available
    And a customer has created a pending "cash" order
    When the customer views the order tracking page
    Then the review call-to-action card is not visible
    When the cashier confirms cash payment for the latest pending order
    And the customer reloads the order tracking page
    Then the review call-to-action card is visible

  @p0 @mobile
  Scenario: Customer submits a review with rating, tags, and comment and cannot submit twice
    Given an active table QR token is available
    And a customer has a paid order ready for review
    When the customer clicks star 5 on the review call-to-action card
    And the customer switches review language to "en" and back to "id"
    And the customer selects tag "Enak" and writes comment "Ayam bakarnya enak banget, pelayanannya ramah dan cepat!"
    And the customer submits the review
    Then the customer sees the review thank-you confirmation screen
    When the customer revisits the order review page
    Then the customer sees the already-reviewed summary screen

  @p1 @review-guard
  Scenario: Direct review link for an unpaid order blocks submission
    Given an active table QR token is available
    And a customer has created a pending "cash" order
    When the customer revisits the order review page
    Then the customer sees the unpaid order review guard

  @p1 @review-guard
  Scenario: Direct review link with an invalid order token shows not-found state
    When a customer opens the review page with invalid token "invalid-order-token-0000000000000000"
    Then the customer sees the review order not found screen

  @p1 @review-rating-only
  Scenario: Customer submits a rating-only review and duplicate API submission returns HTTP 409
    Given an active table QR token is available
    And a customer has a paid order ready for review
    When the customer revisits the order review page
    And the customer selects review star 4
    And the customer submits the review
    Then the customer sees the review thank-you confirmation screen
    When a duplicate review POST is sent for that order token
    Then the reviews API rejects the request with HTTP status 409
