@evaluation
Feature: 7-Day Ingredient Demand Forecast, 20-Question Menu Chatbot Evaluation, and Pre-LLM Intent Router
  The Restock panel and Owner Dashboard must display live 7-day forecast and safety stock
  matching the Forecast API, the Menu Chatbot must pass 10 catalog and 10 out-of-scope
  questions, and the Intent Classifier must route messages before answering across core intents.

  @p0 @eval-forecast
  Scenario: Restock panel and Owner Dashboard match the 7-day Forecast API for ingredient ID, unit, period, prediction, and safety stock
    When the test fetches the live 7-day inventory forecast API and inspects the Restock page and Owner Dashboard
    Then a selected ingredient displays the exact same ID, unit, 7-day period, prediction, and safety stock across API, Restock UI, and Owner Dashboard

  @p0 @eval-chatbot-20
  Scenario: Menu Chatbot passes 10 catalog questions and 10 out-of-scope questions and records provider and version evidence
    Given an active table QR token is available
    When the test runs 10 catalog questions and 10 out-of-scope questions against the live Menu Chatbot
    Then all 10 catalog questions and 10 out-of-scope questions pass expectations and save the evaluation table

  @p0 @eval-intent-router
  Scenario: Pre-LLM Intent Router classifies and selects the target route before answering across at least 5 intents
    Given an active table QR token is available
    When the test sends representative messages for 5 distinct intents to the chatbot stream
    Then each message is routed to its expected intent label and flow before answering and saves the routing evidence
