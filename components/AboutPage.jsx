import Link from 'next/link';
import Icon from './Icon';
import PortraitPT from './Portrait';
import PortraitEN from './en/Portrait';
import * as PT from './UI';
import * as EN from './en/UI';
import {technologyGroups as techPT} from '../lib/content';
import {technologyGroups as techEN} from '../lib/content-en';
import {cloudCatalog} from '../lib/cloud';
import CloudStack from './CloudStack';
import '../app/about.css';

const copy = {
  pt: {
    label:'Sobre nós', title:'Engenharia de software com visão de negócio.', description:'Conheça a LP Technology, seu fundador e as competências que orientam nossas soluções para empresas em todo o mundo.',
    links:['Perfil profissional','Princípios','Tecnologias','Cloud Computing','Metodologia'],
    founder:'Fundador e desenvolvedor', name:'Luan Patrick Boraschi Santos',
    intro:'Formado em Análise e Desenvolvimento de Sistemas, especialista em Segurança da Informação e instrutor de tecnologia no SENAI.',
    bio:'Minha atuação reúne desenvolvimento de software, arquitetura de aplicações, bancos de dados, segurança, automação e ensino de tecnologia. Trabalho desde a análise de requisitos até a implantação, conectando as decisões técnicas às necessidades do negócio.',
    company:'A LP Technology reúne essas competências em uma atuação orientada a resultados, com transparência técnica e proximidade com o cliente.',
    credentials:[['book','Formação','Análise e Desenvolvimento de Sistemas'],['shield','Especialização','Segurança da Informação'],['case','Atuação profissional','Instrutor de tecnologia no SENAI']],
    global:'Do Brasil para o mundo', globalText:'Atendimento remoto a empresas de diferentes portes, setores e regiões.', contact:'Conversar sobre um projeto', projects:'Conhecer projetos',
    valuesKicker:'Nossa atuação', valuesTitle:'Princípios que orientam cada projeto.', values:[['shield','Segurança','Proteção de informações e controle de acesso desde a arquitetura.'],['grid','Qualidade técnica','Código organizado, decisões justificadas e evolução sustentável.'],['flow','Transparência','Escopo claro, diálogo direto e acompanhamento das entregas.']],
    techKicker:'Ecossistema tecnológico', techTitle:'Tecnologias e abordagens', techText:'Escolhemos a tecnologia conforme as necessidades, a segurança e a escala de cada solução. Explore as categorias para conhecer as ferramentas de projetos anteriores e as alternativas para novos projetos.',
    legend:['Ecossistema de atuação','Alternativa conforme escopo'], techCount:'tecnologias e práticas', explore:'Explorar categoria',
    cloudKicker:'Infraestrutura global', cloudTitle:'Cloud Computing & multicloud', cloudText:'Arquitetura, migração, segurança, modernização e operação de aplicações em nuvem. Explore o catálogo de serviços por provedor e família.', cloudCount:'serviços e ferramentas', cloudAction:'Explorar catálogo AWS e Azure', cloudHint:'Computação, redes, segurança, bancos de dados, IA e muito mais.'
  },
  en: {
    label:'About us', title:'Software engineering with a business perspective.', description:'Meet LP Technology, its founder and the capabilities behind our solutions for businesses worldwide.',
    links:['Professional profile','Principles','Technologies','Cloud Computing','Methodology'],
    founder:'Founder and developer', name:'Luan Patrick Boraschi Santos',
    intro:'Degree in Systems Analysis and Development, specialization in Information Security and technology instructor at SENAI.',
    bio:'My work combines software development, application architecture, databases, security, automation and technology education. From requirements analysis to deployment, I connect technical decisions with business needs.',
    company:'LP Technology brings these capabilities together in a results-oriented practice, with technical transparency and close client collaboration.',
    credentials:[['book','Education','Systems Analysis and Development'],['shield','Specialization','Information Security'],['case','Professional role','Technology instructor at SENAI']],
    global:'From Brazil to the world', globalText:'Remote services for businesses of different sizes, industries and regions.', contact:'Discuss a project', projects:'Explore our projects',
    valuesKicker:'Our approach', valuesTitle:'Principles that guide every project.', values:[['shield','Security','Information protection and access control from the architecture stage.'],['grid','Technical quality','Organized code, justified decisions and sustainable evolution.'],['flow','Transparency','Clear scope, direct communication and delivery tracking.']],
    techKicker:'Technology ecosystem', techTitle:'Technologies and approaches', techText:'We select technology according to the needs, security and scale of each solution. Explore the categories to discover tools used in previous projects and alternatives for future projects.',
    legend:['Technology ecosystem','Alternative depending on scope'], techCount:'technologies and practices', explore:'Explore category',
    cloudKicker:'Global infrastructure', cloudTitle:'Cloud Computing & multicloud', cloudText:'Cloud architecture, migration, security, modernization and application operations. Explore the service catalog by provider and family.', cloudCount:'services and tools', cloudAction:'Explore AWS and Azure catalog', cloudHint:'Compute, networking, security, databases, AI and more.'
  }
};
const sectionIds=['profile','principles','technologies','cloud','methodology'];
const icons=['grid','window','flow','chart','cloud','shield','mobile'];
const previews=[['JavaScript','Java','Python','Ruby'],['React','Next.js','Angular','Vue.js'],['Node.js','Spring Boot','Ruby on Rails'],['PostgreSQL','SQL Server','MongoDB'],['Docker','Kubernetes','GitHub'],['PWA','OWASP','Scrum'],['React Native','SwiftUI','Android Studio','Flutter']];

