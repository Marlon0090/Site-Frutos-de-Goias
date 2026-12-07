ROULETA PREMIADA — FRUTOS DE GOIÁS SOROCABA
=============================================

ATUALIZAÇÕES DESTA VERSÃO
- Cadastro em pop-up (modal) com apenas o nome.
- Ao enviar o nome, o pop-up fecha.
- Cliente gira clicando no botão central da roleta (ou na roleta).
- Resultado mantém o cartão de prêmio e código.
- Ação principal: "Enviar prêmio para WhatsApp".
- Ao clicar, abre o WhatsApp em nova aba e redireciona a aba da roleta
  para https://frutosdegoiassorocaba.com/
- Marca alterada para Frutos de Goiás.
- Espaços reservados para inserir a logo.

ARQUIVOS
- index.html, style.css, script.js, config.js
- Code.gs: esqueleto inicial de backend Google Apps Script
- privacidade.html: minuta de privacidade

TESTE
Extraia o ZIP e abra index.html no navegador. O site inicia em modo de
pré-visualização. O resultado/código local é apenas demonstrativo e não deve
ser utilizado numa campanha real.

IMPORTANTE SOBRE IDENTIFICAÇÃO
Como o formulário agora pede somente o nome, não há identificador confiável
para impedir uma segunda participação: nomes podem se repetir ou ser alterados.
O bloqueio de nome no navegador/backend é apenas uma barreira simples e não
substitui verificação. Para uma campanha real, recomendo um código de uso único,
telefone validado ou outro identificador e armazenamento no backend.

WHATSAPP
O clique abre uma conversa com mensagem pronta no WhatsApp comercial e
redireciona a aba original para o site inicial. O navegador não consegue
confirmar se o cliente realmente enviou a mensagem; o redirecionamento ocorre
após abrir o link.

LOGO
Substitua os blocos "INSIRA SUA LOGO AQUI" e "ESPAÇO PARA LOGO" por uma imagem
da marca, por exemplo <img src="logo-frutos.png" alt="Frutos de Goiás">,
e adicione o arquivo da logo à pasta.

PRODUÇÃO
O backend precisa ser integrado e testado no domínio real. Não exponha senha
administrativa ou tokens no JavaScript público. Antes de lançar, valide o
regulamento, eventual autorização promocional e a política de privacidade.
