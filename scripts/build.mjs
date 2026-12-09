import {mkdir, readFile, writeFile} from 'node:fs/promises';
const source = await Promise.all(['src/seed.js', 'src/worker.js'].map(path => readFile(path,'utf8')));
const schema = (await readFile('drizzle/0000_atlas.sql','utf8')).replaceAll('--> statement-breakpoint','').replaceAll('CREATE TABLE ', 'CREATE TABLE IF NOT EXISTS ');
await mkdir('dist/server',{recursive:true});
await writeFile('dist/server/index.js','const schema = '+JSON.stringify(schema)+';\n'+source.join('\n'));
