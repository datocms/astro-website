import { type FragmentOf } from '../graphql';
import { buildUrlForAcademyChapter, type AcademyChapterUrlFragment } from './academyChapter';
import { buildUrlForAcademyCourse, type AcademyCourseUrlFragment } from './academyCourse';
import { buildUrlForBlogPost, type BlogPostUrlFragment } from './blogPost';
import { buildUrlForChangelogEntry, type ChangelogEntryUrlFragment } from './changelogEntry';
import { buildUrlForCustomerStory, type CustomerStoryUrlFragment } from './customerStory';
import { buildUrlForDocGroup, type DocGroupUrlFragment } from './docGroup';
import { buildUrlForDocPage, type DocPageUrlFragment } from './docPage';
import { buildUrlForPartner, type PartnerUrlFragment } from './partner';
import { buildUrlForPlanFeature, type PlanFeatureUrlFragment } from './planFeature';
import { buildUrlForPlugin, type PluginUrlFragment } from './plugin';
import {
  buildUrlForProductComparison,
  type ProductComparisonUrlFragment,
} from './productComparison';
import { buildUrlForProductUpdate, ProductUpdateUrlFragment } from './productUpdate';
import { buildUrlForShowcaseProject, type ShowcaseProjectUrlFragment } from './showcaseProject';
import { buildUrlForSuccessStory, type SuccessStoryUrlFragment } from './successStory';
import { buildUrlForTechPartner, type TechPartnerUrlFragment } from './techPartner';
import { buildUrlForTemplateDemo, type TemplateDemoUrlFragment } from './templateDemo';
import { buildUrlForUserGuidesChapter, UserGuidesChapterUrlFragment } from './userGuidesChapter';
import {
  buildUrlForUserGuidesEpisode,
  type UserGuidesEpisodeUrlFragment,
} from './userGuidesEpisode';

export function buildUrlFromGql(
  thing:
    | (FragmentOf<typeof BlogPostUrlFragment> & {
        __typename: 'BlogPostRecord';
      })
    | (FragmentOf<typeof ChangelogEntryUrlFragment> & {
        __typename: 'ChangelogEntryRecord';
      })
    | (FragmentOf<typeof DocGroupUrlFragment> & {
        __typename: 'DocGroupRecord';
      })
    | (FragmentOf<typeof DocPageUrlFragment> & {
        __typename: 'DocPageRecord';
      })
    | (FragmentOf<typeof PlanFeatureUrlFragment> & {
        __typename: 'PlanFeatureRecord';
      })
    | (FragmentOf<typeof PluginUrlFragment> & {
        __typename: 'PluginRecord';
      })
    | (FragmentOf<typeof ProductUpdateUrlFragment> & {
        __typename: 'ProductUpdateRecord';
      })
    | (FragmentOf<typeof TemplateDemoUrlFragment> & {
        __typename: 'TemplateDemoRecord';
      })
    | (FragmentOf<typeof UserGuidesEpisodeUrlFragment> & {
        __typename: 'UserGuidesEpisodeRecord';
      })
    | (FragmentOf<typeof UserGuidesChapterUrlFragment> & {
        __typename: 'UserGuidesChapterRecord';
      })
    | (FragmentOf<typeof ShowcaseProjectUrlFragment> & {
        __typename: 'ShowcaseProjectRecord';
      })
    | (FragmentOf<typeof AcademyCourseUrlFragment> & {
        __typename: 'AcademyCourseRecord';
      })
    | (FragmentOf<typeof AcademyChapterUrlFragment> & {
        __typename: 'AcademyChapterRecord';
      })
    | (FragmentOf<typeof PartnerUrlFragment> & {
        __typename: 'PartnerRecord';
      })
    | (FragmentOf<typeof SuccessStoryUrlFragment> & {
        __typename: 'SuccessStoryRecord';
      })
    | (FragmentOf<typeof CustomerStoryUrlFragment> & {
        __typename: 'CustomerStoryRecord';
      })
    | (FragmentOf<typeof ProductComparisonUrlFragment> & {
        __typename: 'ProductComparisonRecord';
      })
    | (FragmentOf<typeof TechPartnerUrlFragment> & {
        __typename: 'TechPartnerRecord';
      }),
) {
  switch (thing.__typename) {
    case 'BlogPostRecord':
      return buildUrlForBlogPost(thing);
    case 'ChangelogEntryRecord':
      return buildUrlForChangelogEntry(thing);
    case 'DocGroupRecord':
      return buildUrlForDocGroup(thing);
    case 'DocPageRecord':
      return buildUrlForDocPage(thing);
    case 'PlanFeatureRecord':
      return buildUrlForPlanFeature(thing);
    case 'PluginRecord':
      return buildUrlForPlugin(thing);
    case 'ProductUpdateRecord':
      return buildUrlForProductUpdate(thing);
    case 'TemplateDemoRecord':
      return buildUrlForTemplateDemo(thing);
    case 'UserGuidesEpisodeRecord':
      return buildUrlForUserGuidesEpisode(thing);
    case 'UserGuidesChapterRecord':
      return buildUrlForUserGuidesChapter(thing);
    case 'ShowcaseProjectRecord':
      return buildUrlForShowcaseProject(thing);
    case 'AcademyCourseRecord':
      return buildUrlForAcademyCourse(thing);
    case 'AcademyChapterRecord':
      return buildUrlForAcademyChapter(thing);
    case 'PartnerRecord':
      return buildUrlForPartner(thing);
    case 'SuccessStoryRecord':
      return buildUrlForSuccessStory(thing);
    case 'CustomerStoryRecord':
      return buildUrlForCustomerStory(thing);
    case 'ProductComparisonRecord':
      return buildUrlForProductComparison(thing);
    case 'TechPartnerRecord':
      return buildUrlForTechPartner(thing);
    default:
      throw new Error(`Invalid type: ${(thing as any).__typename}`);
  }
}
