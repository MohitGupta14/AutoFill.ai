(() => {
  if (window.__autoApplyDetectorLoaded) return;
  window.__autoApplyDetectorLoaded = true;

  const SELECTORS = {
    inputs: 'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="file"]):not([type="image"]):not([type="color"]):not([type="range"]):not([type="checkbox"]):not([type="radio"])',
    textareas: 'textarea',
    selects: 'select',
    checkboxes: 'input[type="checkbox"]',
    radios: 'input[type="radio"]',
    fileInputs: 'input[type="file"]',
  };

  function getFieldLabel(element) {
    if (element.id) {
      const label = document.querySelector(`label[for="${element.id}"]`);
      if (label) return label.textContent.trim();
    }

    const parentLabel = element.closest('label');
    if (parentLabel) {
      const clone = parentLabel.cloneNode(true);
      clone.querySelectorAll('input, select, textarea').forEach((el) => el.remove());
      const text = clone.textContent.trim();
      if (text) return text;
    }

    const ariaLabel = element.getAttribute('aria-label');
    if (ariaLabel) return ariaLabel;

    const placeholder = element.getAttribute('placeholder');
    if (placeholder) return placeholder;

    const name = element.getAttribute('name');
    if (name) return name.replace(/[_-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

    const prevSibling = element.previousElementSibling;
    if (prevSibling && (prevSibling.tagName === 'LABEL' || prevSibling.tagName === 'SPAN' || prevSibling.tagName === 'DIV')) {
      const text = prevSibling.textContent.trim();
      if (text && text.length < 100) return text;
    }

    const parent = element.parentElement;
    if (parent) {
      const textNodes = Array.from(parent.childNodes).filter(
        (n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim()
      );
      if (textNodes.length > 0) return textNodes[0].textContent.trim();
    }

    const fieldset = element.closest('fieldset');
    if (fieldset) {
      const legend = fieldset.querySelector('legend');
      if (legend) return legend.textContent.trim();
    }

    return element.name || element.id || '';
  }

  function getSelector(element) {
    if (element.id) return `#${element.id}`;

    if (element.name) {
      const selector = `${element.tagName.toLowerCase()}[name="${element.name}"]`;
      if (document.querySelectorAll(selector).length === 1) return selector;
    }

    const path = [];
    let current = element;
    while (current && current !== document.body) {
      let selector = current.tagName.toLowerCase();
      if (current.id) {
        selector = `#${current.id}`;
        path.unshift(selector);
        break;
      }
      if (current.className && typeof current.className === 'string') {
        const classes = current.className.trim().split(/\s+/).filter((c) => !c.startsWith('__'));
        if (classes.length > 0) selector += '.' + classes.slice(0, 2).join('.');
      }
      const parent = current.parentElement;
      if (parent) {
        const siblings = Array.from(parent.children).filter((c) => c.tagName === current.tagName);
        if (siblings.length > 1) {
          const index = siblings.indexOf(current) + 1;
          selector += `:nth-of-type(${index})`;
        }
      }
      path.unshift(selector);
      current = current.parentElement;
    }

    return path.join(' > ');
  }

  function detectFormFields() {
    const fields = [];
    const seen = new Set();
    const radioGroups = {};

    const inputSelector = 'input:not([type="hidden"]):not([type="submit"]):not([type="button"]):not([type="file"]):not([type="image"]):not([type="color"]):not([type="range"])';
    const allElements = document.querySelectorAll(`${inputSelector}, textarea, select`);

    allElements.forEach((el) => {
      if (seen.has(el)) return;

      if (!isElementVisible(el) && !el.classList.contains('select2-hidden-accessible')) return;

      if (el.type === 'radio') {
        if (!el.name) return;
        if (radioGroups[el.name]) return;
        seen.add(el);

        const radios = document.querySelectorAll(`input[type="radio"][name="${el.name}"]`);
        const fieldset = el.closest('fieldset') || el.closest('.form-field');
        let groupLabel = '';
        if (fieldset) {
          const legend = fieldset.querySelector('legend');
          if (legend) groupLabel = legend.textContent.trim();
          if (!groupLabel) {
            const lbl = fieldset.querySelector('label:not(:has(input[type="radio"]))');
            if (lbl) groupLabel = lbl.textContent.trim();
          }
        }
        if (!groupLabel) groupLabel = getFieldLabel(el);

        const options = [];
        radios.forEach((r) => {
          seen.add(r);
          const label = r.closest('label');
          const text = label ? label.textContent.trim() : r.value;
          options.push({ value: r.value, text });
        });

        radioGroups[el.name] = true;

        fields.push({
          selector: `input[type="radio"][name="${el.name}"]`,
          label: groupLabel,
          type: 'radio',
          name: el.name,
          id: el.id || '',
          options,
          isRequired: el.required || el.getAttribute('aria-required') === 'true',
        });
        return;
      }

      seen.add(el);

      const label = getFieldLabel(el);
      const selector = getSelector(el);
      let type = el.type || el.tagName.toLowerCase();

      if (el.tagName === 'SELECT') type = 'select';
      if (el.tagName === 'TEXTAREA') type = 'textarea';
      if (el.type === 'checkbox') type = 'checkbox';

      if (el.classList.contains('select2-hidden-accessible')) type = 'select2';

      const options = [];
      if (el.tagName === 'SELECT') {
        Array.from(el.options).forEach((opt) => {
          if (opt.value && opt.value !== '') {
            options.push({ value: opt.value, text: opt.textContent.trim() });
          }
        });
      }

      fields.push({
        selector,
        label,
        type,
        placeholder: el.placeholder || '',
        name: el.name || '',
        id: el.id || '',
        value: el.value || '',
        options,
        isRequired: el.required || el.getAttribute('aria-required') === 'true',
      });
    });

    return fields;
  }

  function isElementVisible(el) {
    if (!el.offsetParent && el.style.position !== 'fixed') return false;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    return true;
  }

  function showFloatingButton() {
    if (document.getElementById('auto-apply-fab')) return;

    const fab = document.createElement('div');
    fab.id = 'auto-apply-fab';
    fab.innerHTML = `
      <div id="auto-apply-panel" style="display:none;">
        <div class="aa-panel-header">
          <span class="aa-logo">AI Auto-Apply</span>
          <button id="aa-close-panel" class="aa-btn-icon">&times;</button>
        </div>
        <div class="aa-panel-body">
          <div id="aa-status" class="aa-status">Ready to fill forms</div>
          <button id="aa-detect-btn" class="aa-btn aa-btn-primary">Detect Fields</button>
          <button id="aa-fill-btn" class="aa-btn aa-btn-success" style="display:none;">Auto-Fill</button>
          <button id="aa-cover-btn" class="aa-btn aa-btn-secondary">Generate Cover Letter</button>
          <div id="aa-fields-list" class="aa-fields-list" style="display:none;"></div>
          <div id="aa-cover-output" class="aa-cover-output" style="display:none;"></div>
        </div>
      </div>
      <div id="aa-fab-btn" title="AI Auto-Apply">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M2 17L12 22L22 17" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M2 12L12 17L22 12" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
    `;
    document.body.appendChild(fab);

    const fabBtn = document.getElementById('aa-fab-btn');
    const panel = document.getElementById('auto-apply-panel');

    fabBtn.addEventListener('click', () => {
      panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    });

    document.getElementById('aa-close-panel').addEventListener('click', () => {
      panel.style.display = 'none';
    });

    document.getElementById('aa-detect-btn').addEventListener('click', async () => {
      const status = document.getElementById('aa-status');
      const fieldsList = document.getElementById('aa-fields-list');
      const fillBtn = document.getElementById('aa-fill-btn');

      status.textContent = 'Detecting form fields...';
      status.className = 'aa-status aa-loading';

      const fields = detectFormFields();

      if (fields.length === 0) {
        status.textContent = 'No form fields detected on this page.';
        status.className = 'aa-status aa-warning';
        return;
      }

      status.textContent = `Found ${fields.length} fields. Processing with AI...`;
      status.className = 'aa-status aa-loading';

      window.__detectedFields = fields;

      try {
        const response = await chrome.runtime.sendMessage({
          type: 'DETECT_FORM_FIELDS',
          fields,
          url: window.location.href,
        });

        if (response.success) {
          window.__fillMapping = response.mapping;
          const filledCount = Object.keys(response.mapping).length;
          status.textContent = `AI mapped ${filledCount} of ${fields.length} fields. Click "Auto-Fill" to apply.`;
          status.className = 'aa-status aa-success';

          fieldsList.style.display = 'block';
          fieldsList.innerHTML = fields
            .map((f) => {
              const mapped = response.mapping[f.selector];
              return `<div class="aa-field-item ${mapped ? 'aa-mapped' : 'aa-unmapped'}">
                <span class="aa-field-label">${f.label || f.name || 'Unknown'}</span>
                <span class="aa-field-arrow">${mapped ? '→' : '?'}</span>
                <span class="aa-field-value">${mapped || 'Not mapped'}</span>
              </div>`;
            })
            .join('');

          fillBtn.style.display = 'block';
        } else {
          status.textContent = `Error: ${response.error}`;
          status.className = 'aa-status aa-error';
        }
      } catch (err) {
        status.textContent = `Error: ${err.message}`;
        status.className = 'aa-status aa-error';
      }
    });

    document.getElementById('aa-fill-btn').addEventListener('click', async () => {
      const status = document.getElementById('aa-status');
      const mapping = window.__fillMapping;

      if (!mapping || Object.keys(mapping).length === 0) {
        status.textContent = 'No fields to fill. Detect fields first.';
        status.className = 'aa-status aa-warning';
        return;
      }

      status.textContent = 'Filling form...';
      status.className = 'aa-status aa-loading';

      window.postMessage({ type: 'APPLY_FILL', mapping, delay: 500 }, '*');

      status.textContent = `Filled ${Object.keys(mapping).length} fields! Review before submitting.`;
      status.className = 'aa-status aa-success';
    });

    document.getElementById('aa-cover-btn').addEventListener('click', async () => {
      const status = document.getElementById('aa-status');
      const coverOutput = document.getElementById('aa-cover-output');

      const companyName = prompt('Enter company name:');
      if (!companyName) return;

      const jobTitle = prompt('Enter job title (optional):') || '';

      status.textContent = 'Generating cover letter...';
      status.className = 'aa-status aa-loading';

      try {
        const response = await chrome.runtime.sendMessage({
          type: 'GENERATE_COVER_LETTER',
          companyName,
          jobTitle,
        });

        if (response.success) {
          coverOutput.style.display = 'block';
          coverOutput.innerHTML = `
            <div class="aa-cover-header">
              <strong>Cover Letter for ${companyName}</strong>
              <button class="aa-btn aa-btn-small" id="aa-copy-cover">Copy</button>
            </div>
            <div class="aa-cover-text">${response.letter.replace(/\n/g, '<br>')}</div>
          `;
          status.textContent = 'Cover letter generated!';
          status.className = 'aa-status aa-success';

          document.getElementById('aa-copy-cover').addEventListener('click', () => {
            navigator.clipboard.writeText(response.letter);
            document.getElementById('aa-copy-cover').textContent = 'Copied!';
            setTimeout(() => {
              document.getElementById('aa-copy-cover').textContent = 'Copy';
            }, 2000);
          });
        } else {
          status.textContent = `Error: ${response.error}`;
          status.className = 'aa-status aa-error';
        }
      } catch (err) {
        status.textContent = `Error: ${err.message}`;
        status.className = 'aa-status aa-error';
      }
    });
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'DETECT_AND_SHOW') {
      showFloatingButton();
      sendResponse({ success: true });
    }

    if (message.type === 'GET_FIELDS') {
      const fields = detectFormFields();
      sendResponse({ success: true, fields });
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      setTimeout(showFloatingButton, 1000);
    });
  } else {
    setTimeout(showFloatingButton, 1000);
  }
})();
