# LBX Transportes Aquaviários e Terrestres

Site em português feito com Next.js 16, App Router, React 19 e TypeScript. A viagem ilustrativa sai de uma fazenda em Mato Grosso, passa pelo Porto de Santos, cruza o Atlântico e termina com a descarga em Roterdã, nos Países Baixos.

A pasta `public/` já contém as imagens, a fonte Manrope, sua licença, a marca e a trilha. Basta ter Node.js e npm para rodar a página. A primeira instalação precisa de internet para baixar as dependências.

## Rodar localmente

Use Node.js 24, versão indicada em `.nvmrc`. O projeto aceita Node.js a partir da versão 22.14. Na pasta onde você baixou o ZIP, execute os comandos abaixo.

```bash
unzip -n 'LBX_Transportes_NextJS_V3*.zip'
cd lbx-transportes-v3
npm ci
npm run dev
```

Abra [localhost na porta 3000](http://localhost:3000). Para usar outra porta, execute `npm run dev -- -p 3100`. Se você já extraiu o projeto, abra o terminal na pasta que contém o arquivo `package.json` principal e comece em `npm ci`.

## Conferir a versão de produção

Encerre o servidor de desenvolvimento com Ctrl+C e execute os comandos a partir da raiz do projeto.

```bash
npm test
npm run typecheck
npm run build
npm start
```

Para publicar em uma hospedagem compatível com Next.js, selecione a pasta `lbx-transportes-v3` como raiz. Use `npm ci` na instalação e `npm run build` no build. O servidor de produção inicia com `npm start`. Os scripts do projeto usam Webpack para empacotar o Web Worker. Hospede na raiz do domínio, pois os recursos de `public/` usam caminhos absolutos.

## Contato e cotação

O formulário prepara uma mensagem com origem, destino, modal e dados da carga. O visitante pode editar os dados, copiar o texto ou abrir o WhatsApp para revisar e enviar. Enquanto o telefone estiver vazio, o WhatsApp abrirá a seleção de contato. Não há envio automático, cálculo de preço, banco de dados ou registro de pedidos no servidor.

Para direcionar o pedido ao número comercial da LBX, copie o modelo e edite o novo arquivo.

```bash
cp .env.example .env.local
```

Preencha `NEXT_PUBLIC_WHATSAPP` com o código do país, DDD e telefone, usando somente dígitos. Essa informação é pública. Reinicie o servidor de desenvolvimento. Em produção, defina a mesma variável na hospedagem e refaça o build.

## Interação

- **Iniciar viagem** reproduz o percurso em 38 segundos. Os botões permitem pausar, continuar e rever a viagem.
- **Rolagem vertical** controla a posição da carga. Ao assumir o controle, a página usa o instante atual da animação como ponto de partida.
- **Etapas** levam à visão geral, fazenda, embarque, travessia ou desembarque. O marcador acompanha o contêiner vermelho.
- **Arrastar** move a câmera. No celular, arraste na horizontal para explorar e use a vertical para rolar. A mira centraliza a cena. Os botões de mais e menos controlam o zoom.
- **Som** começa desligado. A trilha é opcional. A cena e o áudio são suspensos com a página oculta, fora da área visível ou com o diálogo de cotação aberto.
- **Movimento reduzido** respeita a preferência do sistema. As etapas mostram cenas estáticas e o botão de reprodução permite iniciar a viagem manualmente.

## Onde editar

| Arquivo | Conteúdo |
| --- | --- |
| `app/page.tsx` | Página, navegação, controles de viagem e áudio |
| `app/globals.css` | Cores, tipografia, painel e telas menores |
| `components/stories.ts` | Textos e nomes das etapas |
| `components/Solutions.tsx` | Serviços, apresentação e dúvidas frequentes |
| `components/Quote.tsx` | Cotação e mensagem do WhatsApp |
| `animation/route.mjs` | Duração, posição da carga, guindastes, câmera e relógio |
| `animation/renderer.mjs` | Projeção das camadas, sombras, água, tráfego e marcador |
| `animation/engine.mjs` | Desenho por quadro, transições e controles |
| `animation/connect.ts` | Rolagem, toque, redimensionamento, visibilidade e integração com o navegador |
| `animation/paint.worker.mjs` | Carregamento das imagens e desenho em segundo plano |
| `tests/route.test.mjs` | Testes do movimento, enquadramento, comandos e imagens |
| `artwork/` | Fontes da maquete, da trilha e do vídeo opcional |

## Ajustes da terceira versão

Os três guindastes de cada terminal ficam ancorados no cais durante toda a viagem. A rolagem e o zoom movem a câmera. Cada parte visível do guindaste mantém sua opacidade mesmo quando a estrutura ultrapassa a borda da tela.

## Ajustes da segunda versão

A carreta carregada usa uma única imagem até a retirada do contêiner, com cabine, rodas e chassi completos. A estrutura do guindaste foi separada em apoios traseiros, apoios dianteiros e lança. A câmera considera as extremidades do equipamento. Em telas estreitas o enquadramento privilegia o guindaste que movimenta a carga.

Mantenha a pasta da versão anterior para preservar eventuais personalizações locais. Se você configurou o número comercial em `.env.local`, copie esse arquivo para a nova pasta.

## Como funciona a animação

A maquete usa camadas transparentes renderizadas no Blender e compostas em tempo real no Canvas 2D, com projeção isométrica fixa. A função `pose(t)` calcula a posição do contêiner no mesmo referencial dos veículos e dos guindastes. A câmera e o marcador usam essa mesma posição.

| Instante | Transferência |
| --- | --- |
| 13,74 s | Carreta para guindaste em Santos |
| 18,87 s | Guindaste para convés |
| 31,53 s | Convés para guindaste em Roterdã |
| 36,86 s | Guindaste para o cais de destino |

A velocidade acompanha o tempo entre quadros. Nas trocas de etapa mais longas, o desenho anterior se dissolve sobre a nova cena. Quando o navegador permite, o Worker desenha em um OffscreenCanvas. Em outros navegadores, a página utiliza o mesmo motor no Canvas principal. O arquivo de vídeo é independente da animação interativa e não é baixado pelos visitantes.

## Recriar as imagens iniciais ou a prévia em MP4

Os comandos opcionais abaixo usam um pacote separado de ferramentas em `artwork/`. Instale também o FFmpeg com suporte a H.264 e AAC para gerar o vídeo.

```bash
npm --prefix artwork ci
npm --prefix artwork run posters
npm --prefix artwork run video
```

O último comando cria `LBX_Viagem.mp4` na raiz em 1920 × 1080, a 30 quadros por segundo. A prévia usa a câmera centralizada e inclui um segundo no início e dois no fim. O site adapta o enquadramento ao espaço disponível para o painel.

## Recriar a arte e a música do zero

Este processo opcional sobrescreve os arquivos correspondentes em `public/`. As fontes de arte foram preparadas para Linux com Blender, Cycles e a fonte Liberation Sans Bold em `/usr/share/fonts/truetype/liberation2/` ou `/usr/share/fonts/truetype/liberation/`. A finalização usa Python com NumPy, SciPy, Pillow e o módulo `oidn` com a biblioteca Open Image Denoise. Os arquivos intermediários são PNGs em `/tmp/`. A maquete é criada por código a cada execução do Blender.

```bash
N=5 blender -b -t 8 -P artwork/scene.py -- world
N=10 blender -b -t 8 -P artwork/scene.py -- parts
python3 artwork/finish.py agua br nl navio ilha portico apoios lanca guincho cabine reboque trem vagao carga carreta carregada terra mar
npm --prefix artwork run posters
```

A música pode ser gerada separadamente com Python, NumPy, SciPy e FFmpeg.

```bash
(cd artwork && python3 score.py)
ffmpeg -y -i artwork/score.wav -b:a 160k public/trilha.mp3
```

O trajeto é ilustrativo. Confirme rotas atendidas, marca, contato e condições comerciais com a LBX antes de divulgar a página.
