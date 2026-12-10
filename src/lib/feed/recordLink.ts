import { AcademyChapterInlineFragment } from '~/components/StructuredText/inlineRecords/AcademyChapterInline/graphql';
import { AcademyCourseInlineFragment } from '~/components/StructuredText/inlineRecords/AcademyCourseInline/graphql';
import { BlogPostInlineFragment } from '~/components/StructuredText/inlineRecords/BlogPostInline/graphql';
import { ChangelogEntryInlineFragment } from '~/components/StructuredText/inlineRecords/ChangelogEntryInline/graphql';
import { CustomerStoryInlineFragment } from '~/components/StructuredText/inlineRecords/CustomerStoryInline/graphql';
import { DocGroupInlineFragment } from '~/components/StructuredText/inlineRecords/DocGroupInline/graphql';
import { DocPageInlineFragment } from '~/components/StructuredText/inlineRecords/DocPageInline/graphql';
import { FeatureInlineFragment } from '~/components/StructuredText/inlineRecords/FeatureInline/graphql';
import { PartnerInlineFragment } from '~/components/StructuredText/inlineRecords/PartnerInline/graphql';
import { PluginInlineFragment } from '~/components/StructuredText/inlineRecords/PluginInline/graphql';
import { ProductComparisonInlineFragment } from '~/components/StructuredText/inlineRecords/ProductComparisonInline/graphql';
import { ShowcaseProjectInlineFragment } from '~/components/StructuredText/inlineRecords/ShowcaseProjectInline/graphql';
import { SuccessStoryInlineFragment } from '~/components/StructuredText/inlineRecords/SuccessStoryInline/graphql';
import { TechPartnerInlineFragment } from '~/components/StructuredText/inlineRecords/TechPartnerInline/graphql';
import { TemplateDemoInlineFragment } from '~/components/StructuredText/inlineRecords/TemplateDemoInline/graphql';
import { UserGuidesEpisodeInlineFragment } from '~/components/StructuredText/inlineRecords/UserGuidesEpisodeInline/graphql';
import { buildUrlForAcademyChapter } from '~/lib/datocms/gqlUrlBuilder/academyChapter';
import { buildUrlForAcademyCourse } from '~/lib/datocms/gqlUrlBuilder/academyCourse';
import { buildUrlForBlogPost } from '~/lib/datocms/gqlUrlBuilder/blogPost';
import { buildUrlForChangelogEntry } from '~/lib/datocms/gqlUrlBuilder/changelogEntry';
import { buildUrlForCustomerStory } from '~/lib/datocms/gqlUrlBuilder/customerStory';
import { buildUrlForDocGroup } from '~/lib/datocms/gqlUrlBuilder/docGroup';
import { buildUrlForDocPage } from '~/lib/datocms/gqlUrlBuilder/docPage';
import { buildUrlForFeature } from '~/lib/datocms/gqlUrlBuilder/feature';
import { buildUrlForPartner } from '~/lib/datocms/gqlUrlBuilder/partner';
import { buildUrlForPlugin } from '~/lib/datocms/gqlUrlBuilder/plugin';
import { buildUrlForProductComparison } from '~/lib/datocms/gqlUrlBuilder/productComparison';
import { buildUrlForShowcaseProject } from '~/lib/datocms/gqlUrlBuilder/showcaseProject';
import { buildUrlForSuccessStory } from '~/lib/datocms/gqlUrlBuilder/successStory';
import { buildUrlForTechPartner } from '~/lib/datocms/gqlUrlBuilder/techPartner';
import { buildUrlForTemplateDemo } from '~/lib/datocms/gqlUrlBuilder/templateDemo';
import { buildUrlForUserGuidesEpisode } from '~/lib/datocms/gqlUrlBuilder/userGuidesEpisode';
import { readFragment, type FragmentOf } from '~/lib/datocms/graphql';

/**
 * A record that a Structured Text field links to, with the inline fragment
 * of its type: the fragment has the fields of the URL and the name of the
 * record. The fragments are in `defaultInlineRecordFragments`.
 */
export type LinkedRecord =
  | ({ __typename: 'AcademyChapterRecord' } & FragmentOf<typeof AcademyChapterInlineFragment>)
  | ({ __typename: 'AcademyCourseRecord' } & FragmentOf<typeof AcademyCourseInlineFragment>)
  | ({ __typename: 'BlogPostRecord' } & FragmentOf<typeof BlogPostInlineFragment>)
  | ({ __typename: 'ChangelogEntryRecord' } & FragmentOf<typeof ChangelogEntryInlineFragment>)
  | ({ __typename: 'CustomerStoryRecord' } & FragmentOf<typeof CustomerStoryInlineFragment>)
  | ({ __typename: 'DocGroupRecord' } & FragmentOf<typeof DocGroupInlineFragment>)
  | ({ __typename: 'DocPageRecord' } & FragmentOf<typeof DocPageInlineFragment>)
  | ({ __typename: 'FeatureRecord' } & FragmentOf<typeof FeatureInlineFragment>)
  | ({ __typename: 'PartnerRecord' } & FragmentOf<typeof PartnerInlineFragment>)
  | ({ __typename: 'PluginRecord' } & FragmentOf<typeof PluginInlineFragment>)
  | ({ __typename: 'ProductComparisonRecord' } & FragmentOf<typeof ProductComparisonInlineFragment>)
  | ({ __typename: 'ShowcaseProjectRecord' } & FragmentOf<typeof ShowcaseProjectInlineFragment>)
  | ({ __typename: 'SuccessStoryRecord' } & FragmentOf<typeof SuccessStoryInlineFragment>)
  | ({ __typename: 'TechPartnerRecord' } & FragmentOf<typeof TechPartnerInlineFragment>)
  | ({ __typename: 'TemplateDemoRecord' } & FragmentOf<typeof TemplateDemoInlineFragment>)
  | ({ __typename: 'UserGuidesEpisodeRecord' } & FragmentOf<
      typeof UserGuidesEpisodeInlineFragment
    >);

