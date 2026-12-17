/**
 * Formulário de contato.
 * - Validação acessível, com mensagem de erro sob cada campo.
 * - Se o <form> tiver data-endpoint (ex.: Formspree, API própria), envia JSON via fetch.
 * - Sem endpoint configurado, abre o cliente de e-mail com a mensagem já preenchida.
 * - Links de serviço com [data-service] pré-selecionam o tipo de projeto.
 */
const CONTACT_EMAIL = 'contato@seudominio.com.br';
const MIN_MESSAGE = 20;

const SERVICE_TO_TYPE = {
  'Sistemas sob medida': 'Sistema sob medida',
  'Aplicação web': 'Aplicação web',
  'Backend para apps': 'Backend para apps',
  APIs: 'APIs e integrações',
  'Microsserviços': 'APIs e integrações',
  'Integrações': 'APIs e integrações',
  'Automações': 'APIs e integrações',
  'Testes e performance': 'Performance e testes',
};

const rules = {
  nome: (v) => (v.trim().length >= 2 ? '' : 'Informe seu nome.'),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Informe um e-mail válido.'),
  mensagem: (v) => (v.trim().length >= MIN_MESSAGE
    ? ''
    : `Conte um pouco mais sobre o projeto (mínimo de ${MIN_MESSAGE} caracteres).`),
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
    counter.textContent = n >= MIN_MESSAGE ? `${n} caracteres` : `${n} / ${MIN_MESSAGE} mínimo`;
    counter.classList.toggle('is-ok', n >= MIN_MESSAGE);
  };
  message.addEventListener('input', updateCount);
  updateCount();

  // Pré-seleção a partir dos cards de serviço.
  document.querySelectorAll('[data-service]').forEach((link) => {
    link.addEventListener('click', () => {
      const type = SERVICE_TO_TYPE[link.dataset.service];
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
      const subject = `Novo projeto: ${data.tipo}`;
      const body = [
        `Nome: ${data.nome}`,
        `E-mail: ${data.email}`,
        data.empresa ? `Empresa: ${data.empresa}` : null,
        `Tipo de projeto: ${data.tipo}`,
        '',
        data.mensagem,
      ].filter((line) => line !== null).join('\n');
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setStatus('Abrimos seu aplicativo de e-mail com a mensagem pronta. Se nada acontecer, escreva para ' + CONTACT_EMAIL + '.', 'success');
      return;
    }

    submit.disabled = true;
    submit.querySelector('span').textContent = 'Enviando…';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error(String(response.status));
      form.reset();
      updateCount();
      setStatus('Mensagem enviada. Respondemos em até um dia útil.', 'success');
    } catch {
      setStatus(`Não foi possível enviar agora. Tente novamente ou escreva para ${CONTACT_EMAIL}.`, 'error');
    } finally {
      submit.disabled = false;
      submit.querySelector('span').textContent = 'Enviar mensagem';
    }
  });
}
