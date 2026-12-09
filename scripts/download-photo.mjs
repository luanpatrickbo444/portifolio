import {writeFile,mkdir} from 'node:fs/promises';
const url='https://luanpatrick.com.br/luan-patrick-profissional.png';
const res=await fetch(url,{signal:AbortSignal.timeout(20000)});
if(!res.ok||!res.headers.get('content-type')?.startsWith('image/'))throw new Error('Não foi possível obter a foto original. Copie o arquivo original para public/luan-patrick-profissional.png.');
const data=Buffer.from(await res.arrayBuffer());
await mkdir(new URL('../public/',import.meta.url),{recursive:true});
await writeFile(new URL('../public/luan-patrick-profissional.png',import.meta.url),data);
console.log('Foto original preservada em public/luan-patrick-profissional.png');
