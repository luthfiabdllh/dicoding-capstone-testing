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
  Scenario: Admin switches across all sentiment filters and triggers CSV dataset export
    When an admin opens the reviews dashboard
    And the admin filters reviews by "Negatif"
    And the admin filters reviews by "Perlu dicek"
    And the admin filters reviews by "Positif"
    And the admin filters reviews by "Netral"
    And the admin filters reviews by "Semua"
    And the admin clicks the export dataset CSV button
    Then the reviews dashboard remains responsive without errors

  @p1 @rbac
  Scenario: Owner can inspect reviews in read-only mode without manual relabel actions
    When the logged-in owner opens the reviews dashboard
    And the owner opens the first review item
    Then the owner sees read-only review controls without save label button

  @p1 @complaints
  Scenario: Admin and Owner see the chat complaints history section on the reviews page
    When an admin opens the reviews dashboard
    Then the admin sees the chat complaints section on the reviews page
    When the logged-in owner opens the reviews dashboard
    Then the owner sees the chat complaints section on the reviews page