/**
 * The path of the page of a linked record, and the name that an inline
 * record shows. The page draws them with the components of
 * `~/components/StructuredText/linkToRecords` and `inlineRecords`: a feed
 * has no components, thus it needs the two values as strings.
 *
 * Each cast removes `__typename` from the type of the record: `readFragment`
 * accepts a value with `__typename` only when the fragment selects it too
 * (see `readQuote` in `~/components/Quote/data.ts`).
 */
export function recordLink(record: LinkedRecord): { path: string; name: string } {
  switch (record.__typename) {
    case 'AcademyChapterRecord': {
      const data = readFragment(
        AcademyChapterInlineFragment,
        record as FragmentOf<typeof AcademyChapterInlineFragment>,
      );
      return { path: buildUrlForAcademyChapter(data), name: data.title };
    }
    case 'AcademyCourseRecord': {
      const data = readFragment(
        AcademyCourseInlineFragment,
        record as FragmentOf<typeof AcademyCourseInlineFragment>,
      );
      return { path: buildUrlForAcademyCourse(data), name: data.name };
    }
    case 'BlogPostRecord': {
      const data = readFragment(
        BlogPostInlineFragment,
        record as FragmentOf<typeof BlogPostInlineFragment>,
      );
      return { path: buildUrlForBlogPost(data), name: data.title };
    }
    case 'ChangelogEntryRecord': {
      const data = readFragment(
        ChangelogEntryInlineFragment,
        record as FragmentOf<typeof ChangelogEntryInlineFragment>,
      );
      return { path: buildUrlForChangelogEntry(data), name: data.title };
    }
    case 'CustomerStoryRecord': {
      const data = readFragment(
        CustomerStoryInlineFragment,
        record as FragmentOf<typeof CustomerStoryInlineFragment>,
      );
      return { path: buildUrlForCustomerStory(data), name: data.title };
    }
    case 'DocGroupRecord': {
      const data = readFragment(
        DocGroupInlineFragment,
        record as FragmentOf<typeof DocGroupInlineFragment>,
      );
      return { path: buildUrlForDocGroup(data), name: data.name };
    }
    case 'DocPageRecord': {
      const data = readFragment(
        DocPageInlineFragment,
        record as FragmentOf<typeof DocPageInlineFragment>,
      );
      return { path: buildUrlForDocPage(data), name: data.title };
    }
    case 'FeatureRecord': {
      const data = readFragment(
        FeatureInlineFragment,
        record as FragmentOf<typeof FeatureInlineFragment>,
      );
      // A feature can have no H1: as on the page, the link then has no text.
      return { path: buildUrlForFeature(data), name: data.seoH1 ?? '' };
    }
    case 'PartnerRecord': {
      const data = readFragment(
        PartnerInlineFragment,
        record as FragmentOf<typeof PartnerInlineFragment>,
      );
      return { path: buildUrlForPartner(data), name: data.name };
    }
    case 'PluginRecord': {
      const data = readFragment(
        PluginInlineFragment,
        record as FragmentOf<typeof PluginInlineFragment>,
      );
      return { path: buildUrlForPlugin(data), name: data.title };
    }
    case 'ProductComparisonRecord': {
      const data = readFragment(
        ProductComparisonInlineFragment,
        record as FragmentOf<typeof ProductComparisonInlineFragment>,
      );
      return { path: buildUrlForProductComparison(data), name: data.product };
    }
    case 'ShowcaseProjectRecord': {
      const data = readFragment(
        ShowcaseProjectInlineFragment,
        record as FragmentOf<typeof ShowcaseProjectInlineFragment>,
      );
      return { path: buildUrlForShowcaseProject(data), name: data.name };
    }
    case 'SuccessStoryRecord': {
      const data = readFragment(
        SuccessStoryInlineFragment,
        record as FragmentOf<typeof SuccessStoryInlineFragment>,
      );
      return { path: buildUrlForSuccessStory(data), name: data.name };
    }
    case 'TechPartnerRecord': {
      const data = readFragment(
        TechPartnerInlineFragment,
        record as FragmentOf<typeof TechPartnerInlineFragment>,
      );
      return { path: buildUrlForTechPartner(data), name: data.name };
    }
    case 'TemplateDemoRecord': {
      const data = readFragment(
        TemplateDemoInlineFragment,
        record as FragmentOf<typeof TemplateDemoInlineFragment>,
      );
      return { path: buildUrlForTemplateDemo(data), name: data.name };
    }
    case 'UserGuidesEpisodeRecord': {
      const data = readFragment(
        UserGuidesEpisodeInlineFragment,
        record as FragmentOf<typeof UserGuidesEpisodeInlineFragment>,
      );
      return { path: buildUrlForUserGuidesEpisode(data), name: data.title };
    }
  }
}
