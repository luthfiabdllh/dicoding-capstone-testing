@smoke @p0
Feature: Service Health and Multi-Surface Routing

  Scenario: Backend and AI services report healthy status
    When the test checks the backend and AI health endpoints
    Then the backend database integration is up
    And the AI service reports chatbot enabled and sentiment model ready

  Scenario: Multi-surface hostnames route to the right landing surfaces
    When an anonymous visitor opens the public, tenant, and platform surfaces
    Then each surface renders its expected entry page
