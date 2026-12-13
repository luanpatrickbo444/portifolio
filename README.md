# LP Global Affairs

Use Node.js 22 ou 24 com npm. Na pasta do projeto, rode `npm ci && npm run dev` e acesse http://127.0.0.1:3000/pt. Para produção, rode `npm run build && npm start`.

- app/site.jsx reúne a página inicial e a navegação. app/information/contact.jsx contém o formulário e o número de WhatsApp. app/information/copy.js contém os termos e a privacidade em PT e EN. O envio depende de confirmação no aplicativo.
- app/data.js contém áreas e coordenadas aproximadas dos países. O globo usa Natural Earth via world-atlas.
- app/style.css controla cores, tipografia, movimentos e layout. Imagens geradas para o projeto estão em public. Fontes servidas localmente via Fontsource.
- Antes de publicar, valide textos institucionais, termos de uso e política de privacidade. O formulário monta um link do WhatsApp com os dados preenchidos. Evite informações sensíveis.

## Edição internacional V2

A informação de atuação em mais de 160 países foi fornecida pela LP. As imagens, pontos e conexões do globo da abertura são ilustrativos. Os oito destinos em destaque não representam uma lista completa de cobertura. O link /pt/contact?country=8 abre a opção de informar um país livremente.

## V3

- app/network.jsx anima os pontos do globo.
- app/guide.jsx contém os relógios e o guia de duas etapas. A seleção é transmitida por índices na URL. Ao reordenar serviços ou países, revise também o guia e as opções do formulário.
- O fundo orbital é uma ilustração gerada. Os relógios usam o horário do dispositivo e os fusos de São Paulo, Londres e Dubai. As cidades não representam escritórios.
- A preferência do sistema por movimento reduzido desativa a transformação para 160+. A mensagem de cobertura continua disponível nos textos e na galeria.
