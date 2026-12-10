import { consentServiceRows } from "../consent-services";
import type { PrivacyContent } from "../types";

/**
 * The Polish text in `content/pl/privacy.ts` is the authoritative version: the
 * controller is a Polish company and a supervisory authority would read that
 * one. This is a faithful translation of it, kept in step section by section.
 *
 * OPEN: see the note in the Polish file about identifying the controller.
 */
export const privacyContent: PrivacyContent = {
  seo: {
    title: "Privacy policy",
    description:
      "How KodaSoft processes contact-form and consent-based analytics data: what is collected, why, who processes it, how long it is kept and what rights you have.",
  },
  hero: {
    title: "Privacy policy",
    description:
      "This site uses Google Analytics and Microsoft Clarity, loaded through Google Tag Manager, only after you consent. Without that consent, none of these scripts is requested and no analytics cookies are set.",
  },
  updatedLabel: "Last updated",
  updatedAt: "2026-12-10",
  sections: [
    {
      heading: "1. Data controller",
      paragraphs: [
        "The controller of personal data submitted through this site is KodaSoft, the team behind the Opero platform.",
        "For anything concerning personal data - including exercising the rights described in section 8 - write to kontakt@kodasoft.pl or call +48 666 618 026.",
        "We have not appointed a Data Protection Officer, and we are not required to: we do not process data on a large scale, we do not monitor individuals regularly and systematically, and we process no special categories of data.",
      ],
    },
    {
      heading: "2. What we collect",
      paragraphs: [
        "We collect personal data in two places on this site. The first is the calendar on the book-a-demo page, an embedded Microsoft Bookings page: there you give your name, your email address, the time you pick and anything you choose to add in the booking form. The second is the contact form, where you send us:",
      ],
      list: [
        "your name - required,",
        "your email address - required,",
        "your message - required,",
        "your company name - optional,",
        "your phone number - optional,",
        "the topic you pick from a list - optional.",
      ],
    },
    {
      heading: "3. Technical data sent automatically",
      paragraphs: [
        "Two pieces of information travel with your enquiry that the form does not ask for: the language version of the site and the address of the page you sent it from. They exist so we know which language to reply in and what the enquiry is about.",
        "The form also carries a hidden trap field, invisible to a person. Spam robots fill it in. If it is filled in, the submission is discarded and reaches nobody. This is not processing of personal data - we only check whether the field stayed empty.",
        "Our hosting provider keeps standard server logs containing the IP address, the time of the request and the browser type. These are technical records needed to run the service and keep it secure; we do not combine them with form data and do not use them to identify visitors.",
        "If you consent to analytics, Google Tag Manager and Google Analytics receive technical and usage information such as the page address, session activity, approximate location, browser and device type. Google uses the IP address at collection time to determine approximate location and then discards it before the data is logged in Analytics.",
        "Under the same consent, Microsoft Clarity records how a visit unfolds: mouse movements, clicks, scrolling, window resizing and how the pages look. These are used to build session recordings and heatmaps. Text typed into form fields is masked in the browser and is not sent to Microsoft. Clarity derives approximate location from the IP address. We attach the Google Analytics client and session identifiers to each recording, so a recording can be matched with the statistics for the same visit.",
      ],
    },
    {
      heading: "4. Why we process the data, and on what basis",
      rows: [
        {
          term: "Replying to your enquiry and any sales conversation that follows",
          description:
            "Our legitimate interest under Article 6(1)(f) GDPR, namely handling correspondence addressed to us. If the conversation leads to working together, the basis becomes Article 6(1)(b) GDPR - steps taken before entering into a contract.",
        },
        {
          term: "The consent to be contacted, given when the form is submitted",
          description:
            "Article 6(1)(a) GDPR. You may withdraw it at any time by writing to kontakt@kodasoft.pl. Withdrawal does not affect the lawfulness of processing carried out beforehand.",
        },
        {
          term: "Keeping the site secure and free of abuse",
          description:
            "Our legitimate interest under Article 6(1)(f) GDPR in keeping the service running and filtering out automated submissions.",
        },
        {
          term: "Measuring visits and understanding how the site is used with Google Analytics and Microsoft Clarity",
          description:
            "Your consent under Article 6(1)(a) GDPR. Analytics remains disabled until you accept it, and you may withdraw your consent at any time through Cookie settings in the footer.",
        },
        {
          term: "Obligations imposed by law",
          description:
            "Article 6(1)(c) GDPR, where legislation - tax or accounting rules, for instance - requires us to retain particular records.",
        },
      ],
    },
    {
      heading: "5. How long we keep it",
      paragraphs: [
        "A booking made in the demo calendar is saved in our Microsoft 365 calendar, and we treat it like the correspondence described below.",
        "A form submission arrives in our mailbox as an email. The site stores it in no database of its own - once the message is sent, nothing of it remains on the website side.",
        "Correspondence that did not lead to working together is deleted no later than 24 months after the last contact.",
        "Where a contract was concluded, data relating to its performance is kept for the period required by law - tax and accounting rules in particular - and then until the relevant limitation periods expire.",
        "Server logs are retained by our hosting provider under its own retention policy, typically for a period counted in days.",
        "Your cookie choice remains in your browser's local storage until you change it or clear site data. We rely on a consent for 13 months and on a refusal for 6 months; after that we ask again. Google Analytics cookies expire after up to two years by default; withdrawing consent disables Analytics and removes its cookies from this site.",
        "User-level and event-level analytics data is retained in Google Analytics only for the retention period configured for the property, within the limits available for a standard Google Analytics account.",
        "Microsoft Clarity session recordings are available for 30 days after recording and heatmaps for 9 months. The _clck cookie expires after one year and _clsk after one day; section 10 gives the lifetimes of Microsoft's cookies.",
      ],
    },
    {
      heading: "6. Who else processes the data",
      paragraphs: [
        "We do not sell data and we do not share it for marketing. We use the following providers:",
      ],
      rows: [
        {
          term: "Vercel Inc.",
          description:
            "Hosting for the site and measurement of page loading speed. Processes the technical data described in section 3.",
        },
        {
          term: "Resend (Plus Five Five, Inc.)",
          description:
            "Delivery of the email generated by the contact form. Processes what you typed into the form, solely in order to deliver it to our mailbox.",
        },
        {
          term: "Google Ireland Limited",
          description:
            "Google Tag Manager and Google Analytics, loaded only after consent, measure visits and site usage. Advertising storage, advertising user data, ad personalization and Google signals are disabled in the site's tag configuration.",
        },
        {
          term: "Microsoft Ireland Operations Limited - Microsoft 365 and Microsoft Bookings",
          description:
            "The demo booking calendar, booking confirmations sent by email, and Microsoft Teams meetings. Processes what you enter in the booking form as our processor, under Microsoft's data protection addendum. The calendar loads from Microsoft's servers only on the book-a-demo page.",
        },
        {
          term: "Microsoft Ireland Operations Limited",
          description:
            "Microsoft Clarity, loaded only after analytics consent, creates the session recordings and heatmaps described in section 3. It also receives the Google Analytics client and session identifiers. According to Microsoft, Clarity operates as a data controller, so Microsoft also processes this data on its own account, under its privacy statement.",
        },
      ],
    },
    {
      heading: "7. Transfers outside the European Economic Area",
      paragraphs: [
        "Vercel and Resend are established in the United States. Google Tag Manager and Google Analytics are provided in Europe by Google Ireland Limited, which may use affiliates and subprocessors in other countries. Microsoft Clarity and Microsoft 365 with Microsoft Bookings are provided in Europe by Microsoft Ireland Operations Limited, which transfers data to Microsoft Corporation in the United States under standard contractual clauses. Data may therefore be processed outside the European Economic Area.",
        "Such transfers rely on the safeguards set out in Chapter V GDPR - standard contractual clauses approved by the European Commission, or the adequacy decision covering the EU-US Data Privacy Framework - as set out in the data processing agreements concluded with those providers.",
        "We will provide a copy of the safeguards in place on request sent to kontakt@kodasoft.pl.",
      ],
    },
    {
      heading: "8. Your rights",
      paragraphs: ["In relation to your data you have the right to:"],
      list: [
        "access it and obtain a copy,",
        "have inaccurate data corrected and incomplete data completed,",
        "have it erased,",
        "have its processing restricted,",
        "object to processing based on legitimate interest,",
        "have data processed on the basis of consent or a contract ported elsewhere,",
        "withdraw consent at any time, without affecting the lawfulness of earlier processing,",
        "lodge a complaint with the President of the Personal Data Protection Office, ul. Stawki 2, 00-193 Warsaw, Poland.",
      ],
    },
    {
      heading: "9. Is providing data mandatory",
      paragraphs: [
        "Providing data is entirely voluntary, but without a name, an email address and a message we cannot answer the enquiry. The remaining fields may be left blank.",
        "Consent to cookies is voluntary and refusing it does not affect access to the site. We take no automated decisions and do not use Google Analytics or Microsoft Clarity to build individual marketing profiles.",
      ],
    },
    {
      heading: "10. Cookies and tracking technologies",
      paragraphs: [
        "The site stores your choice (the groups you allowed and the date of the decision) in local storage so it can respect it on later visits. This preference is necessary and needs no consent.",
        "Other services are grouped into analytics and marketing. They run in Google's basic consent mode: until you switch a group on, its scripts are not requested, no data is sent and no cookies are set. A group with no service is not shown in the banner.",
        "You can grant or withdraw consent at any time through Cookie settings in the footer. Withdrawing analytics consent stops further collection and removes the Google Analytics and Microsoft Clarity cookies set on this site's domain. Cookies Microsoft sets on its own domains (clarity.ms, bing.com) can be removed in your browser settings.",
        "The demo booking calendar is Microsoft's own page embedded in ours, and it loads only on the book-a-demo page. Microsoft may set the cookies that page needs to work on its own domains; we do not read or use them.",
        "The typeface used on the site is bundled onto our own server when the site is built. Your browser makes no request to a third party to load it.",
        "Vercel Speed Insights also collects anonymous page-speed metrics such as how long the largest element takes to appear. It uses no cookies and cannot identify an individual.",
        "Services that need consent, with their cookies and how long they are kept:",
      ],
      rows: consentServiceRows("en"),
    },
    {
      heading: "11. Links to other sites",
      paragraphs: [
        "The site links to external pages, including the KodaSoft profile on LinkedIn and the technical documentation. Once you open them, the privacy policies of those services apply, and we have no control over them.",
      ],
    },
    {
      heading: "12. Changes to this policy",
      paragraphs: [
        "We update this policy whenever the way the site works changes - when a new tool that processes data is added, for instance. The date of the last update appears at the top of the document.",
        "Earlier versions are available on request sent to kontakt@kodasoft.pl.",
      ],
    },
  ],
};