export default function AboutPage({lang='pt'}) {
  const t=copy[lang], ui=lang==='en'?EN:PT, groups=lang==='en'?techEN:techPT;
  const {PageHero,Process,CTA}=ui;
  const Portrait=lang==='en'?PortraitEN:PortraitPT;
  const contact=lang==='en'?'/en/contact':'/contato', projects=lang==='en'?'/en/projects':'/projetos';
  return <div className="about-page">
    <PageHero label={t.label} title={t.title} description={t.description}/>
    <div className="about-index"><div className="container"><nav className="about-index-links" aria-label={t.label}>{t.links.map((label,i)=><a key={sectionIds[i]} href={'#'+sectionIds[i]}><span className="about-index-number">0{i+1}</span><span>{label}</span></a>)}</nav></div></div>
    <section className="section about-profile" id="profile" aria-labelledby="about-name">
      <div className="container">
        <div className="about-profile-grid">
          <Portrait/>
          <div className="about-bio">
            <p className="kicker">{t.founder}</p><h2 id="about-name">{t.name}</h2>
            <p className="about-lead">{t.intro}</p><p>{t.bio}</p><p>{t.company}</p>
            <div className="about-actions"><Link className="btn" href={contact}>{t.contact}<Icon name="arrow" size={18}/></Link><Link className="btn outline" href={projects}>{t.projects}</Link></div>
          </div>
        </div>
        <div className="about-credentials">{t.credentials.map(([icon,label,desc])=><article key={label}><div className="about-small-icon"><Icon name={icon} size={22}/></div><div><span>{label}</span><h3>{desc}</h3></div></article>)}</div>
        <div className="about-global"><div className="about-global-icon"><Icon name="globe" size={30}/></div><div><h3>{t.global}</h3><p>{t.globalText}</p></div><span className="about-global-languages">PT / EN</span></div>
      </div>
    </section>
    <section className="section soft about-principles" id="principles" aria-labelledby="about-values-title"><div className="container">
      <p className="kicker">{t.valuesKicker}</p><h2 id="about-values-title">{t.valuesTitle}</h2>
      <div className="about-values">{t.values.map(([icon,title,desc],i)=><article key={title}><div className="about-value-top"><div className="about-small-icon"><Icon name={icon}/></div><span>0{i+1}</span></div><h3>{title}</h3><p>{desc}</p></article>)}</div>
    </div></section>
    <section className="section about-technologies" id="technologies" aria-labelledby="about-tech-title"><div className="container">
      <p className="kicker">{t.techKicker}</p><h2 id="about-tech-title">{t.techTitle}</h2><p className="about-section-intro">{t.techText}</p>
      <div className="tech-legend"><span><i/>{t.legend[0]}</span><span><i className="alternative"/>{t.legend[1]}</span></div>
      <div className="about-tech-grid">{groups.map((group,i)=><details className="about-tech-item" key={group.title}>
        <summary><div className="about-small-icon"><Icon name={icons[i]}/></div><div className="about-tech-summary"><h3>{group.title}</h3><span className="about-tech-preview">{previews[i].join(' · ')}</span><span className="about-tech-count">{group.items.length} {t.techCount}</span></div><span className="about-expand" aria-hidden="true"/></summary>
        <div className="about-tech-body"><p>{group.description}</p><div className="tags">{group.items.map(item=><span key={item} className={group.alternatives.includes(item)?'tech-alternative':''}>{item}</span>)}</div></div>
      </details>)}</div>
    </div></section>
    <section className="section soft about-cloud" id="cloud" aria-labelledby="about-cloud-title"><div className="container">
      <p className="kicker">{t.cloudKicker}</p><h2 id="about-cloud-title">{t.cloudTitle}</h2><p className="about-section-intro">{t.cloudText}</p>
      <div className="about-provider-grid">{cloudCatalog.providers.map(provider=><div className={'about-provider '+provider.slug} key={provider.slug}><div className="about-small-icon"><Icon name="cloud" size={25}/></div><div><h3>{provider.name}</h3><p>{cloudCatalog.groups.reduce((sum,g)=>sum+g[provider.slug].length,0)} {t.cloudCount}</p></div><span>{provider.short}</span></div>)}</div>
      <details className="about-cloud-details"><summary><div className="about-small-icon"><Icon name="grid"/></div><div><h3>{t.cloudAction}</h3><p>{t.cloudHint}</p></div><span className="about-expand" aria-hidden="true"/></summary><div className="about-cloud-body"><CloudStack lang={lang}/></div></details>
    </div></section>
    <div id="methodology" className="about-methodology"><Process/></div><CTA/>
  </div>;
}
