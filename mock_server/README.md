# ARP Mock Server

A reference implementation of the Agentic Recruitment Protocol (ARP) mock server for development and testing.

## Overview

This mock server provides a complete implementation of the ARP specification, including:

- **REST API Endpoints**: All standard HTTP endpoints for job postings, applications, offers, etc.
- **MCP Procedures**: JSON-RPC 2.0 endpoints for AI agent integration
- **Schema Validation**: JSON Schema validation for request/response data
- **Error Handling**: Comprehensive error responses following ARP standards
- **In-Memory Storage**: Simple storage for development and testing

## Quick Start

### Prerequisites

- Node.js 18 or later
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start the server
npm start
```

The server will start on `http://localhost:8787` by default.

### Environment Variables

- `PORT`: Server port (default: 8787)
- `NODE_ENV`: Environment (development, production)

## API Endpoints

### REST API

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/job_postings` | List job postings |
| GET | `/job_postings/:id` | Get specific job posting |
| POST | `/applications` | Create application |
| GET | `/applications/:id` | Get application |
| POST | `/offers` | Create offer |
| GET | `/offers/:id` | Get offer |
| POST | `/offers/:id/actions` | Take offer action |

### MCP API

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/mcp` | JSON-RPC 2.0 endpoint |

**Available MCP Procedures:**
- `searchJobs` - Search for job postings
- `createApplication` - Create job application
- `bookInterview` - Schedule interview
- `verifyCredential` - Verify candidate credentials

## Usage Examples

### REST API Examples

```bash
# List job postings
curl http://localhost:8787/job_postings

# Create application
curl -X POST http://localhost:8787/applications \
  -H "Content-Type: application/json" \
  -d '{
    "jobPosting": {"id": "jp_demo"},
    "candidate": {"id": "cand_demo"},
    "consentScopes": ["SHARE_RESUME", "SHARE_CONTACT"]
  }'

# Create offer
curl -X POST http://localhost:8787/offers \
  -H "Content-Type: application/json" \
  -d '{
    "applicationId": "app_demo",
    "terms": {
      "currency": "USD",
      "base": 120000,
      "benefits": ["Health", "Dental"]
    }
  }'
```

### MCP API Examples

```bash
# Search jobs
curl -X POST http://localhost:8787/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "searchJobs",
    "params": {"query": "backend engineer"}
  }'

# Create application
curl -X POST http://localhost:8787/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "createApplication",
    "params": {
      "jobPostingId": "jp_demo",
      "candidateId": "cand_demo"
    }
  }'
```

## Data Models

The mock server implements the following data models:

- **JobPosting**: Job posting information
- **Application**: Job application with timeline
- **Offer**: Job offer with terms and negotiation
- **Consent**: Candidate consent for data sharing

## Error Handling

The server returns standardized error responses:

```json
{
  "type": "https://spec.agenticrecruitment.dev/errors/invalid-request",
  "title": "Invalid Request",
  "status": 400,
  "detail": "jobPosting.id is required"
}
```

## Development

### Project Structure

```
mock_server/
├── server.js          # Main server file
├── package.json       # Dependencies and scripts
├── README.md          # This file
└── node_modules/      # Dependencies
```

### Scripts

- `npm start` - Start the server
- `npm run dev` - Start in development mode
- `npm test` - Run tests (if implemented)

### Adding New Endpoints

1. Add the route handler in `server.js`
2. Implement validation using the loaded schemas
3. Add error handling
4. Update this documentation

### Schema Validation

The server loads JSON schemas from `../spec/json-schema/` and validates requests against them. Schema validation is currently simplified but can be enhanced.

## Testing

### Manual Testing

Use the provided examples in `../examples/` to test the endpoints:

```bash
# Test REST examples
curl -X POST http://localhost:8787/applications \
  -H "Content-Type: application/json" \
  -d @../examples/rest/create-application.json

# Test MCP examples
curl -X POST http://localhost:8787/mcp \
  -H "Content-Type: application/json" \
  -d @../examples/mcp/searchJobs.json
```

### Automated Testing

The server is tested via GitHub Actions workflow that:
- Validates OpenAPI specifications
- Tests all endpoints with example data
- Verifies error handling
- Checks response formats

## Limitations

This is a **mock server** for development and testing only:

- **In-Memory Storage**: Data is not persisted between restarts
- **Simplified Validation**: Basic validation only
- **No Authentication**: No real security implementation
- **No Rate Limiting**: No request throttling
- **Single Tenant**: No multi-tenant support

## Production Considerations

For production use, consider:

- **Database Integration**: Replace in-memory storage
- **Authentication**: Implement OAuth 2.0 or similar
- **Rate Limiting**: Add request throttling
- **Logging**: Implement structured logging
- **Monitoring**: Add health checks and metrics
- **Security**: Implement proper security measures

## Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Use different port
   PORT=8788 npm start
   ```

2. **Schema Loading Errors**
   - Check that `../spec/json-schema/` exists
   - Verify JSON schema files are valid

3. **CORS Issues**
   - Add CORS middleware if needed for browser testing

### Debug Mode

Enable debug logging:

```bash
DEBUG=arp:* npm start
```

## Contributing

See the main project [CONTRIBUTING.md](../CONTRIBUTING.md) for guidelines.

## License

Licensed under the Apache 2.0 License. See [LICENSE](../LICENSE) for details.
