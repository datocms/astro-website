import { describe, expect, it } from 'vitest';
import { githubRepository, prepareReadme } from './readme';

describe('githubRepository', () => {
  it('reads a repository, a branch and a directory', () => {
    expect(
      githubRepository('https://github.com/datocms/plugins/tree/master/ai-translations#readme'),
    ).toEqual({ path: 'datocms/plugins', ref: 'master', directory: 'ai-translations' });
    expect(githubRepository('https://github.com/voorhoede/datocms-plugin-x#readme')).toEqual({
      path: 'voorhoede/datocms-plugin-x',
      ref: 'HEAD',
      directory: '',
    });
    expect(githubRepository('https://www.github.com/datocms/nextjs-demo/tree/main')).toEqual({
      path: 'datocms/nextjs-demo',
      ref: 'main',
      directory: '',
    });
  });

  it('gives null for a URL that is not on GitHub', () => {
    expect(githubRepository('https://www.npmjs.com/package/x')).toBeNull();
    expect(githubRepository(null)).toBeNull();
  });
});

describe('prepareReadme', () => {
  it('sends the relative links and images to the repository', async () => {
    const { html } = await prepareReadme(
      'See [docs](docs/Providers.md), [license](./LICENSE), [site](https://a.example), [anchor](#usage), [root](/plugins) ![shot](img/a.png)',
      { repositoryUrl: 'https://github.com/datocms/plugins/tree/master/ai-translations#readme' },
    );
    expect(html).toContain(
      'href="https://github.com/datocms/plugins/blob/master/ai-translations/docs/Providers.md"',
    );
    expect(html).toContain(
      'href="https://github.com/datocms/plugins/blob/master/ai-translations/LICENSE"',
    );
    expect(html).toContain(
      'src="https://github.com/datocms/plugins/raw/master/ai-translations/img/a.png"',
    );
    expect(html).toContain('href="https://a.example"');
    expect(html).toContain('href="#usage"');
    expect(html).toContain('href="/plugins"');
  });

  it('keeps the relative links when the repository is not known', async () => {
    const { html } = await prepareReadme('See [docs](docs/a.md)', { repositoryUrl: null });
    expect(html).toContain('href="docs/a.md"');
  });
});
