/**
 * Formulário de contato.
 * - Validação acessível, com mensagem de erro sob cada campo.
 * - Se o <form> tiver data-endpoint (ex.: Formspree, API própria), envia JSON via fetch.
 * - Sem endpoint configurado, abre o cliente de e-mail com a mensagem já preenchida.
 * - Links de serviço com [data-service] pré-selecionam o tipo de projeto.
 */
import { t } from './i18n.js';

const CONTACT_EMAIL = 'contato@seudominio.com.br';
const MIN_MESSAGE = 20;

const rules = {
  nome: (v) => (v.trim().length >= 2 ? '' : t.name),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : t.email),
  mensagem: (v) => (v.trim().length >= MIN_MESSAGE
    ? ''
    : t.message(MIN_MESSAGE)),
};

export function initForm() {
  const form = document.querySelector('[data-form]');
  if (!form) return;

  const status = form.querySelector('[data-status]');
  const submit = form.querySelector('[data-submit]');
  const counter = form.querySelector('[data-count]');
  const message = form.elements.mensagem;

  const validateField = (name) => {
    const input = form.elements[name];
    const error = rules[name](input.value);
    const field = input.closest('.field');
    field.classList.toggle('is-invalid', Boolean(error));
    input.setAttribute('aria-invalid', String(Boolean(error)));
    form.querySelector(`#${input.id}-err`).textContent = error;
    return !error;
  };

  Object.keys(rules).forEach((name) => {
    const input = form.elements[name];
    input.addEventListener('blur', () => { if (input.value) validateField(name); });
    input.addEventListener('input', () => {
      if (input.closest('.field').classList.contains('is-invalid')) validateField(name);
    });
  });

  const updateCount = () => {
    const n = message.value.trim().length;
    counter.textContent = n >= MIN_MESSAGE ? t.count(n) : t.countMin(n, MIN_MESSAGE);
    counter.classList.toggle('is-ok', n >= MIN_MESSAGE);
  };
  message.addEventListener('input', updateCount);
  updateCount();

  // Pré-seleção a partir dos cards de serviço.
  document.querySelectorAll('[data-service]').forEach((link) => {
    link.addEventListener('click', () => {
      const type = link.dataset.service;
      const radio = type && form.querySelector(`input[name="tipo"][value="${type}"]`);
      if (radio) radio.checked = true;
    });
  });

  const setStatus = (text, kind) => {
    status.textContent = text;
    status.className = `form__status${kind ? ` is-${kind}` : ''}`;
  };

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    setStatus('', '');

    const results = Object.keys(rules).map(validateField);
    if (results.includes(false)) {
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      firstInvalid?.focus();
      return;
    }

    const data = Object.fromEntries(new FormData(form));
    const endpoint = form.dataset.endpoint;

    if (!endpoint) {
      const subject = t.subject(data.tipo);
      const body = [
        `${t.body.name}: ${data.nome}`,
        `${t.body.email}: ${data.email}`,
        data.empresa ? `${t.body.company}: ${data.empresa}` : null,
        `${t.body.type}: ${data.tipo}`,
        '',
        data.mensagem,
      ].filter((line) => line !== null).join('\n');
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setStatus(t.mailto(CONTACT_EMAIL), 'success');
      return;
    }

    submit.disabled = true;
    submit.querySelector('span').textContent = t.sending;
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error(String(response.status));
      form.reset();
      updateCount();
      setStatus(t.sent, 'success');
    } catch {
      setStatus(t.failed(CONTACT_EMAIL), 'error');
    } finally {
      submit.disabled = false;
      submit.querySelector('span').textContent = t.submit;
    }
  });
}
