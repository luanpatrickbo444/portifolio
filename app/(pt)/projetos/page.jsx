import {PageHero,CTA} from '../../../components/UI';
import ProjectFilter from '../../../components/ProjectFilter';
export const metadata={alternates:{"canonical": "/projetos", "languages": {"pt-BR": "/projetos", "en": "/en/projects", "x-default": "/projetos"}},title:'Portfólio de projetos'};
export default function Projects(){return <><PageHero label="Projetos" title="Conhecimento técnico transformado em soluções." description="Conheça sistemas, produtos e iniciativas em diferentes estágios de desenvolvimento. Explore por área de atuação."/><section className="section"><div className="container"><ProjectFilter/><p className="fineprint">As capas são ilustrações gráficas, não capturas de sistemas reais. Os estágios de cada iniciativa estão identificados.</p></div></section><CTA/></>}
