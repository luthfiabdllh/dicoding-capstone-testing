@chatbot
Feature: Customer AI Chatbot Assistant
  Customers on the QR menu page can interact with the AI Assistant
  to ask for menu recommendations or restaurant information.

  @p0 @mobile
  Scenario: Customer opens chatbot and selects the daily recommendation quick reply
    Given an active table QR token is available
    When the customer opens the QR menu page
    And the customer opens the AI assistant widget
    And the customer selects the chatbot quick reply "Rekomendasi hari ini"
    Then the AI assistant streams a response in the conversation

  @p1
  Scenario: Customer asks about restaurant opening hours via chatbot
    Given an active table QR token is available
    When the customer opens the QR menu page
    And the customer opens the AI assistant widget
    And the customer sends the chatbot message "Jam buka restoran sampai jam berapa?"
    Then the AI assistant streams a response in the conversation
