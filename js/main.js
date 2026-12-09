// Menu responsivo e mensagem do formulário de contato
const botaoMenu = document.querySelector('.nav-toggle');
const menu = document.querySelector('.main-nav');

if (botaoMenu && menu) {
  botaoMenu.addEventListener('click', () => {
    const aberto = menu.classList.toggle('is-open');
    botaoMenu.setAttribute('aria-expanded', String(aberto));
  });
}

const formulario = document.querySelector('#form-contato');
if (formulario) {
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    const nome = formulario.querySelector('#nome').value.trim();
    formulario.querySelector('.form__feedback').textContent =
      `Obrigado, ${nome}! Sua mensagem foi enviada.`;
    formulario.reset();
  });
}
