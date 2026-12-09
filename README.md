# LP Technology — Luan Patrick

Site corporativo multipágina em Next.js App Router e React. Não utiliza HTML injetado, bibliotecas externas de interface ou CDN para fontes. Componentes de navegação, foto, filtros e contato usam React; as páginas de conteúdo usam Server Components.

## Executar no Kali Linux

Requer Node.js 20.9+ (recomendado Node 22 LTS). Antes de alterar o domínio, preserve a foto **original**:

```bash
npm run photo
npm install
npm run dev
```

Abra http://localhost:3000. Se o download falhar, copie o arquivo `luan-patrick-profissional.png` do repositório/site atual para `public/luan-patrick-profissional.png`. O componente também tenta a URL pública original como fallback, mas ela pode deixar de existir após a troca de deploy. O arquivo da foto não está incluído no ZIP porque o ambiente de criação não conseguiu baixá-lo. Não use uma imagem gerada para substituí-la.

## Páginas

- `/`: apresentação institucional, fundador e projetos selecionados.
- `/solucoes`: seis áreas de serviço.
- `/setores`: 25 segmentos, organizados em cinco grupos.
- `/projetos`: onze projetos com filtro por categoria.
- `/projetos/[slug]`: página própria para cada projeto, com geração estática.
- `/sobre`: trajetória e foto original.
- `/contato`: formulário comercial que prepara um e-mail local, sem envio automático.

## Publicação

Execute `npm run build` e `npm start` para validar a versão de produção. Importe a pasta na Vercel como projeto Next.js. Faça o primeiro deploy em preview e mantenha a foto em `public/` antes de apontar o domínio. Não substitua os arquivos do projeto em produção sem backup. O ambiente de criação não tem acesso ao registro npm, portanto não foi executado o build completo.

## Conteúdo

Edite `lib/content.js` para atualizar serviços, projetos, tecnologias e status; os setores estão em `lib/sectors.js`. A identidade visual está em `app/globals.css`; informações profissionais em `app/sobre/page.jsx` e `app/page.jsx`. As capas são ilustrações gráficas, não screenshots. Confirme autorização para publicar projetos institucionais e a informação sobre as 13 unidades. A formação acadêmica foi mantida de forma conservadora: ADS e especialização em Segurança da Informação; confirme titulações adicionais antes de publicar. LP Technology é proposta de marca e não razão social verificada. O contato comercial foi preservado do site original. Não há integração com CRM, servidor de envio de e-mails nem analytics.

## Atualização V3
A seção de tecnologias em `/sobre` foi organizada em seis grupos. Edite `technologyGroups` em `lib/content.js`; tecnologias alternativas ficam marcadas com contorno tracejado e não representam experiência comprovada.

## Atualização V4
Catálogo de 25 setores e 125 possibilidades de solução. Navegação por grupos, atalhos na página inicial e seleção automática do setor no formulário comercial. As possibilidades não representam experiência comprovada em todos os segmentos.

### V4.1
Corrige a quebra de linha e a responsividade da navegação de mercados. As regras do menu principal agora são restritas a #mainnav.
