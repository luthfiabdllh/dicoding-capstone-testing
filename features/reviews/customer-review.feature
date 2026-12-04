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
