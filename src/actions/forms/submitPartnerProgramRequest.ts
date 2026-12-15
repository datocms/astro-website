import { ActionError, defineAction } from 'astro:actions';
import { FRONT_CHANNEL_URL_PARTNER_PROGRAM } from 'astro:env/server';
import { z } from 'astro/zod';
import { hasMarketingConsent } from '~/lib/consent';
import { sendToFrontChannel } from '~/lib/front';
import { trackConversion } from '~/lib/linkedin';
import { keepAlive } from '~/lib/keepAlive';
import { logErrorToRollbar } from '~/lib/logToRollbar';
import { isTurnstileTokenValid } from '~/lib/turnstile';
import { isSpam } from '~/lib/spam';
import {
  createLead,
  createNote,
  findOrCreateOrgByName,
  findOrCreatePerson,
  partnershipLabel,
} from '../pipedrive/utils';

const LINKEDIN_CONVERSION_RULE_PARTNER_LEAD = '27784882';

export default defineAction({
  accept: 'form',
  input: z.object({
    firstName: z.string(),
    lastName: z.string(),
    agencyName: z.string(),
    agencyUrl: z.string(),
    teamSize: z.string(),
    productFamiliarity: z.string(),
    email: z.string(),
    country: z.string(),
    body: z.string(),
    // Empty when no Turnstile sitekey is configured for the environment; the
    // verifier decides whether that is acceptable.
    token: z.string().optional(),
  }),
  handler: async ({ token, ...input }, { request, cookies }) => {
    try {
      // Step 1: Validate Turnstile token
      if (!(await isTurnstileTokenValid(token, { action: 'partner-program' }))) {
        throw new ActionError({
          code: 'UNAUTHORIZED',
          message: 'Invalid anti-bot token',
        });
      }

      if (await isSpam(input, ['teamSize', 'productFamiliarity', 'country'])) {
        throw new ActionError({
          code: 'FORBIDDEN',
          message: 'Your submission was flagged as spam',
        });
      }

      // Side-effects with no Pipedrive dependency — kick off in parallel with the Pipedrive chain
      // `keepAlive`: if Pipedrive fails, the lead must still arrive in Front
      const linkedinPromise = hasMarketingConsent(request, cookies)
        ? keepAlive(
            trackConversion(LINKEDIN_CONVERSION_RULE_PARTNER_LEAD, input.email).catch((e) =>
              logErrorToRollbar(e, { context: { action: 'linkedin.trackConversion.partner' } }),
            ),
          )
        : Promise.resolve();

      const frontPromise = keepAlive(
        sendToFrontChannel(
          FRONT_CHANNEL_URL_PARTNER_PROGRAM,
          input,
          'https://www.datocms.com/partner-program',
        ),
      );

      const organization = await findOrCreateOrgByName(
        input.agencyName,
        'Agency / Freelancer',
        input.agencyUrl,
      );
      const person = await findOrCreatePerson(
        input.email,
        input.firstName,
        input.lastName,
        input.country,
        '',
        '',
        organization,
      );
      const lead = await createLead(person, organization, '', [partnershipLabel]);

      const noteText = `<p>Team size: ${input.teamSize}</p><p>Product familiarity: ${input.productFamiliarity}</p><p>Message: ${input.body}</p>`;
      const [, redirectUrl] = await Promise.all([
        createNote(lead, noteText),
        frontPromise,
        linkedinPromise,
      ]);

      return redirectUrl;
    } catch (e) {
      logErrorToRollbar(e, { context: { action: 'forms.submitPartnerProgramRequest', input } });
      throw e;
    }
  },
});
