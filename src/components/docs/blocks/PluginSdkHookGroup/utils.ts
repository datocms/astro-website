import type { AstroGlobal } from 'astro';
import { readFragment, type FragmentOf } from 'gql.tada';
import ky from 'ky';
import { dataSource } from '~/lib/dataSource';
import type { TocEntry, TocGroup } from '../../ContentPlusToc/types';
import { PluginSdkHookGroupFragment } from './graphql';
import type {
  HookInfo,
  Manifest,
  PropertiesOrMethodsGroup,
  PropertyOrMethod,
} from './manifestTypes';

type Block = { __typename: 'PluginSdkHookGroupRecord' } & FragmentOf<
  typeof PluginSdkHookGroupFragment
>;

export async function buildGroupsFromPluginSdkHooks(
  astro: AstroGlobal,
  content: {
    blocks: Array<{ __typename: string } | Block>;
  },
): Promise<TocGroup[]> {
  const sdkHookGroupBlocks = content.blocks.filter(
    (block): block is Block => block.__typename === 'PluginSdkHookGroupRecord',
  );

  const entries = (
    await Promise.all(
      sdkHookGroupBlocks.map(async (block) => {
        const { groupName } = readFragment(PluginSdkHookGroupFragment, block);

        const manifest = await fetchPluginSdkManifest(astro);

        const hooks = sortRelatedHooks(
          Object.values(manifest.hooks).filter((hook) => hook.comment?.tag === groupName),
        );

        return hooks.map<TocEntry>((hook) => ({
          label: `${hook.name}()`,
          url: `#${hook.name}`,
        }));
      }),
    )
  ).flat();

  return entries.length > 0 ? [{ title: 'Hooks', entries: [...entries, BASE_CTX_TOC_ENTRY] }] : [];
}

// The anchor of the section with the properties and methods that each hook
// has. A page shows the section one time, after its content (`BaseCtx`).
export const BASE_CTX_ANCHOR = 'every-hook';

export const BASE_CTX_TOC_ENTRY: TocEntry = {
  label: 'ctx in every hook',
  url: `#${BASE_CTX_ANCHOR}`,
};

// The page that has the section in its Markdown version too. It is the page
// "What hooks are" of the CMS: it has no hooks of its own. If the page gets a
// different slug, change this path, else no Markdown version has the section.
export const BASE_CTX_PAGE_PATH = '/docs/plugin-sdk/what-hooks-are';

// The groups in the order of the page: the groups without a name first, then
// the names in alphabetical order.
export function sortGroups(groups: PropertiesOrMethodsGroup[]): PropertiesOrMethodsGroup[] {
  return mergeUnnamedGroups(
    [...groups].sort((a, b) => {
      if (!a.name && !b.name) return 0;
      if (!a.name) return -1;
      if (!b.name) return 1;
      return a.name.localeCompare(b.name);
    }),
  );
}

// The groups that have no name and no comment become one group, the last.
function mergeUnnamedGroups(groups: PropertiesOrMethodsGroup[]): PropertiesOrMethodsGroup[] {
  const mergedItems: Record<string, PropertyOrMethod> = {};

  const namedGroups = groups.filter((group) => {
    if (!group.name && !group.comment) {
      Object.assign(mergedItems, group.items);
      return false;
    }
    return true;
  });

  if (Object.keys(mergedItems).length > 0) {
    namedGroups.push({ items: mergedItems });
  }

  return namedGroups;
}

export function sortRelatedHooks(hooks: HookInfo[]): HookInfo[] {
  // Group related strings
  const groups: { [key: string]: HookInfo[] } = {};

  hooks.forEach((hook) => {
    const base = hook.name
      .replace(/^(render|override)/, '')
      .replace(/s$/, '')
      .toLowerCase();
    if (!groups[base]) {
      groups[base] = [];
    }
    groups[base].push(hook);
  });

  // Sort each group alphabetically
  Object.values(groups).forEach((group) => group.sort(sortRenderAtEnd));

  const sortedGroups = Object.keys(groups)
    .sort()
    .map((key) => groups[key]!);

  // Flatten and return the sorted array
  return sortedGroups.flat();
}

function sortRenderAtEnd(a: { name: string }, b: { name: string }): number {
  const aStartsWithRender = a.name.startsWith('render');
  const bStartsWithRender = b.name.startsWith('render');

  if (aStartsWithRender && !bStartsWithRender) {
    return 1; // a should come after b
  } else if (!aStartsWithRender && bStartsWithRender) {
    return -1; // a should come before b
  } else {
    return a.name.localeCompare(b.name); // otherwise sort alphabetically
  }
}

const url = 'https://cdn.jsdelivr.net/npm/datocms-plugin-sdk/manifest.json';

export const [fetchPluginSdkManifest, maybeInvalidateFetchPluginSdkManifest] = dataSource(
  'plugins-sdk-manifest',
  async (): Promise<Manifest> => {
    return await ky<Manifest>(url).json();
  },
);
