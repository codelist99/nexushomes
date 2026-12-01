(() => {
  const form = document.getElementById('gform_3');
  if (!form) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    event.stopImmediatePropagation();

    const button = form.querySelector('[type="submit"]');
    const original = button?.value || button?.textContent || 'Get my cash offer';
    if (button) {
      button.disabled = true;
      if ('value' in button) button.value = 'Sending...'; else button.textContent = 'Sending...';
    }

    const selectedAgent = form.querySelector('input[name="input_9"]:checked');
    const payload = {
      propertyAddress: document.getElementById('input_3_7')?.value,
      listedWithAgent: selectedAgent?.value,
      fullName: document.getElementById('input_3_1_3')?.value,
      phone: document.getElementById('input_3_4')?.value,
      email: document.getElementById('input_3_2')?.value,
      informationalConsent: document.getElementById('input_3_8_1')?.checked,
      marketingConsent: document.getElementById('input_3_10_1')?.checked,
      source: 'emerald-city-investors'
    };

    let message = form.querySelector('.emerald-form-message');
    if (!message) {
      message = document.createElement('div');
      message.className = 'emerald-form-message';
      message.style.cssText = 'margin:14px 0 0;padding:12px 14px;border-radius:6px;text-align:center;font-weight:700;';
      form.appendChild(message);
    }

    try {
      const response = await fetch(`${location.origin}/api/leads`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Please try again.');
      message.style.background = '#edf8ef';
      message.style.color = '#176c2d';
      message.textContent = 'Thank you! We received your information and will contact you shortly.';
      form.reset();
    } catch (error) {
      message.style.background = '#fff0f0';
      message.style.color = '#a72121';
      message.textContent = error.message || 'Something went wrong. Please call us instead.';
    } finally {
      if (button) {
        button.disabled = false;
        if ('value' in button) button.value = original; else button.textContent = original;
      }
    }
  }, true);
})();
