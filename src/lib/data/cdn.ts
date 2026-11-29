// Public R2 bucket `portifolio-cdn`, served at cdn.vinicius-gpl.com.
export const CDN_URL = 'https://cdn.vinicius-gpl.com';

// Bump when brand files are replaced in place, so cached copies are refetched.
const BRAND_VERSION = '2';

export const cdn = (path: string) => `${CDN_URL}/${path}`;

export const brandAsset = (path: string) => `${cdn(`brand/${path}`)}?v=${BRAND_VERSION}`;

export const SOCIAL_IMAGE_URL = cdn('social/vinicius-gpl.com-1200x630.png');

// Acerola's logo comes from its own brand CDN (cdn.acerola.app).
export const ACEROLA_LOGO_URL = 'https://cdn.acerola.app/brand/logo/acerola-logo-foreground.svg';
