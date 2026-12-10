import '../globals.css';
import '../corporate.css';
import Header from '../../components/Header';
import Footer from '../../components/Footer';
export const metadata={title:{default:'Luan Patrick | LP Technology',template:'%s | LP Technology'},description:'Engenharia de software, automação empresarial, segurança da informação e produtos digitais sob medida. Presença no Brasil e nos Estados Unidos. Atendimento mundial.',metadataBase:new URL('https://luanpatrick.com.br'),openGraph:{type:'website',locale:'pt_BR',siteName:'LP Technology'},icons:{icon:'/icon.svg'}};
export default function RootLayout({children}){return <html lang="pt-BR"><body><a className="skip" href="#main">Ir para conteúdo</a><Header/><main id="main">{children}</main><Footer/></body></html>}
