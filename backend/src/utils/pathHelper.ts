import path from 'node:path';
// import { fileURLToPath } from 'node:url';
// import { dirname } from 'node:path';
// const __dirname = dirname(fileURLToPath(import.meta.url));

const projectRoot = process.cwd(); 

export function frontendPath(dir: string | undefined = undefined) {
	if (!dir) return path.join(projectRoot, '..', 'frontend')
	return path.join(projectRoot, '..', 'frontend', dir) 
}

export function testPath(dir: string | undefined = undefined) {
	if (!dir) return path.join(projectRoot, '..', 'testing')
	return path.join(projectRoot, '..', 'testing', dir)
}