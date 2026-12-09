/*
 * The text of a link to a record. The type of the record gives the text,
 * thus the reader knows where the link goes, and an editor does not choose
 * a label.
 *
 * - `short`: a button or a text link in a row of links ("Docs").
 * - `sentence`: a link alone under a text ("Read the docs").
 */
const linkLabels = {
  AcademyChapterRecord: { short: 'Academy', sentence: 'Learn more in the Academy' },
  BlogPostRecord: { short: 'Blog post', sentence: 'Read the blog post' },
  ChangelogEntryRecord: { short: 'Changelog', sentence: 'Read the changelog' },
  DocPageRecord: { short: 'Docs', sentence: 'Read the docs' },
  EnterpriseAppRecord: { short: 'Integration', sentence: 'See the integration' },
  FeatureRecord: { short: 'Learn more', sentence: 'See the feature' },
  HostingAppRecord: { short: 'Integration', sentence: 'See the integration' },
  PluginRecord: { short: 'Plugin', sentence: 'See the plugin' },
  TemplateDemoRecord: { short: 'Starter', sentence: 'See the starter' },
  UserGuidesEpisodeRecord: { short: 'Video guide', sentence: 'Watch the video guide' },
} as const;

export type LinkLabelType = keyof typeof linkLabels;

/** The text of a link to a record of the type `typename`. */
export function linkLabel(typename: LinkLabelType, form: 'short' | 'sentence'): string {
  return linkLabels[typename][form];
}
