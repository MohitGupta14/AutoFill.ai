importScripts('../utils/config.js', '../utils/storage.js', '../utils/fieldSchema.js', '../utils/ai.js', '../utils/profileBuilder.js');

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'DETECT_FORM_FIELDS') {
    handleDetectFields(message, sender, sendResponse);
    return true;
  }

  if (message.type === 'AUTO_FILL_FORM') {
    handleAutoFill(message, sender, sendResponse);
    return true;
  }

  if (message.type === 'TRAIN_FROM_CORRECTION') {
    handleTraining(message, sender, sendResponse);
    return true;
  }

  if (message.type === 'GENERATE_COVER_LETTER') {
    handleCoverLetter(message, sender, sendResponse);
    return true;
  }

  if (message.type === 'EXTRACT_PROFILE_FROM_RESUME') {
    handleResumeExtraction(message, sender, sendResponse);
    return true;
  }

  if (message.type === 'GET_PROFILE') {
    handleGetProfile(message, sender, sendResponse);
    return true;
  }

  if (message.type === 'SAVE_PROFILE') {
    handleSaveProfile(message, sender, sendResponse);
    return true;
  }
});

async function handleDetectFields(message, sender, sendResponse) {
  try {
    const settings = await getSettings();
    const domain = new URL(message.url).hostname;

    const mappings = await getTrainedMappings();
    const domainMappings = mappings[domain] || {};
    const globalMappings = await getGlobalTrained();

    const profile = await getProfile();
    const profileContext = buildProfileContext(profile);

    const apiKey = settings.apiKey || (typeof CONFIG !== 'undefined' ? CONFIG.GROQ_API_KEY : '');

    let aiMapping = {};
    let aiError = null;
    if (settings.autoFillEnabled && message.fields.length > 0 && apiKey) {
      try {
        aiMapping = await mapFormFields(apiKey, message.fields, profileContext, profile);
      } catch (aiErr) {
        console.error('AI mapping failed:', aiErr.message);
        aiError = aiErr.message;
      }
    } else if (!apiKey) {
      aiError = 'No API key configured';
    } else if (!settings.autoFillEnabled) {
      aiError = 'Auto-fill is disabled in settings';
    }

    const mergedMapping = {};
    for (const field of message.fields) {
      const labelKey = field.label?.toLowerCase().replace(/\s*\*\s*$/, '').trim();
      const selectorKey = field.selector;

      let trainedValue = domainMappings[labelKey] ?? domainMappings[selectorKey]
        ?? globalMappings[labelKey] ?? globalMappings[selectorKey];

      if (trainedValue !== undefined) {
        mergedMapping[field.selector] = trainedValue;
      } else if (aiMapping[field.selector] !== undefined && aiMapping[field.selector] !== null) {
        mergedMapping[field.selector] = aiMapping[field.selector];
      }
    }

    sendResponse({ success: true, mapping: mergedMapping, aiError, trainedMappings: { ...globalMappings, ...domainMappings } });
  } catch (err) {
    sendResponse({ success: false, error: err.message });
  }
}

async function handleAutoFill(message, sender, sendResponse) {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab) throw new Error('No active tab');

    const profile = await getProfile();
    const profileContext = buildProfileContext(profile);
    const settings = await getSettings();
    const domain = new URL(tab.url).hostname;

    const mappings = await getTrainedMappings();
    const domainMappings = mappings[domain] || {};
    const globalMappings = await getGlobalTrained();

    let aiMapping = {};
    if (message.fields && message.fields.length > 0) {
      try {
        aiMapping = await mapFormFields(settings.apiKey, message.fields, profileContext, profile);
      } catch (aiErr) {
        console.warn('AI mapping failed:', aiErr.message);
      }
    }

    const mergedMapping = {};
    for (const field of (message.fields || [])) {
      const labelKey = field.label?.toLowerCase().replace(/\s*\*\s*$/, '').trim();
      const selectorKey = field.selector;
      const trainedValue = domainMappings[labelKey] ?? domainMappings[selectorKey]
        ?? globalMappings[labelKey] ?? globalMappings[selectorKey];
      if (trainedValue !== undefined) {
        mergedMapping[field.selector] = trainedValue;
      } else if (aiMapping[field.selector] !== undefined && aiMapping[field.selector] !== null) {
        mergedMapping[field.selector] = aiMapping[field.selector];
      }
    }

    await chrome.tabs.sendMessage(tab.id, {
      type: 'APPLY_FILL',
      mapping: mergedMapping,
      delay: settings.fillDelay || 500,
    });

    sendResponse({ success: true, filledFields: Object.keys(mergedMapping).length });
  } catch (err) {
    sendResponse({ success: false, error: err.message });
  }
}

async function handleTraining(message, sender, sendResponse) {
  try {
    const settings = await getSettings();
    if (!settings.trainingMode) {
      sendResponse({ success: true, skipped: true });
      return;
    }

    const domain = new URL(message.url).hostname;
    await addTrainedMapping(domain, message.fieldLabel, message.correctValue);

    if (message.selector) {
      await addTrainedMapping(domain, message.selector, message.correctValue);
    }

    sendResponse({ success: true });
  } catch (err) {
    sendResponse({ success: false, error: err.message });
  }
}

async function handleCoverLetter(message, sender, sendResponse) {
  try {
    const settings = await getSettings();
    const profile = await getProfile();
    const profileContext = buildProfileContext(profile);

    const letter = await generateCoverLetter(
      settings.apiKey,
      profileContext,
      message.companyName,
      message.jobTitle
    );

    await saveCoverLetter(message.companyName, letter);

    sendResponse({ success: true, letter });
  } catch (err) {
    sendResponse({ success: false, error: err.message });
  }
}

async function handleResumeExtraction(message, sender, sendResponse) {
  try {
    const settings = await getSettings();
    const extracted = await extractProfileFromResume(settings.apiKey, message.resumeText);

    const currentProfile = await getProfile();
    const updatedProfile = {
      ...currentProfile,
      ...extracted,
      personal: { ...currentProfile.personal, ...(extracted.personal || {}) },
      resume: message.resumeText,
    };

    await setProfile(updatedProfile);

    sendResponse({ success: true, profile: updatedProfile });
  } catch (err) {
    sendResponse({ success: false, error: err.message });
  }
}

async function handleGetProfile(message, sender, sendResponse) {
  try {
    const profile = await getProfile();
    sendResponse({ success: true, profile });
  } catch (err) {
    sendResponse({ success: false, error: err.message });
  }
}

async function handleSaveProfile(message, sender, sendResponse) {
  try {
    await setProfile(message.profile);
    sendResponse({ success: true });
  } catch (err) {
    sendResponse({ success: false, error: err.message });
  }
}

chrome.action.onClicked.addListener((tab) => {
  chrome.tabs.sendMessage(tab.id, { type: 'DETECT_AND_SHOW' });
});
