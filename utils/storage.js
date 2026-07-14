const StorageKeys = {
  PROFILE: 'profile',
  TRAINED_MAPPINGS: 'trainedMappings',
  GLOBAL_TRAINED: 'globalTrained',
  SETTINGS: 'settings',
  COVER_LETTERS: 'coverLetters',
};

const Defaults = {
  profile: {
    personal: {
      firstName: '',
      middleName: '',
      lastName: '',
      fullName: '',
      preferredName: '',
      email: '',
      phone: '',
      countryCode: '',
      location: '',
      currentLocation: '',
      city: '',
      state: '',
      country: '',
      zipCode: '',
      address: '',
      currentAddress: '',
      linkedin: '',
      linkedInUrl: '',
      github: '',
      githubUrl: '',
      portfolio: '',
      portfolioUrl: '',
      website: '',
      personalWebsite: '',
      leetcodeProfile: '',
      codeforcesProfile: '',
      hackerrankProfile: '',
      stackoverflowProfile: '',
      kaggleProfile: '',
      dateOfBirth: '',
      gender: '',
      pronouns: '',
      nationality: '',
      veteranStatus: '',
      disabilityStatus: '',
      ethnicityRace: '',
      medium: '',
      devto: '',
      twitter: '',
      youtube: '',
      spokenLanguages: '',
    },
    summary: '',
    resume: '',
    experience: [],
    education: [],
    skills: [],
    skillsDetailed: {
      frameworks: '',
      libraries: '',
      databases: '',
      cloudPlatforms: '',
      devOpsTools: '',
      operatingSystems: '',
      versionControl: '',
      aiMlSkills: '',
      networking: '',
      testing: '',
      mobile: '',
      dataEngineering: '',
      dataScience: '',
      softSkills: '',
    },
    projects: [],
    certifications: [],
    noticePeriod: '',
    currentCTC: '',
    expectedCTC: '',
    totalExperience: '',
    relevantExperience: '',
    availableImmediately: '',
    timezone: '',
    languages: [],
    customFields: {},
  },
  trainedMappings: {},
  settings: {
    apiKey: '',
    autoFillEnabled: true,
    trainingMode: true,
    model: 'llama-3.1-8b-instant',
    autoDetectForms: true,
    fillDelay: 500,
  },
  coverLetters: {},
};

async function getStorage(key) {
  return new Promise((resolve) => {
    chrome.storage.local.get(key, (result) => {
      resolve(result[key] ?? Defaults[key] ?? null);
    });
  });
}

async function setStorage(key, value) {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [key]: value }, resolve);
  });
}

async function getProfile() {
  const profile = await getStorage(StorageKeys.PROFILE);
  return { ...Defaults.profile, ...profile };
}

async function setProfile(profile) {
  return setStorage(StorageKeys.PROFILE, profile);
}

async function getTrainedMappings() {
  return (await getStorage(StorageKeys.TRAINED_MAPPINGS)) || {};
}

async function setTrainedMappings(mappings) {
  return setStorage(StorageKeys.TRAINED_MAPPINGS, mappings);
}

async function addTrainedMapping(domain, fieldLabel, value) {
  const mappings = await getTrainedMappings();
  if (!mappings[domain]) mappings[domain] = {};
  mappings[domain][fieldLabel.toLowerCase()] = value;

  const global = await getGlobalTrained();
  global[fieldLabel.toLowerCase()] = value;

  await setTrainedMappings(mappings);
  await setGlobalTrained(global);
}

async function getGlobalTrained() {
  return (await getStorage(StorageKeys.GLOBAL_TRAINED)) || {};
}

async function setGlobalTrained(global) {
  return setStorage(StorageKeys.GLOBAL_TRAINED, global);
}

async function getSettings() {
  const settings = await getStorage(StorageKeys.SETTINGS);
  return { ...Defaults.settings, ...settings };
}

async function setSettings(settings) {
  return setStorage(StorageKeys.SETTINGS, settings);
}

async function getCoverLetters() {
  return (await getStorage(StorageKeys.COVER_LETTERS)) || {};
}

async function saveCoverLetter(company, letter) {
  const letters = await getCoverLetters();
  letters[company] = { letter, timestamp: Date.now() };
  return setStorage(StorageKeys.COVER_LETTERS, letters);
}
