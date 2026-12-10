import Link from 'next/link';
import {Brand} from './Header';
import {email,nav} from '../lib/content';
export default function Footer(){return <footer><div className="container footergrid"><div><Brand/><p>Software, inovação e segurança para negócios.</p></div><div><h3>Institucional</h3>{nav.slice(1).map(([name,href])=><Link key={href} href={href}>{name}</Link>)}</div><div><h3>Contato</h3><a href={'mailto:'+email}>{email}</a><span>Brasil · Estados Unidos (Miami, Flórida) · Atendimento mundial</span><Link href="/contato">Solicitar proposta ↗</Link></div></div><div className="container footerbottom"><span>© 2026 Luan Patrick Boraschi Santos.</span><span>LP Technology · Desenvolvimento de software</span></div></footer>}
