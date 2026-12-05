@smoke @p0
Feature: Service Health and Multi-Surface Routing

  Scenario: Backend and AI services report healthy status
    When the test checks the backend and AI health endpoints
    Then the backend database integration is up
    And the AI service reports chatbot enabled and sentiment model ready

  Scenario: Multi-surface hostnames route to the right landing surfaces
    When an anonymous visitor opens the public, tenant, and platform surfaces
    Then each surface renders its expected entry page

  @tenancy
  Scenario: Host context API resolves public, tenant, and platform surfaces and rejects unknown hosts with HTTP 404
    When a client queries "/api/v1/public/host-context" across public, tenant, platform, and unknown hosts
    Then the host context responses match "public", "tenant", "platform", and HTTP 404 "UNKNOWN_FRONTEND_HOST"
