# ARP HTTP API (v0.1)

Base URL: implementation-defined.

## Endpoints (MVP)

- GET /job_postings
- GET /job_postings/{id}
- POST /applications
- GET /applications/{id}
- PATCH /applications/{id}
- GET /interviews/availability
- POST /interviews/book
- POST /offers
- GET /offers/{id}
- POST /offers/{id}/actions
- POST /contracts
- POST /consents

### Conventions
- Content-Type: application/json
- Versioning via Accept: application/vnd.arp.v1+json
- Idempotency-Key for POST/PATCH
- problem+json for errors
