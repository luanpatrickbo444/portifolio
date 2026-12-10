import {PageHero,CTA} from '../../../../components/en/UI';
import ProjectFilter from '../../../../components/en/ProjectFilter';
export const metadata={alternates:{"canonical": "/en/projects", "languages": {"pt-BR": "/projetos", "en": "/en/projects", "x-default": "/projetos"}},title:'Project portfolio'};
export default function Projects(){return <><PageHero label="Projects" title="Technical expertise turned into solutions." description="Discover systems, products and initiatives at different stages of development. Explore by practice area."/><section className="section"><div className="container"><ProjectFilter/><p className="fineprint">The covers are graphical illustrations, not screenshots of actual systems. Each initiative’s stage is identified.</p></div></section><CTA/></>}
