import { AcademyChapterInline } from '~/components/StructuredText/inlineRecords/AcademyChapterInline';
import { AcademyChapterInlineFragment } from '~/components/StructuredText/inlineRecords/AcademyChapterInline/graphql';
import { AcademyCourseInline } from '~/components/StructuredText/inlineRecords/AcademyCourseInline';
import { AcademyCourseInlineFragment } from '~/components/StructuredText/inlineRecords/AcademyCourseInline/graphql';
import { BlogPostInline } from '~/components/StructuredText/inlineRecords/BlogPostInline';
import { BlogPostInlineFragment } from '~/components/StructuredText/inlineRecords/BlogPostInline/graphql';
import { ChangelogEntryInline } from '~/components/StructuredText/inlineRecords/ChangelogEntryInline';
import { ChangelogEntryInlineFragment } from '~/components/StructuredText/inlineRecords/ChangelogEntryInline/graphql';
import { CustomerStoryInline } from '~/components/StructuredText/inlineRecords/CustomerStoryInline';
import { CustomerStoryInlineFragment } from '~/components/StructuredText/inlineRecords/CustomerStoryInline/graphql';
import { DocGroupInline } from '~/components/StructuredText/inlineRecords/DocGroupInline';
import { DocGroupInlineFragment } from '~/components/StructuredText/inlineRecords/DocGroupInline/graphql';
import { DocPageInline } from '~/components/StructuredText/inlineRecords/DocPageInline';
import { DocPageInlineFragment } from '~/components/StructuredText/inlineRecords/DocPageInline/graphql';
import { FeatureInline } from '~/components/StructuredText/inlineRecords/FeatureInline';
import { FeatureInlineFragment } from '~/components/StructuredText/inlineRecords/FeatureInline/graphql';
import { PartnerInline } from '~/components/StructuredText/inlineRecords/PartnerInline';
import { PartnerInlineFragment } from '~/components/StructuredText/inlineRecords/PartnerInline/graphql';
import { PlanFeatureInline } from '~/components/StructuredText/inlineRecords/PlanFeatureInline';
import { PlanFeatureInlineFragment } from '~/components/StructuredText/inlineRecords/PlanFeatureInline/graphql';
import { PluginInline } from '~/components/StructuredText/inlineRecords/PluginInline';
import { PluginInlineFragment } from '~/components/StructuredText/inlineRecords/PluginInline/graphql';
import { ProductComparisonInline } from '~/components/StructuredText/inlineRecords/ProductComparisonInline';
import { ProductComparisonInlineFragment } from '~/components/StructuredText/inlineRecords/ProductComparisonInline/graphql';
import { ShowcaseProjectInline } from '~/components/StructuredText/inlineRecords/ShowcaseProjectInline';
import { ShowcaseProjectInlineFragment } from '~/components/StructuredText/inlineRecords/ShowcaseProjectInline/graphql';
import { SuccessStoryInline } from '~/components/StructuredText/inlineRecords/SuccessStoryInline';
import { SuccessStoryInlineFragment } from '~/components/StructuredText/inlineRecords/SuccessStoryInline/graphql';
import { TechPartnerInline } from '~/components/StructuredText/inlineRecords/TechPartnerInline';
import { TechPartnerInlineFragment } from '~/components/StructuredText/inlineRecords/TechPartnerInline/graphql';
import { TemplateDemoInline } from '~/components/StructuredText/inlineRecords/TemplateDemoInline';
import { TemplateDemoInlineFragment } from '~/components/StructuredText/inlineRecords/TemplateDemoInline/graphql';
import { UserGuidesEpisodeInline } from '~/components/StructuredText/inlineRecords/UserGuidesEpisodeInline';
import { UserGuidesEpisodeInlineFragment } from '~/components/StructuredText/inlineRecords/UserGuidesEpisodeInline/graphql';

export const defaultInlineRecordFragments = [
  AcademyChapterInlineFragment,
  AcademyCourseInlineFragment,
  BlogPostInlineFragment,
  ChangelogEntryInlineFragment,
  CustomerStoryInlineFragment,
  DocGroupInlineFragment,
  DocPageInlineFragment,
  FeatureInlineFragment,
  PartnerInlineFragment,
  PlanFeatureInlineFragment,
  PluginInlineFragment,
  ProductComparisonInlineFragment,
  ShowcaseProjectInlineFragment,
  SuccessStoryInlineFragment,
  TechPartnerInlineFragment,
  TemplateDemoInlineFragment,
  UserGuidesEpisodeInlineFragment,
] as const;

export const defaultInlineRecordComponents = {
  AcademyChapterRecord: AcademyChapterInline,
  AcademyCourseRecord: AcademyCourseInline,
  BlogPostRecord: BlogPostInline,
  ChangelogEntryRecord: ChangelogEntryInline,
  CustomerStoryRecord: CustomerStoryInline,
  DocGroupRecord: DocGroupInline,
  DocPageRecord: DocPageInline,
  FeatureRecord: FeatureInline,
  PartnerRecord: PartnerInline,
  PlanFeatureRecord: PlanFeatureInline,
  PluginRecord: PluginInline,
  ProductComparisonRecord: ProductComparisonInline,
  ShowcaseProjectRecord: ShowcaseProjectInline,
  SuccessStoryRecord: SuccessStoryInline,
  TechPartnerRecord: TechPartnerInline,
  TemplateDemoRecord: TemplateDemoInline,
  UserGuidesEpisodeRecord: UserGuidesEpisodeInline,
};
