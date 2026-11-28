import { cdn } from './cdn';

export const RESUME_FILENAME = 'Vinicius Gabriel Pereira Leitao.pdf';
export const RESUME_URL = cdn(`curriculum/${encodeURIComponent(RESUME_FILENAME)}`);
