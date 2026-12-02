import type { ReactNode } from 'react';
import { site } from '@/config/site';
import type { LegalDoc } from '@/lib/legal';

/**
 * TEMPLATE LEGAL TEXT — a starting point only, NOT legal advice.
 * Have both documents reviewed for your jurisdiction (e.g. GDPR, UK GDPR,
 * CCPA, PECA) before launch, and fill in every [bracketed] placeholder.
 */
const contact = site.contact.email || '[contact email]';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6">
      <h3 className="text-base font-semibold text-dark">{title}</h3>
      <div className="mt-2 space-y-2 text-[0.9375rem] leading-relaxed text-body">{children}</div>
    </section>
  );
}

export const legalDocs: Record<LegalDoc, { title: string; updated: string; body: ReactNode }> = {
  privacy: {
    title: 'Privacy Policy',
    updated: '[date]',
    body: (
      <>
        <Section title="Who we are">
          <p>
            {site.name} (“we”, “us”) operates this website. For any privacy question, contact us at {contact}.
          </p>
        </Section>
        <Section title="What we collect">
          <p>
            Only what you enter in our contact form: your name, work email, company or website, country, phone
            number, the service you’re interested in, preferred currency, budget range and your message.
          </p>
          <p>
            To pre-fill your country, the site may look up an approximate country from your IP address or browser
            language. This is not precise location, and it is not stored with your enquiry unless you submit the form.
          </p>
        </Section>
        <Section title="Why we use it">
          <p>
            Solely to respond to your enquiry and discuss our services with you, based on the consent you give when
            submitting the form. [Confirm legal basis for your jurisdiction.]
          </p>
        </Section>
        <Section title="Who we share it with">
          <p>
            We never sell your details. They are processed by the service providers that run this site and deliver
            your message — [hosting provider], FormSubmit (which delivers form submissions by email), [CRM] — under their data-protection terms.
          </p>
        </Section>
        <Section title="How long we keep it">
          <p>[Retention period, e.g. up to 24 months after our last contact], unless you ask us to delete it sooner.</p>
        </Section>
        <Section title="Your rights">
          <p>
            You can ask to access, correct or delete your data, or withdraw consent, at any time by emailing {contact}.
          </p>
        </Section>
        <Section title="Cookies">
          <p>
            This site does not set advertising or analytics cookies. [Update this section if you add analytics.]
          </p>
        </Section>
      </>
    ),
  },
  terms: {
    title: 'Terms of Use',
    updated: '[date]',
    body: (
      <>
        <Section title="About this website">
          <p>
            This website provides general information about {site.name}’s marketing services. It does not form an
            offer or contract; any engagement is governed by a separate written agreement.
          </p>
        </Section>
        <Section title="No guarantees">
          <p>
            Marketing results depend on many factors outside our control. Examples, illustrative projects and sample
            visuals on this site are for explanation only and are not promises of specific results.
          </p>
        </Section>
        <Section title="Intellectual property">
          <p>Site content and design belong to {site.name} unless stated otherwise and may not be reused without permission.</p>
        </Section>
        <Section title="Liability">
          <p>[Limitation of liability clause — to be drafted for your jurisdiction.]</p>
        </Section>
        <Section title="Governing law">
          <p>These terms are governed by the laws of [country / state].</p>
        </Section>
        <Section title="Contact">
          <p>Questions about these terms: {contact}.</p>
        </Section>
      </>
    ),
  },
};
