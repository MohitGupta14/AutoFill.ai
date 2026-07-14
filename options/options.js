document.addEventListener('DOMContentLoaded', () => {
  const tabs = document.querySelectorAll('.tab');
  const panels = document.querySelectorAll('.tab-panel');
  const saveStatus = document.getElementById('save-status');
  const saveBtn = document.getElementById('btn-save');

  let profile = {};
  let settings = {};

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'));
      panels.forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById(`tab-${tab.dataset.tab}`).classList.add('active');
    });
  });

  async function loadProfile() {
    try {
      const response = await chrome.runtime.sendMessage({ type: 'GET_PROFILE' });
      if (response.success) {
        profile = response.profile;
        populateForm();
      }
    } catch (err) {
      console.error('Failed to load profile:', err);
    }
    chrome.storage.local.get('settings', (result) => {
      if (result.settings) {
        settings = { ...settings, ...result.settings };
        populateSettings();
      }
    });
  }

  function populateForm() {
    const p = profile.personal || {};

    setVal('firstName', p.firstName || p.fullName?.split(' ')[0]);
    setVal('middleName', p.middleName);
    setVal('lastName', p.lastName || p.fullName?.split(' ').slice(1).join(' '));
    setVal('preferredName', p.preferredName);
    setVal('email', p.email);
    setVal('phone', p.phone);
    setVal('countryCode', p.countryCode);
    setVal('currentLocation', p.location || p.currentLocation);
    setVal('city', p.city);
    setVal('state', p.state);
    setVal('country', p.country);
    setVal('zipCode', p.zipCode);
    setVal('currentAddress', p.address || p.currentAddress);
    setVal('nationality', p.nationality);
    setVal('dateOfBirth', p.dateOfBirth);
    setVal('gender', p.gender);
    setVal('pronouns', p.pronouns);
    setVal('veteranStatus', p.veteranStatus);
    setVal('disabilityStatus', p.disabilityStatus);
    setVal('ethnicityRace', p.ethnicityRace);
    setVal('summary', profile.summary);
    setVal('resume-text', profile.resume);

    setVal('linkedinUrl', p.linkedin || p.linkedInUrl);
    setVal('githubUrl', p.github || p.githubUrl);
    setVal('portfolioUrl', p.portfolio || p.portfolioUrl);
    setVal('personalWebsite', p.personalWebsite || p.website);
    setVal('leetcodeProfile', p.leetcodeProfile);
    setVal('codeforcesProfile', p.codeforcesProfile);
    setVal('hackerrankProfile', p.hackerrankProfile);
    setVal('stackoverflowProfile', p.stackoverflowProfile);
    setVal('kaggleProfile', p.kaggleProfile);
    setVal('medium', p.medium);
    setVal('devto', p.devto);
    setVal('twitter', p.twitter);
    setVal('youtube', p.youtube);

    setVal('noticePeriod', profile.noticePeriod);
    setVal('currentCTC', profile.currentCTC);
    setVal('expectedCTC', profile.expectedCTC);
    setVal('totalExperience', profile.totalExperience);
    setVal('relevantExperience', profile.relevantExperience);
    setVal('timezone', profile.timezone);
    setVal('languagesSpoken', Array.isArray(p.spokenLanguages) ? p.spokenLanguages.join(', ') : p.spokenLanguages);

    setVal('citizenship', p.citizenship);
    setVal('workAuthCountry', p.workAuthCountry);
    setVal('authorizedToWork', p.authorizedToWork);
    setVal('requireSponsorship', p.requireSponsorship);
    setVal('visaType', p.visaType);
    setVal('visaExpiry', p.visaExpiry);
    setVal('securityClearance', p.securityClearance);
    setVal('willingToRelocate', p.willingToRelocate);
    setVal('preferredLocations', p.preferredLocations);
    setVal('earliestJoiningDate', p.earliestJoiningDate);

    setVal('currentBaseSalary', profile.currentBaseSalary);
    setVal('bonus', profile.bonus);
    setVal('equity', profile.equity);
    setVal('salaryCurrency', profile.salaryCurrency);

    const sd = profile.skillsDetailed || {};
    document.querySelectorAll('.skill-detail').forEach((el) => {
      el.value = sd[el.dataset.key] || '';
    });
    document.querySelectorAll('.sde-field').forEach((el) => {
      el.value = profile[el.dataset.key] || '';
    });

    renderExperience();
    renderEducation();
    renderSkills();
    renderProjects();
  }

  function populateSettings() {
    setVal('api-key', settings.apiKey);
    setCheck('auto-fill-enabled', settings.autoFillEnabled);
    setCheck('training-mode', settings.trainingMode);
    setCheck('auto-detect', settings.autoDetectForms);
    setVal('fill-delay', settings.fillDelay);
  }

  function setVal(id, value) {
    const el = document.getElementById(id);
    if (el) el.value = value || '';
  }
  function setCheck(id, value) {
    const el = document.getElementById(id);
    if (el) el.checked = !!value;
  }
  function getVal(id) {
    return document.getElementById(id)?.value || '';
  }
  function getCheck(id) {
    return document.getElementById(id)?.checked || false;
  }

  function gatherProfile() {
    const skillsDetailed = {};
    document.querySelectorAll('.skill-detail').forEach((el) => {
      if (el.value.trim()) skillsDetailed[el.dataset.key] = el.value.trim();
    });

    const sdeFields = {};
    document.querySelectorAll('.sde-field').forEach((el) => {
      if (el.value.trim()) sdeFields[el.dataset.key] = el.value.trim();
    });

    const p = {
      firstName: getVal('firstName'),
      middleName: getVal('middleName'),
      lastName: getVal('lastName'),
      preferredName: getVal('preferredName'),
      email: getVal('email'),
      phone: getVal('phone'),
      countryCode: getVal('countryCode'),
      location: getVal('currentLocation'),
      currentLocation: getVal('currentLocation'),
      city: getVal('city'),
      state: getVal('state'),
      country: getVal('country'),
      zipCode: getVal('zipCode'),
      address: getVal('currentAddress'),
      currentAddress: getVal('currentAddress'),
      linkedin: getVal('linkedinUrl'),
      linkedInUrl: getVal('linkedinUrl'),
      github: getVal('githubUrl'),
      githubUrl: getVal('githubUrl'),
      portfolio: getVal('portfolioUrl'),
      portfolioUrl: getVal('portfolioUrl'),
      personalWebsite: getVal('personalWebsite'),
      website: getVal('personalWebsite'),
      leetcodeProfile: getVal('leetcodeProfile'),
      codeforcesProfile: getVal('codeforcesProfile'),
      hackerrankProfile: getVal('hackerrankProfile'),
      stackoverflowProfile: getVal('stackoverflowProfile'),
      kaggleProfile: getVal('kaggleProfile'),
      medium: getVal('medium'),
      devto: getVal('devto'),
      twitter: getVal('twitter'),
      youtube: getVal('youtube'),
      dateOfBirth: getVal('dateOfBirth'),
      gender: getVal('gender'),
      pronouns: getVal('pronouns'),
      nationality: getVal('nationality'),
      veteranStatus: getVal('veteranStatus'),
      disabilityStatus: getVal('disabilityStatus'),
      ethnicityRace: getVal('ethnicityRace'),
      citizenship: getVal('citizenship'),
      workAuthCountry: getVal('workAuthCountry'),
      authorizedToWork: getVal('authorizedToWork'),
      requireSponsorship: getVal('requireSponsorship'),
      visaType: getVal('visaType'),
      visaExpiry: getVal('visaExpiry'),
      securityClearance: getVal('securityClearance'),
      willingToRelocate: getVal('willingToRelocate'),
      preferredLocations: getVal('preferredLocations'),
      earliestJoiningDate: getVal('earliestJoiningDate'),
      spokenLanguages: getVal('languagesSpoken'),
    };

    const langs = getVal('languagesSpoken').split(',').map((s) => s.trim()).filter(Boolean);

    profile = {
      personal: p,
      summary: getVal('summary'),
      resume: getVal('resume-text'),
      experience: gatherExperience(),
      education: gatherEducation(),
      skills: gatherSkills(),
      skillsDetailed,
      projects: gatherProjects(),
      noticePeriod: getVal('noticePeriod'),
      currentCTC: getVal('currentCTC'),
      expectedCTC: getVal('expectedCTC'),
      totalExperience: getVal('totalExperience'),
      relevantExperience: getVal('relevantExperience'),
      timezone: getVal('timezone'),
      currentBaseSalary: getVal('currentBaseSalary'),
      bonus: getVal('bonus'),
      equity: getVal('equity'),
      salaryCurrency: getVal('salaryCurrency'),
      ...sdeFields,
    };

    return profile;
  }

  function gatherExperience() {
    const cards = document.querySelectorAll('#experience-list .experience-card');
    return Array.from(cards).map((card) => ({
      company: card.querySelector('.exp-company')?.value || '',
      role: card.querySelector('.exp-role')?.value || '',
      startDate: card.querySelector('.exp-start')?.value || '',
      endDate: card.querySelector('.exp-end')?.value || '',
      period: card.querySelector('.exp-period')?.value || '',
      location: card.querySelector('.exp-location')?.value || '',
      technologiesUsed: card.querySelector('.exp-tech')?.value || '',
      teamSize: card.querySelector('.exp-team')?.value || '',
      highlights: (card.querySelector('.exp-highlights')?.value || '').split('\n').map((s) => s.trim()).filter(Boolean),
    }));
  }

  function gatherEducation() {
    const cards = document.querySelectorAll('#education-list .education-card');
    return Array.from(cards).map((card) => ({
      institution: card.querySelector('.edu-institution')?.value || '',
      degree: card.querySelector('.edu-degree')?.value || '',
      branch: card.querySelector('.edu-branch')?.value || '',
      cgpa: card.querySelector('.edu-cgpa')?.value || '',
      startDate: card.querySelector('.edu-start')?.value || '',
      endDate: card.querySelector('.edu-end')?.value || '',
      year: card.querySelector('.edu-end')?.value || '',
    }));
  }

  function gatherSkills() {
    return Array.from(document.querySelectorAll('#skills-tags .tag')).map((tag) => tag.dataset.value);
  }

  function gatherProjects() {
    const cards = document.querySelectorAll('#projects-list .project-card');
    return Array.from(cards).map((card) => ({
      name: card.querySelector('.proj-name')?.value || '',
      description: card.querySelector('.proj-desc')?.value || '',
      githubUrl: card.querySelector('.proj-github')?.value || '',
      liveUrl: card.querySelector('.proj-live')?.value || '',
      tech: (card.querySelector('.proj-tech')?.value || '').split(',').map((s) => s.trim()).filter(Boolean),
    }));
  }

  function renderExperience() {
    const list = document.getElementById('experience-list');
    list.innerHTML = '';
    (profile.experience || []).forEach((exp, i) => {
      list.innerHTML += `
        <div class="experience-card" data-index="${i}">
          <div class="card-header"><h4>Experience ${i + 1}</h4><button class="btn-remove" data-type="experience" data-index="${i}">&times;</button></div>
          <div class="card-row">
            <div class="form-group"><label>Company</label><input type="text" class="exp-company" value="${esc(exp.company)}"></div>
            <div class="form-group"><label>Role / Title</label><input type="text" class="exp-role" value="${esc(exp.role)}"></div>
          </div>
          <div class="card-row">
            <div class="form-group"><label>Start Date</label><input type="text" class="exp-start" value="${esc(exp.startDate)}" placeholder="Jan 2022"></div>
            <div class="form-group"><label>End Date</label><input type="text" class="exp-end" value="${esc(exp.endDate)}" placeholder="Present"></div>
          </div>
          <div class="card-row">
            <div class="form-group"><label>Location</label><input type="text" class="exp-location" value="${esc(exp.location)}" placeholder="Bengaluru"></div>
            <div class="form-group"><label>Team Size</label><input type="text" class="exp-team" value="${esc(exp.teamSize)}" placeholder="8"></div>
          </div>
          <div class="form-group"><label>Technologies Used</label><input type="text" class="exp-tech" value="${esc(exp.technologiesUsed)}" placeholder="React, Node.js, AWS"></div>
          <div class="form-group"><label>Highlights (one per line)</label><textarea class="exp-highlights" rows="3">${(exp.highlights || []).join('\n')}</textarea></div>
        </div>`;
    });
  }

  function renderEducation() {
    const list = document.getElementById('education-list');
    list.innerHTML = '';
    (profile.education || []).forEach((edu, i) => {
      list.innerHTML += `
        <div class="education-card" data-index="${i}">
          <div class="card-header"><h4>Education ${i + 1}</h4><button class="btn-remove" data-type="education" data-index="${i}">&times;</button></div>
          <div class="card-row">
            <div class="form-group"><label>Institution</label><input type="text" class="edu-institution" value="${esc(edu.institution)}"></div>
            <div class="form-group"><label>Degree</label><input type="text" class="edu-degree" value="${esc(edu.degree)}"></div>
          </div>
          <div class="card-row">
            <div class="form-group"><label>Branch / Major</label><input type="text" class="edu-branch" value="${esc(edu.branch)}"></div>
            <div class="form-group"><label>CGPA</label><input type="text" class="edu-cgpa" value="${esc(edu.cgpa)}"></div>
          </div>
          <div class="card-row">
            <div class="form-group"><label>Start Date</label><input type="text" class="edu-start" value="${esc(edu.startDate)}" placeholder="Aug 2018"></div>
            <div class="form-group"><label>End Date</label><input type="text" class="edu-end" value="${esc(edu.endDate)}" placeholder="May 2022"></div>
          </div>
        </div>`;
    });
  }

  function renderSkills() {
    const container = document.getElementById('skills-tags');
    container.innerHTML = '';
    (profile.skills || []).forEach((skill) => {
      container.innerHTML += `<span class="tag" data-value="${esc(skill)}">${esc(skill)} <button class="tag-remove" data-skill="${esc(skill)}">&times;</button></span>`;
    });
  }

  function renderProjects() {
    const list = document.getElementById('projects-list');
    list.innerHTML = '';
    (profile.projects || []).forEach((proj, i) => {
      list.innerHTML += `
        <div class="project-card" data-index="${i}">
          <div class="card-header"><h4>Project ${i + 1}</h4><button class="btn-remove" data-type="project" data-index="${i}">&times;</button></div>
          <div class="card-row">
            <div class="form-group"><label>Name</label><input type="text" class="proj-name" value="${esc(proj.name)}"></div>
            <div class="form-group"><label>Tech Stack</label><input type="text" class="proj-tech" value="${esc((proj.tech || []).join(', '))}"></div>
          </div>
          <div class="card-row">
            <div class="form-group"><label>GitHub URL</label><input type="text" class="proj-github" value="${esc(proj.githubUrl)}"></div>
            <div class="form-group"><label>Live URL</label><input type="text" class="proj-live" value="${esc(proj.liveUrl)}"></div>
          </div>
          <div class="form-group"><label>Description</label><textarea class="proj-desc" rows="2">${esc(proj.description)}</textarea></div>
        </div>`;
    });
  }

  function esc(str) {
    const div = document.createElement('div');
    div.textContent = str || '';
    return div.innerHTML;
  }

  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('btn-remove')) {
      const type = e.target.dataset.type;
      const index = parseInt(e.target.dataset.index);
      if (type === 'experience') profile.experience.splice(index, 1);
      if (type === 'education') profile.education.splice(index, 1);
      if (type === 'project') profile.projects.splice(index, 1);
      renderExperience(); renderEducation(); renderProjects();
    }
    if (e.target.classList.contains('tag-remove')) {
      const skill = e.target.dataset.skill;
      profile.skills = profile.skills.filter((s) => s !== skill);
      renderSkills();
    }
  });

  document.getElementById('btn-add-experience').addEventListener('click', () => {
    if (!profile.experience) profile.experience = [];
    profile.experience.push({ company: '', role: '', startDate: '', endDate: '', location: '', technologiesUsed: '', teamSize: '', highlights: [] });
    renderExperience();
  });
  document.getElementById('btn-add-education').addEventListener('click', () => {
    if (!profile.education) profile.education = [];
    profile.education.push({ institution: '', degree: '', branch: '', cgpa: '', startDate: '', endDate: '' });
    renderEducation();
  });
  document.getElementById('btn-add-project').addEventListener('click', () => {
    if (!profile.projects) profile.projects = [];
    profile.projects.push({ name: '', description: '', githubUrl: '', liveUrl: '', tech: [] });
    renderProjects();
  });

  document.getElementById('skills-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const input = e.target;
      const skill = input.value.replace(',', '').trim();
      if (skill && !profile.skills.includes(skill)) {
        profile.skills.push(skill);
        renderSkills();
      }
      input.value = '';
    }
  });

  document.getElementById('btn-parse-resume').addEventListener('click', async () => {
    const resumeText = getVal('resume-text');
    if (!resumeText.trim()) { showParseStatus('Please paste your resume text first.', 'error'); return; }
    const hasKey = !!(settings.apiKey) || (typeof CONFIG !== 'undefined' && !!CONFIG.GROQ_API_KEY);
    if (!hasKey) { showParseStatus('Please set your API key in Settings tab first.', 'error'); return; }

    showParseStatus('Parsing resume with AI...', 'loading');
    document.getElementById('btn-parse-resume').disabled = true;
    try {
      const response = await chrome.runtime.sendMessage({ type: 'EXTRACT_PROFILE_FROM_RESUME', resumeText });
      if (response.success) {
        profile = { ...profile, ...response.profile };
        profile.personal = { ...(profile.personal || {}), ...(response.profile.personal || {}) };
        profile.resume = resumeText;
        populateForm();
        showParseStatus('Resume parsed successfully!', 'success');
      } else {
        showParseStatus(`Error: ${response.error}`, 'error');
      }
    } catch (err) {
      showParseStatus(`Error: ${err.message}`, 'error');
    } finally {
      document.getElementById('btn-parse-resume').disabled = false;
    }
  });

  function showParseStatus(text, type) {
    const el = document.getElementById('parse-status');
    el.style.display = 'block';
    el.className = `parse-status ${type}`;
    el.textContent = text;
  }

  saveBtn.addEventListener('click', async () => {
    saveBtn.disabled = true;
    const prof = gatherProfile();
    const newSettings = {
      apiKey: getVal('api-key'),
      autoFillEnabled: getCheck('auto-fill-enabled'),
      trainingMode: getCheck('training-mode'),
      autoDetectForms: getCheck('auto-detect'),
      fillDelay: parseInt(getVal('fill-delay')) || 500,
    };
    try {
      await chrome.runtime.sendMessage({ type: 'SAVE_PROFILE', profile: prof });
      chrome.storage.local.set({ settings: newSettings }, () => {
        settings = newSettings;
        saveStatus.textContent = 'Saved!';
        setTimeout(() => (saveStatus.textContent = ''), 2000);
        saveBtn.disabled = false;
      });
    } catch (err) {
      saveStatus.textContent = 'Error saving!';
      saveBtn.disabled = false;
    }
  });

  document.getElementById('btn-export').addEventListener('click', () => {
    const prof = gatherProfile();
    const data = JSON.stringify({ profile: prof, settings }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'auto-apply-profile.json'; a.click();
    URL.revokeObjectURL(url);
  });

  document.getElementById('btn-import').addEventListener('click', () => document.getElementById('import-file').click());

  document.getElementById('import-file').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (data.profile) profile = data.profile;
        if (data.settings) settings = data.settings;
        populateForm(); populateSettings();
        saveStatus.textContent = 'Imported! Click Save to apply.';
      } catch (err) { alert('Invalid JSON file'); }
    };
    reader.readAsText(file);
  });

  document.getElementById('btn-clear-training').addEventListener('click', () => {
    if (confirm('Clear domain-specific trained mappings?')) {
      chrome.storage.local.set({ trainedMappings: {} }, () => {
        saveStatus.textContent = 'Domain training cleared!';
        setTimeout(() => (saveStatus.textContent = ''), 2000);
      });
    }
  });

  document.getElementById('btn-clear-global').addEventListener('click', () => {
    if (confirm('Clear global trained mappings (trained values used across ALL sites)?')) {
      chrome.storage.local.set({ globalTrained: {} }, () => {
        saveStatus.textContent = 'Global training cleared!';
        setTimeout(() => (saveStatus.textContent = ''), 2000);
      });
    }
  });

  document.getElementById('btn-clear-all-training').addEventListener('click', () => {
    if (confirm('Clear ALL trained mappings (domain + global)?')) {
      chrome.storage.local.set({ trainedMappings: {}, globalTrained: {} }, () => {
        saveStatus.textContent = 'All training cleared!';
        setTimeout(() => (saveStatus.textContent = ''), 2000);
      });
    }
  });

  document.getElementById('btn-reset').addEventListener('click', () => {
    if (confirm('Delete ALL profile data and settings?')) {
      chrome.storage.local.clear(() => {
        location.reload();
      });
    }
  });

  // PDF upload
  const uploadZone = document.getElementById('upload-zone');
  const resumeTextarea = document.getElementById('resume-text');
  const fileInfo = document.getElementById('file-info');
  const fileName = document.getElementById('file-name');

  uploadZone.addEventListener('click', () => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = '.txt,.text,.pdf';
    input.onchange = (e) => handleFile(e.target.files[0]);
    input.click();
  });

  uploadZone.addEventListener('dragover', (e) => { e.preventDefault(); uploadZone.classList.add('drag-over'); });
  uploadZone.addEventListener('dragleave', (e) => { e.preventDefault(); uploadZone.classList.remove('drag-over'); });
  uploadZone.addEventListener('drop', (e) => { e.preventDefault(); uploadZone.classList.remove('drag-over'); handleFile(e.dataTransfer.files[0]); });

  resumeTextarea.addEventListener('dragover', (e) => { e.preventDefault(); uploadZone.classList.add('drag-over'); });
  resumeTextarea.addEventListener('drop', (e) => { e.preventDefault(); uploadZone.classList.remove('drag-over'); handleFile(e.dataTransfer.files[0]); });

  function handleFile(file) {
    if (!file) return;
    const ext = file.name.split('.').pop().toLowerCase();
    if (ext === 'txt' || ext === 'text') {
      const reader = new FileReader();
      reader.onload = (ev) => { resumeTextarea.value = ev.target.result; fileInfo.style.display = 'flex'; fileName.textContent = file.name; };
      reader.readAsText(file);
    } else if (ext === 'pdf') {
      showParseStatus('Reading PDF...', 'loading');
      const reader = new FileReader();
      reader.onload = (ev) => parsePDF(new Uint8Array(ev.target.result));
      reader.readAsArrayBuffer(file);
    } else {
      showParseStatus(`Unsupported: .${ext}. Use .txt or .pdf`, 'error');
    }
  }

  function parsePDF(uint8Array) {
    if (typeof pdfjsLib === 'undefined') { showParseStatus('PDF library not loaded.', 'error'); return; }
    pdfjsLib.GlobalWorkerOptions.workerSrc = chrome.runtime.getURL('lib/pdf.worker.min.js');
    pdfjsLib.getDocument({ data: uint8Array }).promise.then(async (pdf) => {
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        fullText += textContent.items.map((item) => item.str).join(' ') + '\n\n';
      }
      fullText = fullText.trim();
      if (fullText.length > 50) {
        resumeTextarea.value = fullText;
        fileInfo.style.display = 'flex';
        fileName.textContent = 'PDF (parsed)';
        showParseStatus(`PDF parsed (${pdf.numPages} pages). Review before parsing with AI.`, 'success');
      } else {
        showParseStatus('PDF has too little text. Paste manually.', 'error');
      }
    }).catch(() => showParseStatus('Failed to parse PDF.', 'error'));
  }

  document.getElementById('btn-clear-file')?.addEventListener('click', () => {
    resumeTextarea.value = ''; fileInfo.style.display = 'none'; fileName.textContent = '';
  });

  loadProfile();
});
