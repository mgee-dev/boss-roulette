// Pillow checks complete image streams and compares decoded pixels.
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const file=fileURLToPath(new URL('./validate_images.py',import.meta.url));
const run=spawnSync(process.env.PYTHON||'python3',[file,...process.argv.slice(2)],{stdio:'inherit'});
if(run.error)console.error(run.error.message);
process.exitCode=run.status??1;
