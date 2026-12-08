import path from 'node:path';
import 'dotenv/config'

const FRONTEND_DIR = path.resolve(
    process.cwd(),
    process.env.FRONTEND_DIR ?? '../frontend'
);

export function frontendPath(dir?: string) {
    return dir
        ? path.join(FRONTEND_DIR, dir)
        : FRONTEND_DIR;
}