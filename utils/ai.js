const GROQ_API_URL = CONFIG.GROQ_API_URL;

function extractJSON(text) {
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```(json|JSON)?\s*/gm, '').replace(/\s*```$/gm, '');
  cleaned = cleaned.replace(/^[^{]*({)/, '$1').replace(/(})[^}]*$/, '$1');
  try { return JSON.parse(cleaned); } catch (e) {}
  const m = cleaned.match(/\{[\s\S]*\}/);
  if (m) { try { return JSON.parse(m[0]); } catch (e) {} }
  throw new Error('Could not parse JSON from AI response');
}

function normalizeLabel(label) {
  return (label || '')
    .toLowerCase()
    .replace(/[*_#]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*\|\s*/g, ' ')
    .replace(/\s*-\s*/g, ' ')
    .replace(/[()]/g, '')
    .replace(/['']/g, "'")
    .replace(/[^a-z0-9 '/]/g, '')
    .trim();
}

function matchFieldToLocalSchema(field, profile) {
  const label = normalizeLabel(field.label || field.name || field.placeholder || '');
  if (!label) return null;

  for (const [key, schema] of Object.entries(FIELD_SCHEMA)) {
    for (const alias of schema.aliases) {
      if (normalizeLabel(alias) === label) {
        return { key, value: resolveProfileValue(key, schema, profile) };
      }
    }
  }

  for (const [key, schema] of Object.entries(FIELD_SCHEMA)) {
    for (const alias of schema.aliases) {
      const normAlias = normalizeLabel(alias);
      if (label.includes(normAlias) || normAlias.includes(label)) {
        return { key, value: resolveProfileValue(key, schema, profile) };
      }
    }
  }

  return null;
}

function resolveProfileValue(key, schema, profile) {
  if (!profile) return undefined;
  const p = profile;

  const flat = {
    firstName: p.personal?.firstName || p.personal?.fullName?.split(' ')[0] || '',
    middleName: p.personal?.middleName || '',
    lastName: p.personal?.lastName || p.personal?.fullName?.split(' ').slice(1).join(' ') || '',
    preferredName: p.personal?.preferredName || '',
    email: p.personal?.email || '',
    phone: p.personal?.phone || '',
    countryCode: p.personal?.countryCode || '',
    currentLocation: p.personal?.location || p.personal?.currentLocation || '',
    city: p.personal?.city || p.personal?.location || '',
    state: p.personal?.state || '',
    country: p.personal?.country || '',
    zipCode: p.personal?.zipCode || '',
    nationality: p.personal?.nationality || p.nationality || '',
    currentAddress: p.personal?.address || p.personal?.currentAddress || '',
    linkedInUrl: p.personal?.linkedin || p.personal?.linkedInUrl || '',
    githubUrl: p.personal?.github || p.personal?.githubUrl || '',
    portfolioUrl: p.personal?.portfolio || p.personal?.portfolioUrl || '',
    personalWebsite: p.personal?.website || p.personal?.personalWebsite || '',
    leetcodeProfile: p.personal?.leetcodeProfile || '',
    codeforcesProfile: p.personal?.codeforcesProfile || '',
    hackerrankProfile: p.personal?.hackerrankProfile || '',
    stackoverflowProfile: p.personal?.stackoverflowProfile || '',
    kaggleProfile: p.personal?.kaggleProfile || '',
    dateOfBirth: p.personal?.dateOfBirth || p.dateOfBirth || '',
    gender: p.personal?.gender || p.gender || '',
    pronouns: p.personal?.pronouns || '',
    veteranStatus: p.personal?.veteranStatus || '',
    disabilityStatus: p.personal?.disabilityStatus || '',
    ethnicityRace: p.personal?.ethnicityRace || '',

    linkedin: p.personal?.linkedin || p.personal?.linkedInUrl || '',
    github: p.personal?.github || p.personal?.githubUrl || '',
    portfolio: p.personal?.portfolio || p.personal?.portfolioUrl || '',
    medium: p.personal?.medium || '',
    devto: p.personal?.devto || '',
    twitter: p.personal?.twitter || '',
    youtube: p.personal?.youtube || '',

    university: p.education?.[0]?.institution || p.education?.[0]?.school || '',
    degree: p.education?.[0]?.degree || '',
    branch: p.education?.[0]?.branch || p.education?.[0]?.major || '',
    minor: p.education?.[0]?.minor || '',
    cgpa: p.education?.[0]?.cgpa || p.education?.[0]?.gpa || '',
    gpaScale: p.education?.[0]?.gpaScale || '',
    educationStartDate: p.education?.[0]?.startDate || '',
    educationEndDate: p.education?.[0]?.endDate || p.education?.[0]?.year || '',
    graduationDate: p.education?.[0]?.graduationDate || p.education?.[0]?.year || '',
    currentStudent: p.education?.[0]?.currentStudent || '',
    educationLevel: p.education?.[0]?.educationLevel || '',
    coursework: p.education?.[0]?.coursework || '',
    honors: p.education?.[0]?.honors || '',
    achievements: p.education?.[0]?.achievements || '',

    currentCompany: p.experience?.[0]?.company || '',
    previousCompany: p.experience?.[1]?.company || '',
    jobTitle: p.experience?.[0]?.role || p.experience?.[0]?.title || '',
    employmentType: p.experience?.[0]?.employmentType || '',
    experienceStartDate: p.experience?.[0]?.startDate || '',
    experienceEndDate: p.experience?.[0]?.endDate || '',
    currentlyWorking: p.experience?.[0]?.currentlyWorking || '',
    responsibilities: (p.experience?.[0]?.highlights || []).join('. ') || '',
    technologiesUsed: p.experience?.[0]?.technologiesUsed || '',
    teamSize: p.experience?.[0]?.teamSize || '',
    manager: p.experience?.[0]?.manager || '',
    experienceLocation: p.experience?.[0]?.location || '',
    companyWebsite: p.experience?.[0]?.companyWebsite || '',

    programmingLanguages: Array.isArray(p.skills) ? p.skills.join(', ') : (p.skills || ''),
    frameworks: p.skillsDetailed?.frameworks || '',
    libraries: p.skillsDetailed?.libraries || '',
    databases: p.skillsDetailed?.databases || '',
    cloudPlatforms: p.skillsDetailed?.cloudPlatforms || '',
    devOpsTools: p.skillsDetailed?.devOpsTools || '',
    operatingSystems: p.skillsDetailed?.operatingSystems || '',
    versionControl: p.skillsDetailed?.versionControl || '',
    aiMlSkills: p.skillsDetailed?.aiMlSkills || '',
    networkingSkills: p.skillsDetailed?.networking || '',
    testingSkills: p.skillsDetailed?.testing || '',
    mobileDevelopment: p.skillsDetailed?.mobile || '',
    dataEngineering: p.skillsDetailed?.dataEngineering || '',
    dataScience: p.skillsDetailed?.dataScience || '',
    softSkills: p.skillsDetailed?.softSkills || '',
    spokenLanguages: p.languages || p.personal?.spokenLanguages || '',

    noticePeriod: p.noticePeriod || '',
    currentCtc: p.currentCTC || '',
    expectedCtc: p.expectedCTC || '',

    totalExperience: p.totalExperience || '',
    relevantExperience: p.relevantExperience || '',

    availableImmediately: p.availableImmediately || '',
    timezone: p.timezone || '',
  };

  if (flat[key] !== undefined && flat[key] !== '') return String(flat[key]);

  if (p.personal?.[key]) return String(p.personal[key]);
  if (p[key]) return String(p[key]);
  if (p.customFields?.[key]) return String(p.customFields[key]);

  return undefined;
}

function buildLocalMapping(fields, profile) {
  const localMapping = {};
  const unmatchedFields = [];

  for (const field of fields) {
    const match = matchFieldToLocalSchema(field, profile);
    if (match && match.value !== undefined && match.value !== '') {
      localMapping[field.selector] = match.value;
    } else {
      unmatchedFields.push(field);
    }
  }

  return { localMapping, unmatchedFields };
}

const FORM_FILL_SYSTEM_PROMPT = `You are an AI form-filling assistant for job applications.
You receive form fields that could NOT be automatically matched from the candidate's profile.
Your job is to fill in values for these remaining fields.

CRITICAL RULES:
- Use the EXACT "selector" value from each field as the key — do NOT change or rewrite selectors
- For radio buttons, the selector is like 'input[type="radio"][name="field_name"]'. Return the exact VALUE from the options list
- For select/dropdown fields, return the exact VALUE from the options list

FILLING STRATEGY:
- If a field label asks for a specific number (e.g. "Years of experience in X"), calculate from work history
- If a field asks "Are you..." or "Have you..." → return "yes" or "no" based on profile
- If a field is a text area asking "Why..." or "Describe..." → write 2-3 sentences using the candidate's experience
- If a field asks for a salary/CTC → use their current/expected CTC
- If a field asks for a notice period → use their stated notice period
- For file upload fields → return null
- For fields you truly cannot determine → return null

Return ONLY valid JSON: { "selector": "value" }`;

const COVER_LETTER_SYSTEM_PROMPT = `You are a professional cover letter writer.
Write a tailored, compelling cover letter for a job application.

Guidelines:
- Professional but personable tone
- Reference specific skills and experiences from the candidate's profile
- Tailor to the company and position
- Keep it concise (3-4 paragraphs)
- Include a strong opening, relevant experience highlights, why this company, and a call to action
- Do not use generic templates — make it feel personal
- Format with proper paragraphs and spacing
- Return ONLY the cover letter text, no explanation`;

const FALLBACK_MODELS = [
  'llama-3.1-8b-instant',
  'llama-3.3-70b-versatile',
  'gemma2-9b-it',
  'mixtral-8x7b-32768',
  'meta-llama/llama-4-scout-17b-16e-instruct',
];

async function callGroqAPI(apiKey, systemPrompt, userMessage, temperature = 0.3, maxTokens = 2000) {
  const key = apiKey || CONFIG.GROQ_API_KEY;
  if (!key) throw new Error('API key not configured. Set it in extension settings.');

  let lastError = null;

  for (const model of FALLBACK_MODELS) {
    try {
      const response = await fetch(CONFIG.GROQ_API_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userMessage },
          ],
          temperature,
          max_tokens: maxTokens,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        const errMsg = err.error?.message || `HTTP ${response.status}`;

        if (response.status === 429 || errMsg.includes('rate') || errMsg.includes('Limit')) {
          console.warn(`[Auto-Apply] ${model} rate limited, trying next model...`);
          lastError = errMsg;
          continue;
        }

        throw new Error(errMsg);
      }

      const data = await response.json();
      console.log(`[Auto-Apply] Using model: ${model}`);
      return data.choices[0].message.content;
    } catch (err) {
      if (err.message.includes('429') || err.message.includes('rate') || err.message.includes('Limit')) {
        lastError = err.message;
        continue;
      }
      throw err;
    }
  }

  throw new Error(`All models rate limited. Try again later. Last error: ${lastError}`);
}

async function mapFormFields(apiKey, fields, profileContext, profile) {
  const { localMapping, unmatchedFields } = buildLocalMapping(fields, profile);
  console.log(`[Auto-Apply] Local matches: ${Object.keys(localMapping).length}, Unmatched: ${unmatchedFields.length}`);

  if (unmatchedFields.length === 0) {
    return localMapping;
  }

  const fieldList = unmatchedFields
    .map(
      (f, i) => {
        let line = `[${i}] selector: "${f.selector}" | label: "${f.label}" | type: "${f.type}" | required: ${f.isRequired || false}`;
        if (f.placeholder) line += ` | placeholder: "${f.placeholder}"`;
        if (f.options && f.options.length > 0) {
          line += ` | options: ${JSON.stringify(f.options)}`;
        }
        return line;
      }
    )
    .join('\n');

  const userMessage = `CANDIDATE PROFILE:\n${profileContext}\n\nFORM FIELDS (only these need AI mapping — rest are already matched locally):\n${fieldList}\n\nReturn the JSON mapping for these remaining fields:`;

  const response = await callGroqAPI(apiKey, FORM_FILL_SYSTEM_PROMPT, userMessage, 0.1, 4000);

  try {
    const aiMapping = extractJSON(response);
    return { ...localMapping, ...aiMapping };
  } catch (e) {
    console.error('Failed to parse AI response:', response);
    return localMapping;
  }
}

async function generateCoverLetter(apiKey, profileContext, companyName, jobTitle) {
  const userMessage = `CANDIDATE PROFILE:\n${profileContext}\n\nWrite a cover letter for:\nCompany: ${companyName}\nPosition: ${jobTitle || 'the advertised position'}`;

  return callGroqAPI(apiKey, COVER_LETTER_SYSTEM_PROMPT, userMessage, 0.7, 1500);
}

async function extractProfileFromResume(apiKey, resumeText) {
  const systemPrompt = `You are a resume parser. Extract structured data from the resume text and return a JSON object.

Return ONLY valid JSON with this structure:
{
  "personal": { "firstName": "", "middleName": "", "lastName": "", "email": "", "phone": "", "location": "", "city": "", "state": "", "country": "", "zipCode": "", "linkedin": "", "github": "", "portfolio": "", "nationality": "" },
  "education": [{ "institution": "", "degree": "", "branch": "", "cgpa": "", "gpaScale": "", "startDate": "", "endDate": "" }],
  "experience": [{ "company": "", "role": "", "startDate": "", "endDate": "", "highlights": [""], "technologiesUsed": "", "teamSize": "" }],
  "skills": [""],
  "skillsDetailed": { "frameworks": "", "databases": "", "cloudPlatforms": "", "devOpsTools": "" },
  "projects": [{ "name": "", "description": "", "tech": [""], "githubUrl": "", "liveUrl": "" }],
  "certifications": [{ "name": "", "issuingOrg": "", "credentialId": "", "issueDate": "" }],
  "languages": [""],
  "noticePeriod": "",
  "currentCTC": "",
  "expectedCTC": "",
  "totalExperience": ""
}

Rules:
- Extract what you can, leave fields empty if not found
- For noticePeriod: if resume mentions "serving notice" or "immediately available" or a duration, capture it
- For currentCTC/expectedCTC: if resume mentions salary, capture it as-is
- Return ONLY the JSON, no explanation`;

  const response = await callGroqAPI(apiKey, systemPrompt, resumeText, 0.1, 3000);

  try {
    return extractJSON(response);
  } catch (e) {
    console.error('Failed to parse resume extraction:', response);
    throw new Error('Could not parse resume. Please fill in details manually.');
  }
}
