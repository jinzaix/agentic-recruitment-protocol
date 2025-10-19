import express from 'express';
import bodyParser from 'body-parser';
import morgan from 'morgan';
import { nanoid } from 'nanoid';
import fs from 'fs';
import path from 'path';
import Ajv from 'ajv';

const app = express();
app.use(bodyParser.json());
app.use(morgan('dev'));

const PORT = process.env.PORT || 8787;

// Load schemas
const schemasDir = path.resolve(process.cwd(), '../spec/json-schema');
const schemaFiles = ['jobposting.v1.json', 'application.v1.json', 'offer.v1.json', 'consent.v1.json'];
const ajv = new Ajv({ 
  allErrors: true, 
  strict: false, 
  strictSchema: false,
  addUsedSchema: false,
  validateFormats: false
});

const schemas = {};
for (const f of schemaFiles) {
  try {
    const p = path.join(schemasDir, f);
    const j = JSON.parse(fs.readFileSync(p, 'utf8'));
    schemas[f] = j;
    ajv.addSchema(j, j.$id || f);
  } catch (err) {
    console.warn(`Warning: Could not load schema ${f}:`, err.message);
  }
}

// In-memory stores
const jobPostings = [
  { 
    id: 'jp_demo', 
    title: 'Senior Backend Engineer', 
    description: 'We are looking for a senior backend engineer to join our growing team. You will be responsible for designing and implementing scalable microservices.',
    hiringOrganization: {
      id: 'org_demo', 
      name: 'Demo Inc.',
      sameAs: 'https://demo.com',
      logo: 'https://demo.com/logo.png'
    }, 
    employmentType: ['FULL_TIME'], 
    datePosted: new Date().toISOString(),
    jobLocation: [
      {
        jobLocationType: 'ONSITE',
        address: {
          addressLocality: 'San Francisco',
          addressRegion: 'CA',
          addressCountry: 'US'
        }
      }
    ],
    baseSalary: {
      currency: 'USD',
      value: {
        minValue: 120000,
        maxValue: 180000
      },
      unitText: 'YEAR'
    },
    directApply: true,
    requirements: [
      { skill: 'Node.js', level: 'ADVANCED' },
      { skill: 'PostgreSQL', level: 'ADVANCED' }
    ]
  }
];
const applications = {};
const offers = {};

// REST endpoints
app.get('/job_postings', (req, res) => {
  res.json(jobPostings);
});

app.get('/job_postings/:id', (req, res) => {
  const jp = jobPostings.find(j => j.id === req.params.id);
  if (!jp) return res.status(404).json({error: 'Not found'});
  res.json(jp);
});

app.post('/applications', (req, res) => {
  try {
    // Basic validation
    if (!req.body.jobPosting?.id && !req.body.candidate?.id) {
      return res.status(400).json({
        type: 'https://spec.agenticrecruitment.dev/errors/invalid-request',
        title: 'Invalid Request',
        status: 400,
        detail: 'jobPosting.id and candidate.id are required'
      });
    }

    const id = 'app_demo';
    const appObj = {
      id,
      jobPosting: { id: req.body.jobPosting?.id || 'jp_demo' },
      candidate: { id: req.body.candidate?.id || 'cand_demo' },
      state: 'SUBMITTED',
      timeline: [{ event: 'SUBMITTED', at: new Date().toISOString() }],
      attachments: req.body.attachments || []
    };
    applications[id] = appObj;
    res.status(201).json({ id, state: appObj.state, status_url: `/applications/${id}` });
  } catch (error) {
    console.error('Error creating application:', error);
    res.status(500).json({
      type: 'https://spec.agenticrecruitment.dev/errors/internal-server-error',
      title: 'Internal Server Error',
      status: 500,
      detail: 'An error occurred while creating the application'
    });
  }
});

app.get('/applications/:id', (req, res) => {
  const appObj = applications[req.params.id] || null;
  if (!appObj) return res.status(404).json({error: 'Not found'});
  res.json(appObj);
});

