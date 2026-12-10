import CloudStack from '../../../../components/CloudStack';
import Link from 'next/link';
import Icon from '../../../../components/Icon';
import {PageHero,Process,CTA} from '../../../../components/en/UI';
import {services} from '../../../../lib/content-en';
export const metadata={alternates:{"canonical": "/en/solutions", "languages": {"pt-BR": "/solucoes", "en": "/en/solutions", "x-default": "/solucoes"}},title:'Solutions'};
export default function Solutions(){return <><PageHero label="Solutions" title="Technology that simplifies and transforms." description="Software engineering, mobile apps, security and automation for your business challenges."/><section className="section"><div className="container detailgrid">{services.map(s=><article className="detailcard" id={s.id} key={s.id}><div className="iconbox"><Icon name={s.icon}/></div><h2>{s.title}</h2><p>{s.desc}</p><ul className="checklist">{s.items.map(x=><li key={x}><Icon name="check" size={17}/>{x}</li>)}</ul><Link className="textlink" href="/en/contact">Discuss this solution <Icon name="arrow" size={17}/></Link></article>)}</div></section><section className="section soft"><div className="container"><CloudStack lang="en"/></div></section><Process/><CTA/></>}
