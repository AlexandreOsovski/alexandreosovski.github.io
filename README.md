# XPRZ — site institucional

Site estático (HTML, CSS e JavaScript puros, sem build e sem dependências).

## Rodar localmente

```bash
cd software-house
python3 -m http.server 5173   # ou: npx serve .
# abra http://localhost:5173
```

Os scripts usam ES modules, então abra via servidor HTTP (não por `file://`).

## Estrutura

```
index.html            # todas as seções (hero, sobre, serviços, soluções, processo, diferenciais, contato, footer)
css/main.css          # tokens → base → layout → componentes → seções → movimento → responsivo (BEM)
css/theme-xprz.css    # versão com as cores da marca XPRZ, ativada por ?tema=xprz
js/main.js            # inicialização
js/modules/
  header.js           # header fixo, inversão sobre seções escuras, link ativo
  menu.js             # menu mobile acessível (Esc, foco preso)
  field.js            # campo de pontos animado do hero (canvas, pausa fora da tela)
  process.js          # abas do processo (WAI-ARIA, setas do teclado)
  form.js             # validação e envio do formulário
favicon.svg, robots.txt, sitemap.xml
```

## Antes de publicar

- **Publicação:** GitHub Pages em https://alexandreosovski.github.io/software-house/ (branch `main`, raiz).
  Ao usar domínio próprio, troque a URL em `index.html` (canonical/og), `robots.txt` e `sitemap.xml`.
- **E-mail:** confirme `contato@xprz.com.br` em `index.html` e `js/modules/form.js` (`CONTACT_EMAIL`).
- **Formulário:** sem configuração, ele abre o cliente de e-mail com a mensagem pronta. Para envio
  direto, adicione `data-endpoint="https://..."` ao `<form>` (Formspree, Getform ou uma API própria
  que aceite JSON via POST).
- **Imagem de compartilhamento:** adicione `share.jpg` (1200×630) na raiz.
