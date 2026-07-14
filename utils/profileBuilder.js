function buildProfileContext(profile) {
  const p = profile || {};
  const personal = p.personal || {};

  const fullName = personal.fullName || `${personal.firstName || ''} ${personal.middleName || ''} ${personal.lastName || ''}`.trim();

  const experience = (p.experience || [])
    .map(
      (exp) =>
        `${exp.role || exp.title || ''} at ${exp.company || ''} (${exp.startDate || ''} - ${exp.endDate || exp.period || 'Present'})\n` +
        `Location: ${exp.location || 'N/A'}\n` +
        (exp.highlights || []).map((h) => `  - ${h}`).join('\n') +
        (exp.technologiesUsed ? `\n  Tech: ${exp.technologiesUsed}` : '') +
        (exp.teamSize ? `\n  Team: ${exp.teamSize}` : '')
    )
    .join('\n\n');

  const education = (p.education || [])
    .map(
      (edu) =>
        `${edu.degree || ''} - ${edu.branch || edu.major || ''} at ${edu.institution || edu.school || ''}\n` +
        `CGPA: ${edu.cgpa || edu.gpa || 'N/A'}${edu.gpaScale ? ` / ${edu.gpaScale}` : ''}\n` +
        `Period: ${edu.startDate || ''} - ${edu.endDate || edu.year || ''}`
    )
    .join('\n\n');

  const skills = Array.isArray(p.skills) ? p.skills.join(', ') : (p.skills || '');

  const skillsDetailed = p.skillsDetailed || {};
  const skillsLines = [];
  if (skillsDetailed.frameworks) skillsLines.push(`Frameworks: ${skillsDetailed.frameworks}`);
  if (skillsDetailed.databases) skillsLines.push(`Databases: ${skillsDetailed.databases}`);
  if (skillsDetailed.cloudPlatforms) skillsLines.push(`Cloud: ${skillsDetailed.cloudPlatforms}`);
  if (skillsDetailed.devOpsTools) skillsLines.push(`DevOps: ${skillsDetailed.devOpsTools}`);
  if (skillsDetailed.aiMlSkills) skillsLines.push(`AI/ML: ${skillsDetailed.aiMlSkills}`);
  if (skillsDetailed.testing) skillsLines.push(`Testing: ${skillsDetailed.testing}`);
  if (skillsDetailed.mobile) skillsLines.push(`Mobile: ${skillsDetailed.mobile}`);

  const projects = (p.projects || [])
    .map(
      (proj) =>
        `${proj.name || ''} — ${proj.description || ''}\n  Tech: ${(proj.tech || proj.techStack || []).join(', ')}\n` +
        `  GitHub: ${proj.githubUrl || 'N/A'} | Live: ${proj.liveUrl || 'N/A'}`
    )
    .join('\n\n');

  const certs = (p.certifications || [])
    .map((c) => typeof c === 'string' ? c : `${c.name || ''} — ${c.issuingOrg || ''}`)
    .join(', ');

  const languages = Array.isArray(p.languages) ? p.languages.join(', ') : (p.languages || '');

  return `CANDIDATE PROFILE:
Name: ${fullName}
Email: ${personal.email || ''}
Phone: ${personal.phone || ''}
Country Code: ${personal.countryCode || ''}
Location: ${personal.location || personal.currentLocation || ''}
City: ${personal.city || ''}
State: ${personal.state || ''}
Country: ${personal.country || ''}
ZIP Code: ${personal.zipCode || ''}
Address: ${personal.currentAddress || personal.address || ''}
Nationality: ${personal.nationality || ''}
Date of Birth: ${personal.dateOfBirth || ''}
Gender: ${personal.gender || ''}

LINKS:
LinkedIn: ${personal.linkedin || personal.linkedInUrl || ''}
GitHub: ${personal.github || personal.githubUrl || ''}
Portfolio: ${personal.portfolio || personal.portfolioUrl || ''}
Website: ${personal.personalWebsite || personal.website || ''}
LeetCode: ${personal.leetcodeProfile || ''}
Codeforces: ${personal.codeforcesProfile || ''}
HackerRank: ${personal.hackerrankProfile || ''}
Medium: ${personal.medium || ''}
Twitter/X: ${personal.twitter || ''}

PROFESSIONAL SUMMARY:
${p.summary || ''}

WORK EXPERIENCE:
${experience || 'None listed'}

EDUCATION:
${education || 'None listed'}

SKILLS:
${skills || 'None listed'}
${skillsLines.length ? '\nSKILL DETAILS:\n' + skillsLines.join('\n') : ''}

PROJECTS:
${projects || 'None listed'}

CERTIFICATIONS:
${certs || 'None listed'}

LANGUAGES:
${languages || 'None listed'}

WORK DETAILS:
Notice Period: ${p.noticePeriod || 'N/A'}
Current CTC: ${p.currentCTC || 'N/A'}
Expected CTC: ${p.expectedCTC || 'N/A'}
Total Experience: ${p.totalExperience || 'N/A'}
Relevant Experience: ${p.relevantExperience || 'N/A'}
Available Immediately: ${p.availableImmediately || 'N/A'}
Timezone: ${p.timezone || 'N/A'}`;
}

function buildCoverLetterContext(profile, companyName, jobTitle) {
  const profileContext = buildProfileContext(profile);
  return `${profileContext}\n\nCOMPANY: ${companyName}\nPOSITION: ${jobTitle || 'the advertised position'}`;
}
