# ARP Events (v0.1)

Example event types:
- ApplicationCreated
- ApplicationUpdated
- AssessmentRequested
- InterviewScheduled
- OfferCreated
- OfferAccepted
- ContractSigned

Delivery: HTTPS webhooks with signed payloads (HMAC/Ed25519), idempotent by event.id.
