import {
  ArrowRight, BadgeCheck, BarChart3, BriefcaseBusiness, Check, ChevronRight,
  CloudCog, Code2, ExternalLink, FileLock2, Globe2, GraduationCap, HeartPulse,
  Landmark, Mail, Menu, Microscope, Network, Scale, ShieldCheck,
  Stethoscope, Workflow,
} from "lucide-react";

const emailContato = "mailto:comercial@luanpatrick.com.br?subject=Solicita%C3%A7%C3%A3o%20de%20projeto&body=Ol%C3%A1%2C%20Luan!%20Conheci%20seu%20trabalho%20pelo%20site%20e%20quero%20conversar%20sobre%20um%20projeto.";

const services = [
  { icon: Globe2, number: "01", title: "Sites que geram negócios", text: "Sites institucionais, landing pages e portais pensados para transmitir autoridade e transformar visitas em contatos.", items: ["Design responsivo", "SEO e performance", "Integração com WhatsApp"] },
  { icon: Workflow, number: "02", title: "Sistemas sob medida", text: "Plataformas que organizam processos, reduzem tarefas manuais e acompanham o crescimento da sua operação.", items: ["Painéis administrativos", "Portais de clientes", "Fluxos e permissões"] },
  { icon: CloudCog, number: "03", title: "Automação e integrações", text: "Conexão entre ferramentas, dados e equipes para eliminar retrabalho e dar visibilidade à gestão.", items: ["APIs e integrações", "Relatórios automáticos", "Dados em nuvem"] },
  { icon: ShieldCheck, number: "04", title: "Segurança desde o projeto", text: "Arquitetura com autenticação, controle de acesso e proteção de dados incorporados desde o início.", items: ["LGPD por concepção", "RBAC e auditoria", "Backup e recuperação"] },
];

const sectors = [
  { icon: Scale, label: "Advocacias", text: "Portal de clientes, gestão de documentos, atendimento e presença digital de autoridade." },
  { icon: Stethoscope, label: "Consultórios", text: "Agendamento, captação, comunicação com pacientes e organização da rotina clínica." },
  { icon: Microscope, label: "Laboratórios", text: "Fluxos operacionais, acesso a resultados, integrações e painéis de acompanhamento." },
  { icon: BriefcaseBusiness, label: "Empresas", text: "Sistemas internos, automações, dashboards e experiências digitais para clientes." },
];

const cases = [
  { tag: "Cybersecurity & educação", title: "FortifySec", description: "Plataforma prática de cibersegurança com cursos, laboratórios, CTF, ranking e ambiente empresarial de talentos.", accent: "case-blue", icon: FileLock2, meta: "Next.js · Supabase · Pagamentos" },
  { tag: "Cloud & proteção de dados", title: "Fortify Cloud", description: "Portal corporativo para gestão de backup, recuperação, alertas, relatórios e suporte integrado à Acronis.", accent: "case-cyan", icon: CloudCog, meta: "BaaS · DRaaS · API Acronis" },
  { tag: "Logística & operação", title: "LBX Transportes", description: "Experiência digital institucional para uma operação logística com foco em expansão, parceiros e credibilidade.", accent: "case-navy", icon: Network, meta: "Next.js · UX · Responsivo" },
  { tag: "Inovação industrial", title: "Fortify — Petrobras/SENAI", description: "Solução de autenticação e controle de acesso para óculos inteligentes em ambiente industrial imersivo.", accent: "case-green", icon: BadgeCheck, meta: "WebXR · MFA · Geofencing" },
];

