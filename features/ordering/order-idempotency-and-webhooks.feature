@ordering @idempotency @webhooks
Feature: Order Idempotency, Public QRIS Checkout, and Payment Webhooks
  Public order creation must enforce Idempotency-Key replay and conflict detection,
  handle QRIS configuration deterministically, and protect payment webhook endpoints.

  @p0 @idempotency
  Scenario: Public order creation without Idempotency-Key is rejected with HTTP 400
    Given an active table QR token is available
    When a client posts a public order without an Idempotency-Key header
    Then the ordering API rejects the request with HTTP status 400

  @p0 @idempotency
  Scenario: Replaying an identical public order with the same Idempotency-Key returns X-Idempotent-Replay and rejects payload tampering with HTTP 409
    Given an active table QR token is available
    When a client creates a public cash order with a fresh Idempotency-Key and replays the exact same payload
    Then the replay response returns the same order ID with header "x-idempotent-replay" set to "true"
    When the client reuses that same Idempotency-Key with a modified customer name
    Then the ordering API rejects the request with HTTP status 409 and error code "IDEMPOTENCY_KEY_REUSED"

  @p1 @qris
  Scenario: Public QRIS order creation returns QRIS instructions or graceful QRIS_UNAVAILABLE based on local config
    Given an active table QR token is available
    When a client requests a public QRIS order for the active table
    Then the QRIS order response either succeeds with QRIS instructions or returns 503 "QRIS_UNAVAILABLE"

  @p0 @webhooks @security
  Scenario: Unknown webhook provider is rejected with HTTP 404
    When an external caller posts to "/api/v1/webhooks/unknown-gateway"
    Then the ordering API rejects the request with HTTP status 404

  @p0 @webhooks @security
  Scenario: Midtrans webhook rejects malformed payload and rejects cash order payment mismatch with HTTP 400
    Given an active table QR token is available
    When an external caller posts a malformed Midtrans webhook payload
    Then the ordering API rejects the request with HTTP status 400
    When a client creates a pending cash order and posts a forged Midtrans webhook for that order ID
    Then the ordering API rejects the request with HTTP status 400 and error code "MIDTRANS_PAYMENT_MISMATCH"
