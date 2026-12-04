@reviews @sentiment
Feature: Admin Review Moderation, AI Sentiment Scoring, and Manual Relabel

  @p0
  Scenario: Submitted review is scored by AI and Admin can override manual sentiment label
    Given an active table QR token is available
    And a customer has submitted a paid order review with comment "Nunggu lama banget, makanan datang dingin dan hambar."
    When an admin opens the reviews dashboard
    Then the review appears in the list with an AI sentiment badge
    When the admin fixes the manual sentiment label of that review to "Netral"
    Then the review displays the manual sentiment override indicator

  @p1
  Scenario: Admin can filter reviews by sentiment and trigger CSV dataset export
    When an admin opens the reviews dashboard
    And the admin filters reviews by "Negatif"
    And the admin clicks the export dataset CSV button
    Then the reviews dashboard remains responsive without errors
