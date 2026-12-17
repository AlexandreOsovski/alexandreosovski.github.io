/** Textos gerados pelo JS, por idioma da página (<html lang>). */
const STRINGS = {
  en: {
    menuOpen: 'Open menu',
    menuClose: 'Close menu',
    name: 'Please enter your name.',
    email: 'Please enter a valid email.',
    message: (min) => `Tell me a bit more about the project (at least ${min} characters).`,
    count: (n) => `${n} characters`,
    countMin: (n, min) => `${n} / ${min} minimum`,
    subject: (type) => `New project: ${type}`,
    body: { name: 'Name', email: 'Email', company: 'Company', type: 'Project type' },
    mailto: (email) => `Your email app should open with the message ready. If nothing happens, write to ${email}.`,
    sending: 'Sending…',
    sent: 'Message sent. I will get back to you soon.',
    failed: (email) => `Could not send right now. Try again or write to ${email}.`,
    submit: 'Send message',
  },
  pt: {
    menuOpen: 'Abrir menu',
    menuClose: 'Fechar menu',
    name: 'Informe seu nome.',
    email: 'Informe um e-mail válido.',
    message: (min) => `Conte um pouco mais sobre o projeto (mínimo de ${min} caracteres).`,
    count: (n) => `${n} caracteres`,
    countMin: (n, min) => `${n} / ${min} mínimo`,
    subject: (type) => `Novo projeto: ${type}`,
    body: { name: 'Nome', email: 'E-mail', company: 'Empresa', type: 'Tipo de projeto' },
    mailto: (email) => `Abri seu aplicativo de e-mail com a mensagem pronta. Se nada acontecer, escreva para ${email}.`,
    sending: 'Enviando…',
    sent: 'Mensagem enviada. Respondo em breve.',
    failed: (email) => `Não foi possível enviar agora. Tente novamente ou escreva para ${email}.`,
    submit: 'Enviar mensagem',
  },
};

export const t = STRINGS[document.documentElement.lang.startsWith('pt') ? 'pt' : 'en'];
