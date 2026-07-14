document.addEventListener('DOMContentLoaded', () => {
  const btnDetect = document.getElementById('btn-detect');
  const btnFill = document.getElementById('btn-fill');
  const btnCover = document.getElementById('btn-cover');
  const btnSettings = document.getElementById('btn-settings');
  const btnCopyCover = document.getElementById('btn-copy-cover');
  const statusBar = document.getElementById('status-bar');
  const statusText = document.getElementById('status-text');
  const fieldsPreview = document.getElementById('fields-preview');
  const fieldsList = document.getElementById('fields-list');
  const coverPreview = document.getElementById('cover-preview');
  const coverText = document.getElementById('cover-text');
  const statusDot = document.getElementById('status-dot');

  let detectedFields = [];
  let fillMapping = {};

  function setStatus(text, type = '') {
    statusText.textContent = text;
    statusBar.className = 'status-bar ' + type;
  }

  async function checkApiKey() {
    try {
      const settingsResponse = await new Promise((resolve) => {
        chrome.storage.local.get('settings', (result) => {
          resolve(result.settings || {});
        });
      });
      const hasKey = !!(settingsResponse.apiKey) || (typeof CONFIG !== 'undefined' && !!CONFIG.GROQ_API_KEY);
      if (!hasKey) {
        statusDot.className = 'status-dot inactive';
        setStatus('API key not set. Click Settings.', 'error');
        return false;
      }
      statusDot.className = 'status-dot';
      return true;
    } catch {
      return false;
    }
  }

  async function getCurrentTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab;
  }

  async function ensureContentScripts(tabId) {
    try {
      await chrome.scripting.executeScript({
        target: { tabId },
        files: ['content/detector.js', 'content/filler.js'],
      });
      await chrome.scripting.insertCSS({
        target: { tabId },
        files: ['assets/content-styles.css'],
      });
    } catch (e) {
      console.warn('Script injection note:', e.message);
    }
    await new Promise((r) => setTimeout(r, 200));
  }

  async function sendToTab(tabId, message) {
    return new Promise((resolve, reject) => {
      chrome.tabs.sendMessage(tabId, message, (response) => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message));
        } else {
          resolve(response);
        }
      });
    });
  }

  btnDetect.addEventListener('click', async () => {
    const hasKey = await checkApiKey();
    if (!hasKey) return;

    setStatus('Detecting form fields...', 'loading');
    btnDetect.disabled = true;

    try {
      const tab = await getCurrentTab();

      if (!tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
        setStatus('Cannot run on this page.', 'error');
        return;
      }

      await ensureContentScripts(tab.id);

      const fieldsResponse = await sendToTab(tab.id, { type: 'GET_FIELDS' });

      setStatus('Sending to AI for mapping...', 'loading');

      const result = await chrome.runtime.sendMessage({
        type: 'DETECT_FORM_FIELDS',
        fields: fieldsResponse?.fields || [],
        url: tab.url,
      });

      if (result.success) {
        detectedFields = fieldsResponse?.fields || [];
        fillMapping = result.mapping;
        const count = Object.keys(fillMapping).length;

        let trainedCount = 0;
        if (result.trainedMappings) {
          for (const f of detectedFields) {
            if (result.trainedMappings[f.label?.toLowerCase()] || result.trainedMappings[f.selector]) {
              trainedCount++;
            }
          }
        }

        if (result.aiError && count === 0) {
          setStatus(`AI: ${result.aiError}`, 'error');
        } else if (result.aiError) {
          setStatus(`AI partial: ${result.aiError} (${count} mapped, ${trainedCount} trained)`, 'loading');
        } else {
          setStatus(`${count} fields mapped${trainedCount > 0 ? ` (${trainedCount} from training)` : ''}`, 'success');
        }
        btnFill.disabled = count === 0;

        fieldsPreview.style.display = 'block';
        fieldsList.innerHTML = detectedFields
          .map((f) => {
            const mapped = fillMapping[f.selector];
            const isTrained = result.trainedMappings &&
              (result.trainedMappings[f.label?.toLowerCase().replace(/\s*\*\s*$/, '').trim()] !== undefined ||
               result.trainedMappings[f.selector] !== undefined);
            return `<div class="field-item ${mapped ? 'mapped' : 'unmapped'}">
              <span class="field-label">${f.label || f.name || 'Unknown'}${isTrained ? ' <span class="trained-badge">trained</span>' : ''}</span>
              <span class="field-arrow">${mapped ? '→' : '?'}</span>
              <span class="field-value">${mapped || 'Not mapped'}</span>
            </div>`;
          })
          .join('');
      } else {
        setStatus(`Error: ${result.error}`, 'error');
      }
    } catch (err) {
      setStatus(`Error: ${err.message}`, 'error');
    } finally {
      btnDetect.disabled = false;
    }
  });

  btnFill.addEventListener('click', async () => {
    if (Object.keys(fillMapping).length === 0) {
      setStatus('No fields to fill. Detect first.', 'error');
      return;
    }

    setStatus('Filling form...', 'loading');
    btnFill.disabled = true;

    try {
      const tab = await getCurrentTab();
      await ensureContentScripts(tab.id);

      const result = await sendToTab(tab.id, {
        type: 'APPLY_FILL',
        mapping: fillMapping,
        delay: 500,
      });

      const filled = result?.filledCount || Object.keys(fillMapping).length;
      setStatus(`Filled ${filled} fields! Review before submitting.`, 'success');
    } catch (err) {
      setStatus(`Error: ${err.message}`, 'error');
    } finally {
      btnFill.disabled = false;
    }
  });

  btnCover.addEventListener('click', async () => {
    const hasKey = await checkApiKey();
    if (!hasKey) return;

    const tab = await getCurrentTab();
    const companyName = prompt('Enter company name:');
    if (!companyName) return;

    const jobTitle = prompt('Enter job title (optional):') || '';

    setStatus('Generating cover letter...', 'loading');
    btnCover.disabled = true;

    try {
      const result = await chrome.runtime.sendMessage({
        type: 'GENERATE_COVER_LETTER',
        companyName,
        jobTitle,
      });

      if (result.success) {
        coverPreview.style.display = 'block';
        coverText.textContent = result.letter;
        setStatus('Cover letter generated!', 'success');
      } else {
        setStatus(`Error: ${result.error}`, 'error');
      }
    } catch (err) {
      setStatus(`Error: ${err.message}`, 'error');
    } finally {
      btnCover.disabled = false;
    }
  });

  btnCopyCover.addEventListener('click', () => {
    navigator.clipboard.writeText(coverText.textContent);
    btnCopyCover.textContent = 'Copied!';
    setTimeout(() => (btnCopyCover.textContent = 'Copy'), 2000);
  });

  btnSettings.addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });

  checkApiKey();
});
