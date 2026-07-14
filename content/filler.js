(() => {
  if (window.__autoApplyFillerLoaded) return;
  window.__autoApplyFillerLoaded = true;

  function showToast(message, type = 'info') {
    const existing = document.getElementById('aa-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.id = 'aa-toast';
    toast.textContent = message;
    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '90px',
      right: '24px',
      zIndex: '2147483647',
      padding: '10px 18px',
      borderRadius: '8px',
      fontSize: '13px',
      fontWeight: '500',
      fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
      color: '#fff',
      background: type === 'success' ? '#4caf50' : type === 'error' ? '#e94560' : '#0f3460',
      boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
      transition: 'opacity 0.3s',
      maxWidth: '320px',
      wordBreak: 'break-word',
    });
    document.body.appendChild(toast);
    return toast;
  }

  function dispatchEvents(element) {
    element.dispatchEvent(new Event('focus', { bubbles: true }));
    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
    element.dispatchEvent(new Event('blur', { bubbles: true }));
    element.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true }));
    element.dispatchEvent(new KeyboardEvent('keypress', { bubbles: true }));
    element.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));

    try {
      const tracker = element._valueTracker;
      if (tracker) tracker.setValue('');
      element.dispatchEvent(new Event('input', { bubbles: true }));
    } catch (e) {}
  }

  function simulateTyping(element, value) {
    element.focus();
    element.dispatchEvent(new Event('focus', { bubbles: true }));

    const nativeSetter = Object.getOwnPropertyDescriptor(
      element.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype,
      'value'
    )?.set;

    if (nativeSetter) nativeSetter.call(element, '');
    else element.value = '';
    dispatchEvents(element);

    for (let i = 0; i < value.length; i++) {
      const char = value[i];
      element.dispatchEvent(new KeyboardEvent('keydown', { key: char, code: `Key${char.toUpperCase()}`, bubbles: true }));
      element.dispatchEvent(new KeyboardEvent('keypress', { key: char, code: `Key${char.toUpperCase()}`, bubbles: true }));

      if (nativeSetter) nativeSetter.call(element, value.slice(0, i + 1));
      else element.value = value.slice(0, i + 1);

      element.dispatchEvent(new InputEvent('input', { data: char, inputType: 'insertText', bubbles: true }));
      element.dispatchEvent(new KeyboardEvent('keyup', { key: char, code: `Key${char.toUpperCase()}`, bubbles: true }));
    }

    element.dispatchEvent(new Event('change', { bubbles: true }));
    element.dispatchEvent(new Event('blur', { bubbles: true }));

    try {
      const tracker = element._valueTracker;
      if (tracker) tracker.setValue('');
      element.dispatchEvent(new Event('input', { bubbles: true }));
    } catch (e) {}
  }

  function setNativeValue(element, value) {
    element.scrollIntoView({ behavior: 'instant', block: 'center' });

    const nativeSetter = Object.getOwnPropertyDescriptor(
      element.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype,
      'value'
    )?.set;

    if (nativeSetter) nativeSetter.call(element, value);
    else element.value = value;

    dispatchEvents(element);

    if (element.value !== String(value)) {
      element.focus();
      element.value = '';
      element.dispatchEvent(new Event('input', { bubbles: true }));

      try {
        document.execCommand('selectAll', false, null);
        document.execCommand('insertText', false, value);
      } catch (e) {}

      dispatchEvents(element);
    }

    if (element.value !== String(value)) {
      simulateTyping(element, value);
    }
  }

  function setSelectValue(element, value) {
    if (element.classList.contains('select2-hidden-accessible')) {
      return setSelect2Value(element, value);
    }

    const stringValue = String(value).toLowerCase().trim();

    for (const option of element.options) {
      if (
        option.value.toLowerCase().trim() === stringValue ||
        option.textContent.toLowerCase().trim() === stringValue
      ) {
        element.value = option.value;
        dispatchEvents(element);
        return true;
      }
    }

    for (const option of element.options) {
      if (
        option.value.toLowerCase().includes(stringValue) ||
        option.textContent.toLowerCase().includes(stringValue) ||
        stringValue.includes(option.value.toLowerCase()) ||
        stringValue.includes(option.textContent.toLowerCase().trim())
      ) {
        element.value = option.value;
        dispatchEvents(element);
        return true;
      }
    }

    return false;
  }

  function setSelect2Value(element, value) {
    const stringValue = String(value).toLowerCase().trim();
    let matchedOption = null;

    for (const option of element.options) {
      if (option.disabled || !option.value) continue;
      if (
        option.value.toLowerCase().trim() === stringValue ||
        option.textContent.toLowerCase().trim() === stringValue
      ) {
        matchedOption = option;
        break;
      }
    }

    if (!matchedOption) {
      for (const option of element.options) {
        if (option.disabled || !option.value) continue;
        if (
          option.value.toLowerCase().includes(stringValue) ||
          option.textContent.toLowerCase().includes(stringValue)
        ) {
          matchedOption = option;
          break;
        }
      }
    }

    if (matchedOption) {
      element.value = matchedOption.value;

      const jq = window.jQuery || window.$;
      if (jq) {
        try {
          jq(element).val(matchedOption.value).trigger('change');
        } catch (e) {
          dispatchEvents(element);
        }
      } else {
        dispatchEvents(element);
      }

      const container = element.closest('.form-field') || element.parentElement;
      if (container) {
        const rendered = container.querySelector('.select2-selection__rendered');
        if (rendered) rendered.textContent = matchedOption.textContent.trim();
      }

      return true;
    }

    return false;
  }

  function setCheckboxValue(element, value) {
    const shouldBeChecked = value === true || value === 'true' || value === 'yes' || value === '1';
    if (element.checked !== shouldBeChecked) {
      element.click();
    }
  }

  function setRadioValueByName(name, value) {
    const stringValue = String(value).toLowerCase().trim();
    const radios = document.querySelectorAll(`input[type="radio"][name="${name}"]`);

    for (const radio of radios) {
      const radioValue = radio.value.toLowerCase().trim();
      const label = radio.closest('label');
      const labelText = label ? label.textContent.trim().toLowerCase() : '';

      if (radioValue === stringValue || labelText === stringValue) {
        radio.checked = true;
        radio.dispatchEvent(new Event('change', { bubbles: true }));
        radio.click();
        return true;
      }
    }

    for (const radio of radios) {
      const radioValue = radio.value.toLowerCase().trim();
      const label = radio.closest('label');
      const labelText = label ? label.textContent.trim().toLowerCase() : '';

      if (radioValue.includes(stringValue) || stringValue.includes(radioValue) ||
          labelText.includes(stringValue) || stringValue.includes(labelText)) {
        radio.checked = true;
        radio.dispatchEvent(new Event('change', { bubbles: true }));
        radio.click();
        return true;
      }
    }

    return false;
  }

  function highlightField(element, color = '#4caf50') {
    const orig = { border: element.style.border, outline: element.style.outline, bg: element.style.backgroundColor };
    element.style.border = `2px solid ${color}`;
    element.style.outline = 'none';
    element.style.transition = 'all 0.3s ease';

    setTimeout(() => {
      element.style.border = orig.border;
      element.style.outline = orig.outline;
      element.style.backgroundColor = orig.bg;
    }, 3000);
  }

  function findElementBySelector(selector) {
    try {
      let el = document.querySelector(selector);
      if (el) return el;

      if (selector.startsWith('#')) {
        el = document.getElementById(selector.slice(1));
        if (el) return el;
      }

      const nameMatch = selector.match(/name="([^"]+)"/);
      if (nameMatch) {
        el = document.querySelector(`[name="${nameMatch[1]}"]`);
        if (el) return el;
      }

      return null;
    } catch (e) {
      return null;
    }
  }

  function fillSingleField(selector, value) {
    if (value === null || value === undefined || value === '') return false;

    const element = findElementBySelector(selector);
    if (!element) return false;

    if (element.tagName === 'SELECT' || element.classList.contains('select2-hidden-accessible')) {
      return setSelectValue(element, value);
    }

    if (element.type === 'checkbox') {
      setCheckboxValue(element, value);
      highlightField(element);
      return true;
    }

    if (element.type === 'radio') {
      return setRadioValueByName(element.name, value);
    }

    setNativeValue(element, String(value));
    highlightField(element);
    return true;
  }

  async function applyFill(mapping, delay = 700) {
    let filledCount = 0;
    const entries = Object.entries(mapping);
    const toast = showToast(`Filling ${entries.length} fields...`, 'info');

    for (let i = 0; i < entries.length; i++) {
      const [selector, value] = entries[i];

      await new Promise((r) => setTimeout(r, delay));

      try {
        if (fillSingleField(selector, value)) {
          filledCount++;
          const element = findElementBySelector(selector);
          const label = element?.name || element?.id || selector;
          toast.textContent = `[${filledCount}/${entries.length}] Filled: ${label}`;
          toast.style.background = '#4caf50';
        }
      } catch (err) {
        console.error(`[Auto-Apply] Error filling ${selector}:`, err);
      }
    }

    toast.textContent = `Done! Filled ${filledCount}/${entries.length} fields`;
    toast.style.background = '#0f3460';
    setTimeout(() => toast.remove(), 4000);

    return filledCount;
  }

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'APPLY_FILL') {
      applyFill(message.mapping, message.delay || 700)
        .then((count) => {
          for (const [selector] of Object.entries(message.mapping)) {
            const el = findElementBySelector(selector);
            if (el) el.dataset.autoFilled = 'true';
          }
          sendResponse({ success: true, filledCount: count });
        })
        .catch((err) => {
          console.error('[Auto-Apply] Fill error:', err);
          sendResponse({ success: false, error: err.message });
        });
      return true;
    }
  });

  observeForCorrections();

  function getFieldLabelForTraining(element) {
    if (element.id) {
      const label = document.querySelector(`label[for="${element.id}"]`);
      if (label) return label.textContent.trim().replace(/\s*\*\s*$/, '').trim();
    }

    const parentLabel = element.closest('label');
    if (parentLabel) {
      const clone = parentLabel.cloneNode(true);
      clone.querySelectorAll('input, select, textarea').forEach((el) => el.remove());
      const text = clone.textContent.trim().replace(/\s*\*\s*$/, '').trim();
      if (text) return text;
    }

    const field = element.closest('.form-field, .field, [class*="field"]');
    if (field) {
      const lbl = field.querySelector('label, .label, [class*="label"]');
      if (lbl) return lbl.textContent.trim().replace(/\s*\*\s*$/, '').trim();
    }

    const ariaLabel = element.getAttribute('aria-label');
    if (ariaLabel) return ariaLabel;

    const placeholder = element.getAttribute('placeholder');
    if (placeholder) return placeholder;

    return element.name || element.id || '';
  }

  const trainingThrottle = {};

  function observeForCorrections() {
    document.addEventListener('blur', async (event) => {
      const el = event.target;
      if (!['INPUT', 'SELECT', 'TEXTAREA'].includes(el.tagName)) return;
      if (el.type === 'hidden' || el.type === 'submit' || el.type === 'button') return;

      const value = el.type === 'checkbox' ? el.checked : el.value;
      if (!value || value === '' || value === 'null') return;

      const label = getFieldLabelForTraining(el);
      if (!label || label.length < 2) return;

      const key = `${label}::${value}`;
      const now = Date.now();
      if (trainingThrottle[key] && now - trainingThrottle[key] < 5000) return;
      trainingThrottle[key] = now;

      try {
        await chrome.runtime.sendMessage({
          type: 'TRAIN_FROM_CORRECTION',
          url: window.location.href,
          fieldLabel: label,
          correctValue: value,
          selector: el.id ? `#${el.id}` : (el.name ? `[name="${el.name}"]` : ''),
        });
      } catch (e) {}
    }, true);

    document.addEventListener('change', async (event) => {
      const el = event.target;
      if (!['SELECT', 'INPUT'].includes(el.tagName)) return;
      if (el.type === 'checkbox' || el.type === 'radio') {
        const value = el.type === 'checkbox' ? el.checked : el.value;
        const label = getFieldLabelForTraining(el);
        if (!label || label.length < 2) return;

        try {
          await chrome.runtime.sendMessage({
            type: 'TRAIN_FROM_CORRECTION',
            url: window.location.href,
            fieldLabel: label,
            correctValue: value,
            selector: el.id ? `#${el.id}` : (el.name ? `[name="${el.name}"]` : ''),
          });
        } catch (e) {}
      }
    }, true);
  }
})();
