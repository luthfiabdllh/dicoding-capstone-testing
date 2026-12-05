@chatbot
Feature: Customer AI Chatbot Assistant and Complaint Escalation
  Customers on the QR menu page can interact with the AI Assistant
  for recommendations, menu cards, cart updates, restaurant info,
  persistent chat history, and complaint escalation to the Cashier POS.

  @p1 @ui-guardrails
  Scenario: Chatbot widget displays starter quick replies, disclaimer, and input guardrails
    Given an active table QR token is available
    When the customer opens the QR menu page
    And the customer opens the AI assistant widget
    Then the chatbot displays starter quick replies and the AI disclaimer
    And the chatbot input enforces max length 500 and disables send when empty or whitespace

  @p0 @mobile @recommendation-chat
  Scenario: Customer selects daily recommendation quick reply and can add menu from chat card
    Given an active table QR token is available
    When the customer opens the QR menu page
    And the customer opens the AI assistant widget
    And the customer selects the chatbot quick reply "Rekomendasi hari ini"
    Then the AI assistant streams a response in the conversation
    When the customer adds a recommended menu item from the chatbot card if shown
    Then the chatbot conversation remains interactive without errors

  @p1
  Scenario: Customer asks about spicy menu options via quick reply
    Given an active table QR token is available
    When the customer opens the QR menu page
    And the customer opens the AI assistant widget
    And the customer selects the chatbot quick reply "Menu yang pedas?"
    Then the AI assistant streams a response in the conversation

  @p1
  Scenario: Customer asks about restaurant opening hours via chatbot
    Given an active table QR token is available
    When the customer opens the QR menu page
    And the customer opens the AI assistant widget
    And the customer sends the chatbot message "Jam buka restoran sampai jam berapa?"
    Then the AI assistant streams a response in the conversation

  @p1 @history
  Scenario: Chatbot conversation persists across close-reopen and browser reload
    Given an active table QR token is available
    When the customer opens the QR menu page
    And the customer opens the AI assistant widget
    And the customer sends the chatbot message "Apakah tersedia parkir mobil?"
    Then the AI assistant streams a response in the conversation
    When the customer closes and reopens the AI assistant widget
    Then the chatbot history retains the message "Apakah tersedia parkir mobil?"
    When the customer reloads the QR menu page and reopens the AI assistant widget
    Then the chatbot history retains the message "Apakah tersedia parkir mobil?"

  @p0 @cart-chat
  Scenario: Customer asks chatbot to add a menu item into the cart
    Given an active table QR token is available
    When the customer opens the QR menu page
    And the customer opens the AI assistant widget
    And the customer sends the chatbot message "Tolong masukkan 1 Nasi Goreng Banyu ke keranjang saya"
    Then the AI assistant streams a response in the conversation
    And the customer cart reflects the chatbot menu interaction

  @p0 @complaint
  Scenario: Customer complaint in chatbot escalates to Cashier POS and can be marked handled
    Given an active table QR token is available
    When the customer opens the QR menu page
    And the customer opens the AI assistant widget
    And the customer sends the chatbot message "Pesanan saya sudah menunggu sangat lama dan makanannya datang dingin, tolong panggil staf"
    Then the AI assistant streams a response in the conversation
    When the cashier opens the cashier POS page to check complaint alerts
    Then the cashier sees the customer complaint alert and marks it as handled
