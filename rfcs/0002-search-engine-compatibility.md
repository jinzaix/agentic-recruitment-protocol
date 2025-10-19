# RFC 0002: Search Engine Structured Data Compatibility

**Status**: Draft  
**Created**: 2025-01-27  
**Authors**: ARP Maintainers  

## Summary

This RFC proposes adopting Schema.org property naming conventions directly in the ARP JobPosting schema to enable compatibility with search engine structured data requirements. This change improves SEO discoverability and enables job postings to appear in search engine results and job aggregation platforms.

## Motivation

### Current State
The ARP JobPosting schema uses custom property names that don't align with Schema.org standards:
- `postedAt` instead of `datePosted`
- `organization` instead of `hiringOrganization`
- `locations` instead of `jobLocation`
- `compensation` instead of `baseSalary`

### Problems
1. **SEO Limitations**: Job postings using ARP schemas cannot be indexed by search engines
2. **Discoverability**: Reduced visibility in search results limits candidate reach
3. **Standard Misalignment**: Custom naming creates friction for developers familiar with Schema.org
4. **Integration Complexity**: Requires mapping layers for search engine compatibility

### Benefits of Schema.org Alignment
1. **Search Engine Integration**: Direct compatibility with search engine structured data requirements
2. **Improved SEO**: Better search engine visibility and rich snippets
3. **Developer Experience**: Familiar naming conventions reduce learning curve
4. **Industry Standard**: Aligns with widely adopted Schema.org vocabulary
5. **Future-Proof**: Compatible with various search engines and job aggregators

## Design Decisions

### 1. Direct Schema.org Adoption
**Decision**: Adopt Schema.org property names directly in the ARP schema rather than maintaining separate schemas or mapping layers.

**Rationale**: 
- Simplifies implementation and reduces complexity
- Ensures consistent naming across the protocol
- Eliminates the need for transformation layers
- Follows the pattern established by Agentic Commerce Protocol

### 2. Breaking Change Approach
**Decision**: Make this a breaking change with clear migration path rather than maintaining backward compatibility.

**Rationale**:
- Cleaner long-term architecture
- Forces proper migration and testing
- Reduces technical debt
- Aligns with ARP's early stage (v0.1.0)

### 3. Preserved ARP-Specific Fields
**Decision**: Keep ARP-specific fields (`id`, `requirements`, `extensions`) alongside Schema.org fields.

**Rationale**:
- Maintains ARP's unique value proposition
- Enables advanced matching and AI agent functionality
- Provides extension points for custom functionality
- Balances standardization with protocol-specific needs

## Detailed Design

### Property Mapping

| Old ARP Property | New Schema.org Property | Type | Required | Description |
|------------------|-------------------------|------|----------|-------------|
| `postedAt` | `datePosted` | string (date-time) | Yes | When the job was posted |
| `organization` | `hiringOrganization` | object | Yes | The hiring organization |
| `locations` | `jobLocation` | array | Yes | Job location(s) |
| `compensation` | `baseSalary` | object | No | Salary information |
| - | `description` | string | Yes | Job description (new) |
| - | `directApply` | boolean | No | Direct application flag (new) |
| - | `applicantLocationRequirements` | object | No | Geographic restrictions (new) |

### New Required Fields

#### `description`
- **Type**: string
- **Required**: Yes
- **Purpose**: Job description text required by search engines
- **Validation**: Minimum 1 character

#### `hiringOrganization` (renamed from `organization`)
- **Type**: object
- **Required**: Yes
- **Properties**:
  - `id`: ARP-specific identifier (preserved)
  - `name`: Organization name (required)
  - `sameAs`: Organization homepage URL (optional)
  - `logo`: Organization logo URL (optional)

#### `jobLocation` (renamed from `locations`)
- **Type**: array of objects
- **Required**: Yes
- **Properties**:
  - `jobLocationType`: "TELECOMMUTE", "ONSITE", or "HYBRID"
  - `address`: PostalAddress object (optional for TELECOMMUTE)
    - `streetAddress`, `addressLocality`, `addressRegion`, `postalCode`, `addressCountry`

### New Optional Fields

#### `baseSalary` (renamed from `compensation`)
- **Type**: object
- **Required**: No
- **Properties**:
  - `currency`: ISO 4217 currency code
  - `value`: Number or range object with `minValue`/`maxValue`
  - `unitText`: "HOUR", "WEEK", "MONTH", or "YEAR"