app.post('/offers', (req, res) => {
  const id = 'ofr_demo';
  const offer = {
    id,
    applicationId: req.body.applicationId || 'app_demo',
    state: 'SENT',
    terms: req.body.terms || { currency: 'USD', base: 100000 }
  };
  offers[id] = offer;
  res.status(201).json(offer);
});

app.get('/offers/:id', (req, res) => {
  const ofr = offers[req.params.id] || null;
  if (!ofr) return res.status(404).json({error: 'Not found'});
  res.json(ofr);
});

app.post('/offers/:id/actions', (req, res) => {
  const ofr = offers[req.params.id] || null;
  if (!ofr) return res.status(404).json({error: 'Not found'});
  const { action, proposed } = req.body || {};
  if (action === 'COUNTER') {
    ofr.state = 'COUNTERED';
    ofr.terms = { ...(ofr.terms || {}), ...(proposed || {}) };
  } else if (action === 'ACCEPT') {
    ofr.state = 'ACCEPTED';
  } else if (action === 'DECLINE') {
    ofr.state = 'DECLINED';
  }
  res.json(ofr);
});

// MCP-style JSON-RPC endpoint
app.post('/mcp', (req, res) => {
  const { id, method, params } = req.body || {};
  
  // JSON-RPC 2.0 validation
  if (!req.body || typeof req.body !== 'object') {
    return res.status(400).json({
      jsonrpc: '2.0',
      id: null,
      error: { code: -32700, message: 'Parse error' }
    });
  }
  
  if (req.body.jsonrpc !== '2.0') {
    return res.status(400).json({
      jsonrpc: '2.0',
      id: id || null,
      error: { code: -32600, message: 'Invalid Request' }
    });
  }
  
  if (!method) {
    return res.status(400).json({
      jsonrpc: '2.0',
      id: id || null,
      error: { code: -32600, message: 'Invalid Request' }
    });
  }
  
  const send = (result) => res.json({ jsonrpc: '2.0', id, result });
  const sendError = (code, message, data = null) => res.status(400).json({
    jsonrpc: '2.0',
    id,
    error: { code, message, ...(data && { data }) }
  });
  
  // Parameter validation helper
  const validateParams = (requiredFields, params) => {
    if (!params || typeof params !== 'object') {
      throw new Error('Params must be an object');
    }
    
    for (const field of requiredFields) {
      if (!(field in params)) {
        throw new Error(`Missing required parameter: ${field}`);
      }
    }
  };
  
  try {
    switch (method) {
      case 'searchJobs': {
        // Optional parameters, no validation needed
        const query = (params?.query || '').toLowerCase();
        const location = params?.location?.toLowerCase();
        const employmentType = params?.employmentType || [];
        const limit = Math.min(params?.limit || 20, 100);
        const offset = Math.max(params?.offset || 0, 0);
        
        let filtered = jobPostings;
        
        // Filter by query
        if (query) {
          filtered = filtered.filter(j => 
            j.title.toLowerCase().includes(query) ||
            j.description.toLowerCase().includes(query)
          );
        }
        
        // Filter by location
        if (location) {
          filtered = filtered.filter(j => 
            j.jobLocation.some(loc => 
              loc.address?.addressLocality?.toLowerCase().includes(location) ||
              loc.address?.addressRegion?.toLowerCase().includes(location) ||
              loc.address?.addressCountry?.toLowerCase().includes(location)
            )
          );
        }
        
        // Filter by employment type
        if (employmentType.length > 0) {
          filtered = filtered.filter(j => 
            employmentType.some(type => j.employmentType.includes(type))
          );
        }
        
        const paginated = filtered.slice(offset, offset + limit);
        return send({ items: paginated, count: filtered.length });
      }
      
      case 'createApplication': {
        validateParams(['jobPostingId', 'candidateId'], params);
        
        // Validate job posting exists
        const jobPosting = jobPostings.find(j => j.id === params.jobPostingId);
        if (!jobPosting) {
          return sendError(-32602, 'Invalid params', { field: 'jobPostingId', message: 'Job posting not found' });
        }
        
        const newId = 'app_' + nanoid(6);
        const appObj = {
          id: newId,
          jobPosting: { id: params.jobPostingId },
          candidate: { id: params.candidateId },
          state: 'SUBMITTED',
          timeline: [{ event: 'SUBMITTED', at: new Date().toISOString() }],
          attachments: params.attachments || [],
          consentScopes: params.consentScopes || []
        };
        applications[newId] = appObj;
        return send(appObj);
      }
      
      case 'getApplication': {
        validateParams(['applicationId'], params);
        
        const application = applications[params.applicationId];
        if (!application) {
          return sendError(-32602, 'Invalid params', { field: 'applicationId', message: 'Application not found' });
        }
        
        return send(application);
      }
      
      case 'bookInterview': {
        validateParams(['applicationId', 'slot'], params);
        
        // Validate application exists
        const application = applications[params.applicationId];
        if (!application) {
          return sendError(-32602, 'Invalid params', { field: 'applicationId', message: 'Application not found' });
        }
        
        // Validate slot is in the future
        const slotDate = new Date(params.slot);
        if (slotDate <= new Date()) {
          return sendError(-32602, 'Invalid params', { field: 'slot', message: 'Interview slot must be in the future' });
        }
        
        const interviewId = 'int_' + nanoid(6);
        const interview = {
          interviewId,
          slot: params.slot,
          status: 'BOOKED',
          meetingUrl: `https://meet.company.com/interview/${interviewId}`,
          interviewer: 'John Smith (Engineering Manager)',
          timezone: params.timezone || 'UTC',
          notes: params.notes || ''
        };
        
        // Update application state
        application.state = 'INTERVIEW';
        application.timeline.push({ event: 'INTERVIEW_BOOKED', at: new Date().toISOString() });
        
        return send(interview);
      }
      
      case 'createOffer': {
        validateParams(['applicationId', 'terms'], params);
        
        // Validate application exists
        const application = applications[params.applicationId];
        if (!application) {
          return sendError(-32602, 'Invalid params', { field: 'applicationId', message: 'Application not found' });
        }
        
        // Validate terms
        if (!params.terms.currency || !params.terms.base) {
          return sendError(-32602, 'Invalid params', { field: 'terms', message: 'Currency and base salary are required' });
        }
        
        const offerId = 'ofr_' + nanoid(6);
        const offer = {
          id: offerId,
          applicationId: params.applicationId,
          state: 'SENT',
          terms: params.terms,
          createdAt: new Date().toISOString(),
          expiresAt: params.expiresAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString() // 7 days from now
        };
        offers[offerId] = offer;
        
        // Update application state
        application.state = 'OFFER';
        application.timeline.push({ event: 'OFFER_CREATED', at: new Date().toISOString() });
        
        return send(offer);
      }
      
      case 'verifyCredential': {
        validateParams(['vcId'], params);
        
        // Mock credential verification
        const credentialTypes = ['EDUCATION', 'SKILL', 'EXPERIENCE', 'IDENTITY'];
        const credentialType = params.credentialType || 'EDUCATION';
        
        if (!credentialTypes.includes(credentialType)) {
          return sendError(-32602, 'Invalid params', { field: 'credentialType', message: 'Invalid credential type' });
        }
        
        // Mock verification result (90% success rate)
        const isValid = Math.random() > 0.1;
        const result = {
          vcId: params.vcId,
          valid: isValid,
          checkedAt: new Date().toISOString(),
          issuer: isValid ? 'Verified Issuer' : 'Unknown Issuer',
          issuedAt: isValid ? '2023-01-01T00:00:00Z' : null,
          expiresAt: isValid ? '2033-01-01T00:00:00Z' : null,
          details: isValid ? {
            type: credentialType,
            verified: true,
            confidence: 0.95
          } : {
            type: credentialType,
            verified: false,
            reason: 'Credential not found or invalid'
          }
        };
        
        return send(result);
      }
      
      default:
        return sendError(-32601, 'Method not found');
    }
  } catch (error) {
    console.error('MCP Error:', error);
    return sendError(-32602, 'Invalid params', { message: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`ARP mock server listening on http://localhost:${PORT}`);
});
