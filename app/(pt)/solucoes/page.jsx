import CloudStack from '../../../components/CloudStack';
import Link from 'next/link';
import Icon from '../../../components/Icon';
import {PageHero,Process,CTA} from '../../../components/UI';
import {services} from '../../../lib/content';
export const metadata={alternates:{"canonical": "/solucoes", "languages": {"pt-BR": "/solucoes", "en": "/en/solutions", "x-default": "/solucoes"}},title:'Soluções'};
export default function Solutions(){return <><PageHero label="Soluções" title="Tecnologia que simplifica e transforma." description="Engenharia de software, aplicativos mobile, segurança e automação para os desafios da sua empresa."/><section className="section"><div className="container detailgrid">{services.map(s=><article className="detailcard" id={s.id} key={s.id}><div className="iconbox"><Icon name={s.icon}/></div><h2>{s.title}</h2><p>{s.desc}</p><ul className="checklist">{s.items.map(x=><li key={x}><Icon name="check" size={17}/>{x}</li>)}</ul><Link className="textlink" href="/contato">Conversar sobre esta solução <Icon name="arrow" size={17}/></Link></article>)}</div></section><section className="section soft"><div className="container"><CloudStack lang="pt"/></div></section><Process/><CTA/></>}
