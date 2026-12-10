import expressiveCodeConfigSource from '~~/ec.config.mjs?raw';

/*
 * The installed versions of the packages that highlight code. A new version
 * can give a different result for the same code, thus the versions are part
 * of the keys of the cache (`./pageCache`). `versions.test.ts` fails when a
 * value is not the installed version.
 */
export const SHIKI_VERSION = '4.6.0';
export const EXPRESSIVE_CODE_VERSION = '0.44.3';

/*
 * A hash of the text of `ec.config.mjs`. The config of Expressive Code gives
 * the HTML of a code block (the themes, the plugins, the styles), thus the
 * hash is part of the keys: a change to the file gives new keys. The hash is
 * FNV-1a, 32 bits: it only has to change when the file changes.
 */
function hashOf(text: string) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

export const EXPRESSIVE_CODE_CONFIG = hashOf(expressiveCodeConfigSource);
