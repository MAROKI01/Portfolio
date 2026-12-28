import { cpSync, copyFileSync, existsSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
// The portfolio's static HTML, CSS, JS and media are the public build source.
const source=resolve('portfolio'), out=resolve('dist');
if (!existsSync(join(source,'index.html'))) throw new Error('Missing portfolio/index.html');
rmSync(out,{recursive:true,force:true});
cpSync(source,out,{recursive:true});
// Preserve the download URL used by the previous public version.
copyFileSync(join(out,'Noureddine_Tahadout_AI_PFE_2027.pdf'),join(out,'Noureddine_Tahadout_AI_PFE_2027_Updated.pdf'));
copyFileSync(join(out,'mark.svg'),join(out,'favicon.svg'));
console.log('Built public portfolio and legacy CV alias into dist');
