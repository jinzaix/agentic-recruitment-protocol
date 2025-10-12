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
const ajv = new Ajv({ allErrors: true, strict: false, strictSchema: false });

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
  { id: 'jp_demo', title: 'Senior Backend Engineer', organization: {id:'org_demo', name:'Demo Inc.'}, employmentType: ['FULL_TIME'], postedAt: new Date().toISOString() }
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
  const send = (result) => res.json({ jsonrpc: '2.0', id, result });
  switch (method) {
    case 'searchJobs': {
      const q = (params?.query || '').toLowerCase();
      const filtered = jobPostings.filter(j => j.title.toLowerCase().includes(q));
      return send({ items: filtered, count: filtered.length });
    }
    case 'createApplication': {
      const newId = 'app_' + nanoid(6);
      const appObj = {
        id: newId,
        jobPosting: { id: params?.jobPostingId || 'jp_demo' },
        candidate: { id: params?.candidateId || 'cand_demo' },
        state: 'SUBMITTED',
        timeline: [{ event: 'SUBMITTED', at: new Date().toISOString() }]
      };
      applications[newId] = appObj;
      return send(appObj);
    }
    case 'bookInterview': {
      return send({ interviewId: 'int_' + nanoid(6), slot: params?.slot, status: 'BOOKED' });
    }
    case 'verifyCredential': {
      // Mock: always valid
      return send({ vcId: params?.vcId, valid: true, checkedAt: new Date().toISOString() });
    }
    default:
      return res.status(400).json({ jsonrpc: '2.0', id, error: { code: -32601, message: 'Method not found' } });
  }
});

app.listen(PORT, () => {
  console.log(`ARP mock server listening on http://localhost:${PORT}`);
});
