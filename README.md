# EasyApply Pro

AI-powered Chrome extension that auto-fills job application forms across all ATS platforms (Workday, Greenhouse, Lever, Ashby, SmartRecruiters, iCIMS, etc.).

## Features

- **Auto-fill forms** — AI maps your profile data to any job application field
- **200+ supported fields** — Personal, Education, Experience, Skills, Work Auth, Compensation, and more
- **Smart local matching** — Instant fill for common fields without API calls
- **AI fallback** — Groq-powered AI fills unknown fields, writes technical answers, handles behavioral questions
- **Auto-training** — Fill a field once manually, and it remembers for ALL sites next time
- **Cover letter generation** — One-click tailored cover letters
- **PDF resume parsing** — Upload your resume, AI extracts your entire profile
- **Model fallback** — Automatically switches between 5 models when rate-limited
- **React/Next.js support** — Character-by-character typing simulation for SPA forms

## Quick Start

### 1. Install the Extension

1. Clone this repo:
   ```bash
   git clone https://github.com/YOUR_USERNAME/easyapply-pro.git
   ```

2. Open Chrome and go to `chrome://extensions/`

3. Enable **Developer mode** (top-right toggle)

4. Click **Load unpacked** and select this folder

### 2. Get a Free API Key

1. Go to [console.groq.com](https://console.groq.com)
2. Sign up (free, no credit card)
3. Go to **API Keys** → **Create API Key**
4. Copy the key (starts with `gsk_`)

### 3. Configure the Extension

1. Click the extension icon in your toolbar
2. Or right-click → **Options**
3. Go to **Settings** tab
4. Paste your API key
5. Click **Save Profile**

### 4. Set Up Your Profile

**Option A — Parse Resume (fastest):**
1. Go to **Resume** tab
2. Paste your resume text or drop a `.txt`/`.pdf` file
3. Click **Parse with AI**
4. Review all tabs — everything is auto-filled

**Option B — Manual Entry:**
1. Fill in each tab: Personal, Links, Education, Experience, Skills, etc.
2. Click **Save Profile**

### 5. Use on Job Sites

1. Go to any job application (Workday, Greenhouse, Lever, etc.)
2. Click the extension icon → **Auto Fill** (or use the floating panel)
3. The extension detects form fields, maps them, and fills everything
4. For any fields it misses — fill them manually and it **learns for next time**

## How Training Works

Training is **automatic and global**:

1. You fill any field manually on any site
2. When you leave the field (Tab/Click away), the extension saves it
3. Next time **any site** asks the same field → it auto-fills

No setup needed — just fill forms normally and it learns as you go.

**Clear training data:**
- Extension Options → Settings → Clear Domain Trained / Clear Global Trained / Clear All Training

## Supported Fields (200+)

| Category | Examples |
|----------|----------|
| Personal | Name, Email, Phone, Location, Address, DOB, Gender, Nationality |
| Links | LinkedIn, GitHub, Portfolio, LeetCode, Codeforces, HackerRank |
| Education | University, Degree, Branch, CGPA, Start/End Date |
| Experience | Company, Role, Dates, Highlights, Tech Stack, Team Size |
| Skills | Languages, Frameworks, Databases, Cloud, DevOps, AI/ML |
| Projects | Name, Description, GitHub URL, Live URL, Tech Stack |
| Work Auth | Visa Type, Sponsorship, Security Clearance, Citizenship |
| Compensation | CTC, Salary, Bonus, Equity, Currency |
| SDE Skills | Years of Java/Python/React/AWS/etc., Microservices, CI/CD |
| Yes/No | Authorized to work, Willing to relocate, Background check |

## Models Used

Free tier on Groq (100k tokens/day):

| Model | Speed | Fallback Order |
|-------|-------|----------------|
| llama-3.1-8b-instant | Fast | 1st (primary) |
| llama-3.3-70b-versatile | Medium | 2nd |
| gemma2-9b-it | Fast | 3rd |
| mixtral-8x7b-32768 | Medium | 4th |
| llama-4-scout-17b-16e-instruct | Medium | 5th |

Automatically switches on rate limit — no manual intervention.

## Permissions

| Permission | Why |
|------------|-----|
| `storage` | Save profile, settings, trained mappings |
| `activeTab` | Detect and fill forms on current page |
| `scripting` | Inject content scripts into SPA pages |
| `notifications` | Show fill progress |

## File Structure

```
easyapply-pro/
├── manifest.json              # Chrome MV3 manifest
├── background/
│   └── service-worker.js      # Message routing, AI calls
├── content/
│   ├── detector.js            # Form field detection
│   └── filler.js              # Auto-fill engine + training
├── popup/
│   ├── popup.html             # Quick-access popup
│   ├── popup.js
│   └── popup.css
├── options/
│   ├── options.html           # Full profile settings
│   ├── options.js
│   └── options.css
├── utils/
│   ├── config.js              # API key (gitignored)
│   ├── ai.js                  # Groq API + field matching
│   ├── storage.js             # Chrome storage helpers
│   ├── fieldSchema.js         # 200+ field definitions
│   └── profileBuilder.js      # Build profile context for AI
├── lib/
│   ├── pdf.min.js             # PDF.js (bundled)
│   └── pdf.worker.min.js      # PDF.js worker
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── assets/
│   └── content-styles.css
└── .gitignore
```

## Troubleshooting

**Extension not detecting fields?**
- Click the extension icon, then click **Detect Fields**
- Some SPAs load forms late — wait 2-3 seconds, then detect

**Fields filled with wrong values?**
- Fill them manually — it will learn for next time
- Or clear training and re-detect

**"All models rate limited"?**
- Free tier has 100k tokens/day
- Wait an hour or use a different API key
- Local matching still works without AI

**React/Next.js form not updating?**
- The extension uses character-by-character typing as fallback
- It should work, but some frameworks need the user to interact after fill

## License

MIT

## Contributing

1. Fork the repo
2. Create a feature branch
3. Make your changes
4. Test on at least 2 job sites
5. PR with description
