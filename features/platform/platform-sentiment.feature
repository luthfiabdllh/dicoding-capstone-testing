@platform @sentiment
Feature: Platform Admin Cross-Tenant Sentiment Monitoring and S3 Model Reload
  The Platform Admin monitors aggregate sentiment KPIs, period filters,
  zero-PII tenant drill-downs, and S3 model hot-reloading.

  @p0
  Scenario: Platform Admin views cross-tenant sentiment overview and tenant drill-down without PII
    Given the platform admin is logged into the platform console
    When the platform admin opens the platform sentiment page
    Then the platform admin sees the active sentiment model status and KPI summary
    And the platform admin sees aggregated tenant rows without raw customer comments
    When the platform admin opens the first tenant sentiment detail page
    Then the platform admin sees rating distribution and model version breakdown

  @p1 @platform-sentiment-filter
  Scenario: Platform Admin switches sentiment overview across all period ranges
    Given the platform admin is logged into the platform console
    When the platform admin opens the platform sentiment page
    And the platform admin switches sentiment period across "7 Hari", "30 Hari", "90 Hari", and "1 Tahun"
    Then the platform admin sees the active sentiment model status and KPI summary

  @p1
  Scenario: Platform Admin triggers sentiment model reload from S3
    Given the platform admin is logged into the platform console
    When the platform admin opens the platform sentiment page
    And the platform admin clicks the reload model S3 button
    Then the platform admin receives feedback for the model reload request
