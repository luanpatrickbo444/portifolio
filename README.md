# LP Technology — Luan Patrick

Site corporativo multipágina em Next.js App Router e React. Não utiliza HTML injetado, bibliotecas externas de interface ou CDN para fontes. Componentes de navegação, foto, filtros e contato usam React; as páginas de conteúdo usam Server Components.

## Executar no Kali Linux

Requer Node.js 20.9+ (recomendado Node 22 LTS). A nova fotografia aprovada já está incluída em `public/luan-patrick-profissional.png`. Não é necessário executar `npm run photo`.

```bash
npm install
npm run dev
```

Abra http://localhost:3000. A fotografia fornecida pelo usuário está incluída no ZIP, sem retoques adicionais. As páginas em português e inglês usam o mesmo arquivo. Não execute `npm run photo` para evitar substituir a imagem pela versão que estiver publicada no domínio.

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

Edite `lib/content.js` para atualizar serviços, projetos, tecnologias e status; os setores estão em `lib/sectors.js`. A identidade visual está em `app/globals.css`; informações profissionais em `app/(pt)/sobre/page.jsx` e `app/(pt)/page.jsx`. As capas são ilustrações gráficas, não screenshots. O responsável pelo site confirmou a autorização de divulgação do projeto de gestão de atestados e frequência do SENAI Mato Grosso, com operação informada em 13 unidades. A autorização não foi verificada independentemente; não publique dados pessoais de alunos ou documentos internos. A formação acadêmica foi mantida de forma conservadora: ADS e especialização em Segurança da Informação; confirme titulações adicionais antes de publicar. LP Technology é proposta de marca e não razão social verificada. O contato comercial foi preservado do site original. Não há integração com CRM, servidor de envio de e-mails nem analytics.

## Atualização V3
A seção de tecnologias em `/sobre` foi organizada em seis grupos. Edite `technologyGroups` em `lib/content.js`; tecnologias alternativas ficam marcadas com contorno tracejado e não representam experiência comprovada.

## Atualização V4
Catálogo de 25 setores e 125 possibilidades de solução. Navegação por grupos, atalhos na página inicial e seleção automática do setor no formulário comercial. As possibilidades não representam experiência comprovada em todos os segmentos.

### V4.1
Corrige a quebra de linha e a responsividade da navegação de mercados. As regras do menu principal agora são restritas a #mainnav.

## V5 — Design corporativo editorial

Nova direção visual em azul-marinho, azul corporativo e branco, com cabeçalho fixo, hero editorial, moldura de liderança, cartões e capas conceituais de projetos, e padronização de todas as páginas. O CSS complementar `app/corporate.css` é importado depois de `globals.css`. A fotografia original, o conteúdo, os 25 segmentos e as rotas foram preservados; copie `public/luan-patrick-profissional.png` da instalação existente antes do deploy. Nenhuma imagem de projeto foi apresentada como screenshot real.

## V6 — Português, English e atendimento mundial

- As rotas originais permanecem em português; a versão inglesa está em `/en`, `/en/solutions`, `/en/industries`, `/en/projects`, `/en/about` e `/en/contact`. Cada estudo de caso possui versão correspondente sob `/en/projects/[slug]`.
- Seletor PT/EN no cabeçalho, com troca para a página equivalente e preservação de query string e hash na navegação normal. Rotas e documentos HTML independentes com `lang`, metadados, canonical e hreflang. Sitemap com 34 URLs.
- Traduções dos serviços, 25 setores, 125 soluções possíveis, 11 projetos, formulários e tecnologias. Conteúdo inglês em `lib/content-en.js`, `lib/sectors-en.js`, `components/en/` e `app/(en)/en/`. Mantenha os IDs e slugs consistentes ao atualizar as duas versões.
- Atendimento mundial remoto, a partir do Brasil, sem alegação de escritórios no exterior. Formulário inclui país/região.
- Extraia em uma pasta nova (`lp-technology-corporate-v6`) para não manter as páginas antigas, que conflitam com os novos route groups. Copie a fotografia da versão anterior para a nova pasta `public/`. O ZIP não contém o arquivo original.
- Validação realizada: transpile de JSX/JS com TypeScript e renderização simulada de 34 rotas, verificação dos links internos e 70 checagens de viewport em Chromium (320–1440 px). Não foi executado o build Next.js nem o teste de hidratação real por falta de dependências instaladas. Execute `npm install && npm run build` localmente antes de publicar.

## V6.1 — Aplicativos mobile / Mobile apps

- Nova solução comercial Android/iOS, com ícone próprio, na home, soluções e formulário em PT/EN.
- Nova categoria no ecossistema tecnológico com React Native, Expo, Flutter, Android Studio, Jetpack Compose, SwiftUI, Xcode, entre outras opções. Swift e Dart adicionados à lista de linguagens.
- As novas tecnologias mobile permanecem classificadas como alternativas conforme escopo, sem declarar experiência comprovada ou aplicativos já publicados.
- Atualização incremental: extraia sobre a pasta V6 existente. O ZIP não inclui nem substitui a fotografia original em public/. Execute npm run build localmente antes do deploy.

## V6.2 — Cloud Computing

Catálogo bilíngue AWS e Microsoft Azure com 13 famílias de serviços por provedor e práticas multicloud. Disponível em Sobre/About e Soluções/Solutions, com categorias expansíveis e referências aos catálogos oficiais. Serviços são opções avaliadas conforme o escopo, não certificações ou parcerias. Mantém a estrutura V6 e a fotografia local existente.

## V6.3 — Ruby e Ruby on Rails

- Ruby adicionado às linguagens de programação e Ruby on Rails aos frameworks de back-end, em português e inglês, como alternativas conforme o escopo.
- Preservados todos os demais recursos da V6.2.

## V6.4 — Página Sobre
Redesign restrito a `/sobre` e `/en/about`: perfil, credenciais, navegação por seção, sete categorias tecnológicas expansíveis e catálogo cloud recolhido. A fotografia existente e demais rotas foram preservadas.

## V6.9 — Presença internacional

- Presença empresarial no Brasil (Mato Grosso) e Estados Unidos (Miami, Flórida), conforme informação do fundador.
- Seção bilíngue na home e na página Sobre, indicador de dois países, cabeçalho, rodapé, contato e metadados atualizados. Não são informados endereços físicos, razão social ou número de registro.
- Fotografia e demais projetos preservados.

## V6.10 — Localização no Brasil

- Presença empresarial brasileira atualizada para Florianópolis, Santa Catarina, nas versões PT e EN. As referências ao SENAI Mato Grosso permanecem inalteradas.

## V6.11 — Localização nos Estados Unidos
- Presença empresarial em Miami, Flórida, nas versões PT e EN.