#### `applicantLocationRequirements`
- **Type**: object
- **Required**: No
- **Purpose**: Geographic restrictions for remote jobs
- **Properties**:
  - `allowedLocations`: Array of country/region restrictions

#### `directApply`
- **Type**: boolean
- **Required**: No
- **Purpose**: Indicates if users can apply directly

### Employment Type Updates
Updated `employmentType` enum to include all Schema.org values:
- `FULL_TIME`, `PART_TIME`, `CONTRACTOR`, `TEMPORARY`, `INTERN`, `VOLUNTEER`, `PER_DIEM`, `OTHER`

## Migration Guide

### For Job Posting Creators
1. **Update property names**:
   ```json
   // Before
   {
     "postedAt": "2025-01-27T10:00:00Z",
     "organization": { "id": "org_1", "name": "Acme Corp" },
     "locations": [{ "type": "ONSITE", "city": "San Francisco" }]
   }
   
   // After
   {
     "datePosted": "2025-01-27T10:00:00Z",
     "hiringOrganization": { 
       "id": "org_1", 
       "name": "Acme Corp",
       "sameAs": "https://acme.com"
     },
     "jobLocation": [{ 
       "jobLocationType": "ONSITE",
       "address": {
         "addressLocality": "San Francisco",
         "addressCountry": "US"
       }
     }]
   }
   ```

2. **Add required fields**:
   - Add `description` field with job description text
   - Ensure `jobLocation` array has at least one location

3. **Update employment types**:
   - `CONTRACT` → `CONTRACTOR`
   - Add new types as needed: `VOLUNTEER`, `PER_DIEM`, `OTHER`

### For API Consumers
1. **Update field references** in all API calls
2. **Handle new required fields** in validation
3. **Update UI components** to display new field names
4. **Test with search engine Rich Results Test** to verify compatibility

### For Search Engine Integration
1. **Validate structured data** using search engine Rich Results Test tools
2. **Submit job posting URLs** to search engines using their respective APIs
3. **Monitor search console** for structured data errors
4. **Implement proper canonical URLs** for job postings

## Implementation Plan

### Phase 1: Schema Updates
- [x] Update `spec/json-schema/jobposting.v1.json`
- [ ] Update OpenAPI specification
- [ ] Create migration examples

### Phase 2: Documentation
- [x] Create this RFC document
- [ ] Update README with search engine compatibility
- [ ] Update changelog with breaking changes

### Phase 3: Examples
- [ ] Create search engine-compatible job posting examples
- [ ] Update existing examples with new property names
- [ ] Add remote job posting example

### Phase 4: Testing
- [ ] Validate examples with search engine Rich Results Test
- [ ] Test with mock server
- [ ] Update integration tests

## Backward Compatibility

This is a **breaking change**. The following properties are renamed:
- `postedAt` → `datePosted`
- `organization` → `hiringOrganization`
- `locations` → `jobLocation`
- `compensation` → `baseSalary`

## Security Considerations

- **URL Validation**: Ensure `sameAs` and `logo` URLs are properly validated
- **Content Sanitization**: Job descriptions should be sanitized for XSS prevention
- **Rate Limiting**: Consider rate limiting for job posting creation to prevent spam

## Privacy Considerations

- **Location Data**: `applicantLocationRequirements` may contain sensitive geographic data
- **Organization Data**: `hiringOrganization` URLs should be verified for legitimacy
- **Data Retention**: Consider job posting expiration and cleanup policies

## References

- [Schema.org JobPosting](https://schema.org/JobPosting)
- [Schema.org JobPosting](https://schema.org/JobPosting)
- [Schema.org Organization](https://schema.org/Organization)
- [Schema.org PostalAddress](https://schema.org/PostalAddress)
- [Schema.org MonetaryAmount](https://schema.org/MonetaryAmount)

## Alternatives Considered

### 1. Dual Schema Approach
Maintain both ARP and Schema.org schemas with transformation layer.

**Rejected**: Adds complexity and potential for inconsistencies.

### 2. Mapping Layer
Keep ARP schema, add transformation to Schema.org format.

**Rejected**: Requires additional infrastructure and maintenance overhead.

### 3. Gradual Migration
Support both old and new property names during transition.

**Rejected**: Creates confusion and technical debt.

## Conclusion

Adopting Schema.org property naming conventions directly in the ARP JobPosting schema provides significant benefits for SEO, discoverability, and developer experience. While this is a breaking change, the clear migration path and long-term benefits justify the transition.

The proposed design maintains ARP's unique value proposition while enabling broad compatibility with search engines and other structured data consumers.
