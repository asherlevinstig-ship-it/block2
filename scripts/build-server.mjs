import {build} from 'esbuild';
import {mkdir,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
await mkdir(resolve(root,'apps/server/dist'),{recursive:true});
await writeFile(resolve(root,'apps/server/package.json'),JSON.stringify({name:'@blockcraft/server',private:true,type:'module',scripts:{build:'node ../../scripts/build-server.mjs',start:'node dist/index.js'}}));
await build({absWorkingDir:root,entryPoints:['server/index.ts'],outfile:'apps/server/dist/index.js',bundle:true,platform:'node',format:'esm',target:'node22',packages:'external',logLevel:'info'});
