import { CourseCellFragment } from '~/components/CourseCell';
import { AcademyCourseUrlFragment } from '~/lib/datocms/gqlUrlBuilder/academyCourse';
import { graphql } from '~/lib/datocms/graphql';

export const query = graphql(
  /* GraphQL */ `
    query AcademyIndex {
      courses: allAcademyCourses(orderBy: position_ASC) {
        id
        chapters {
          id
        }
        ...CourseCellFragment
        ...AcademyCourseUrlFragment
      }
    }
  `,
  [CourseCellFragment, AcademyCourseUrlFragment],
);