export default function Home() {
  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#inicio" aria-label="Luan Patrick — início">
          <span className="brand-mark">LP</span>
          <span className="brand-copy"><strong>Luan Patrick</strong><small>Desenvolvimento de sistemas</small></span>
        </a>
        <nav className="desktop-nav" aria-label="Navegação principal">
          <a href="#solucoes">Soluções</a><a href="#setores">Setores</a><a href="#projetos">Projetos</a><a href="#sobre">Sobre</a>
        </nav>
        <a className="button button-sm header-cta" href={emailContato}>Falar sobre um projeto <ArrowRight size={16} /></a>
        <details className="mobile-menu">
          <summary aria-label="Abrir menu"><Menu size={23} /></summary>
          <div className="mobile-menu-panel">
            <a href="#solucoes">Soluções</a><a href="#setores">Setores</a><a href="#projetos">Projetos</a><a href="#sobre">Sobre</a>
            <a href={emailContato}>Falar sobre um projeto</a>
          </div>
        </details>
      </header>

      <section className="hero" id="inicio">
        <div className="hero-grid" aria-hidden="true" />
        <div className="hero-content container">
          <div className="hero-copy">
            <div className="eyebrow"><span /> Tecnologia para negócios que querem avançar</div>
            <h1>Transformo processos em <span>soluções digitais</span> que geram resultado.</h1>
            <p className="hero-lead">Sites, sistemas e automações sob medida para empresas que precisam vender mais, organizar a operação e atender melhor.</p>
            <div className="hero-actions">
              <a className="button" href={emailContato}>Solicitar uma análise <ArrowRight size={18} /></a>
              <a className="text-link" href="#projetos">Ver projetos <ChevronRight size={18} /></a>
            </div>
            <div className="trust-row">
              <div><ShieldCheck size={20} /><span><strong>Segurança</strong> por concepção</span></div>
              <div><Code2 size={20} /><span><strong>Tecnologia</strong> sob medida</span></div>
              <div><GraduationCap size={20} /><span><strong>Instrutor SENAI</strong> programação e gestão</span></div>
            </div>
          </div>
          <div className="hero-visual">
            <img src="/hero-tech.png" alt="Painéis digitais representando segurança, dados e automação" />
            <div className="visual-card card-security"><span><ShieldCheck size={18} /></span><div><small>Arquitetura</small><strong>Segura e escalável</strong></div></div>
            <div className="visual-card card-stack"><div className="stack-icons"><span>N</span><span>TS</span><span>DB</span></div><div><small>Stack moderna</small><strong>Da ideia à produção</strong></div></div>
          </div>
        </div>
        <div className="hero-strip"><div className="container strip-inner">
          <span>Soluções para</span><div><Landmark size={19} /> Escritórios</div><div><HeartPulse size={19} /> Saúde</div><div><Microscope size={19} /> Laboratórios</div><div><BriefcaseBusiness size={19} /> Empresas</div>
        </div></div>
      </section>

      <section className="section solutions" id="solucoes"><div className="container">
        <div className="section-heading split-heading"><div><p className="section-kicker">Como posso ajudar</p><h2>Tecnologia que resolve<br />problemas de verdade.</h2></div><p>Do primeiro diagnóstico à implantação, cada solução é desenhada em torno da sua operação — sem pacotes genéricos e sem complexidade desnecessária.</p></div>
        <div className="services-grid">{services.map((service) => { const Icon = service.icon; return <article className="service-card" key={service.title}><span className="service-number">{service.number}</span><div className="icon-box"><Icon size={25} /></div><h3>{service.title}</h3><p>{service.text}</p><ul>{service.items.map((item) => <li key={item}><Check size={15} /> {item}</li>)}</ul></article>; })}</div>
      </div></section>

      <section className="section sectors" id="setores"><div className="container sectors-layout">
        <div className="sectors-copy"><p className="section-kicker light">Especialização por contexto</p><h2>Entendo que cada setor tem suas próprias regras.</h2><p>Dados sensíveis, confiança, agilidade e uma experiência clara para o cliente. A tecnologia precisa respeitar o seu negócio — não o contrário.</p><a className="button button-light" href={emailContato}>Conversar sobre meu setor <ArrowRight size={18} /></a></div>
        <div className="sector-grid">{sectors.map((sector) => { const Icon = sector.icon; return <article key={sector.label}><Icon size={26} /><h3>{sector.label}</h3><p>{sector.text}</p></article>; })}</div>
      </div></section>

      <section className="section projects" id="projetos"><div className="container">
        <div className="section-heading project-heading"><div><p className="section-kicker">Projetos selecionados</p><h2>Estratégia, código e<br />produto no mesmo projeto.</h2></div><p>Experiências construídas para diferentes mercados e desafios — de segurança da informação à logística.</p></div>
        <div className="cases-grid">{cases.map((project) => { const Icon = project.icon; return <article className={`case-card ${project.accent}`} key={project.title}><div className="case-top"><span>{project.tag}</span><ExternalLink size={18} /></div><div className="case-art" aria-hidden="true"><Icon size={46} strokeWidth={1.5} /><span className="art-line one" /><span className="art-line two" /><span className="art-dot" /></div><h3>{project.title}</h3><p>{project.description}</p><small>{project.meta}</small></article>; })}</div>
      </div></section>

      <section className="section about" id="sobre"><div className="container about-grid">
        <div className="about-profile"><img className="profile-photo" src="/luan-patrick-profissional.png" alt="Luan Patrick Boraschi Santos, desenvolvedor e instrutor do SENAI" /><div className="profile-caption"><span>Desenvolvedor & instrutor SENAI</span><h3>Luan Patrick<br />Boraschi Santos</h3><p>Programação · Informática · Administração</p></div></div>
        <div className="about-copy"><p className="section-kicker">Sobre mim</p><h2>Tecnologia, visão de negócio e a experiência de quem também forma profissionais.</h2><p>Sou formado em Análise e Desenvolvimento de Sistemas e atuo como <strong>instrutor do SENAI nas áreas de programação, informática e administração</strong>. Também sou <strong>mestre em Cibersegurança</strong> e atualmente curso <strong>mestrado em Matemática</strong>. Essa trajetória reúne conhecimento técnico avançado, didática e compreensão prática dos processos empresariais.</p><p>Desenvolvo produtos digitais completos — da estratégia à implantação — traduzindo problemas complexos em soluções claras, seguras e fáceis de usar. Meu trabalho começa entendendo o negócio e termina com uma solução pronta para gerar resultado e crescer.</p><div className="profile-highlights"><div><GraduationCap size={21} /><span><strong>Instrutor SENAI</strong>Programação, informática e administração</span></div><div><ShieldCheck size={21} /><span><strong>Mestre em Cibersegurança</strong>Especialização em proteção digital</span></div><div><BarChart3 size={21} /><span><strong>Mestrado em Matemática</strong>Formação atualmente em andamento</span></div></div><div className="skills"><span>Next.js</span><span>React</span><span>TypeScript</span><span>Supabase</span><span>APIs</span><span>Cloud</span><span>UX/UI</span><span>Segurança</span></div></div>
      </div></section>

      <section className="process-section"><div className="container">
        <div className="section-heading centered"><p className="section-kicker">Um processo simples e transparente</p><h2>Da conversa à solução em quatro etapas.</h2></div>
        <div className="process-grid">{[["01","Diagnóstico","Entendo o cenário, as prioridades e o resultado esperado."],["02","Proposta","Definimos escopo, prazo, investimento e entregas com clareza."],["03","Desenvolvimento","Você acompanha a evolução e valida cada etapa importante."],["04","Entrega e evolução","Publicação, orientação de uso e suporte para os próximos passos."]].map(([n,title,text]) => <article key={n}><span>{n}</span><h3>{title}</h3><p>{text}</p></article>)}</div>
      </div></section>

      <section className="contact-section" id="contato"><div className="contact-orb one" /><div className="contact-orb two" /><div className="container contact-inner"><div><p className="section-kicker light">Vamos tirar sua ideia do papel?</p><h2>Conte o que sua empresa precisa.<br />Eu ajudo a transformar em solução.</h2></div><div className="contact-actions"><a className="button button-white" href={emailContato}><Mail size={19} /> comercial@luanpatrick.com.br</a></div></div></section>

      <footer><div className="container footer-main"><a className="brand footer-brand" href="#inicio"><span className="brand-mark">LP</span><span className="brand-copy"><strong>Luan Patrick</strong><small>Desenvolvimento de sistemas</small></span></a><p>Sites, sistemas e automações que ajudam empresas a crescer com tecnologia.</p><div className="footer-links"><a href="#solucoes">Soluções</a><a href="#projetos">Projetos</a><a href="#sobre">Sobre</a><a href="#contato">Contato</a></div></div><div className="container footer-bottom"><span>© 2026 Luan Patrick Boraschi Santos.</span><span>comercial@luanpatrick.com.br</span></div></footer>
    </main>
  );
}
