import path from 'node:path';

const FRONTEND_DIR = path.resolve(
    process.cwd(),
    'frontend'
);

export function frontendPath(dir?: string) {
    return dir
        ? path.join(FRONTEND_DIR, dir)
        : FRONTEND_DIR;
}