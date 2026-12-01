export type PageRecord = {
  wpId: number;
  route: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  layout?: "landing";
  inSitemap: boolean;
};

export const PAGE_MANIFEST = [
  {
    wpId: 1318,
    route: "/",
    title: "Transcranial Magnetic Stimulation (TMS) and Supervised NMDA Medication Treatment in Nanaimo, BC – NeuroLinks",
    seoTitle: "TMS & NMDA Treatment in Nanaimo, BC | NeuroLinks",
    seoDescription:
      "NeuroLinks Clinic in Nanaimo, BC offers psychiatric assessment, TMS and supervised NMDA treatment.",
    inSitemap: true,
  },
  {
    wpId: 1827,
    route: "/about-tms-treatment-on-psychiatric-illness/",
    title: "About TMS",
    seoTitle: "TMS Therapy in Nanaimo, Vancouver Island | NeuroLinks",
    seoDescription:
      "NeuroLinks psychiatry in Nanaimo provides TMS therapy for depression, OCD, and PTSD. A safe, effective, and non-invasive treatment. Book a consultation today.",
    inSitemap: true,
  },
  {
    wpId: 4760,
    route: "/ketamine-treatment-resistant-depression-nanaimo/",
    title: "Supervised NMDA Medication Treatment",
    seoTitle: "NMDA Treatment in Nanaimo, BC | NeuroLinks",
    seoDescription:
      "Learn what to expect from supervised in-clinic NMDA treatment in Nanaimo, BC, including psychiatric assessment, nurse monitoring and follow-up.",
    inSitemap: true,
  },
  {
    wpId: 1320,
    route: "/services-psychiatric-tms-ketamine-treatment/",
    title: "Services",
    seoTitle: "Psychiatric Assessment & Treatment in Nanaimo | NeuroLinks",
    seoDescription:
      "NeuroLinks Clinic in Nanaimo, BC specializes in psychiatric assessment, TMS and supervised NMDA treatment.",
    inSitemap: true,
  },
  {
    // Net-new NeuroLinks page: no WordPress source to migrate.
    wpId: 0,
    route: "/veterans/",
    title: "Care for Veterans",
    seoTitle: "Mental Health Treatment for Veterans in BC | NeuroLinks",
    seoDescription:
      "Psychiatrist-led assessment and treatment for Veterans experiencing depression, anxiety or trauma-related symptoms, with support preparing VAC preauthorization documentation.",
    inSitemap: true,
  },
  {
    wpId: 2197,
    route: "/psychiatrist-tms-nanaimo/",
    title: "About Us",
    seoTitle: "Dr. Chi Hung Au & Our Team | NeuroLinks Nanaimo",
    seoDescription:
      "Meet Dr. Chi Hung Au and the NeuroLinks team in Nanaimo. Learn about our psychiatrist-led interventional psychiatry services and individualized approach to care.",
    inSitemap: true,
  },
  {
    wpId: 1428,
    route: "/physician-referral/",
    title: "Physician Referral",
    seoTitle: "Physician Referral for Interventional Psychiatry | NeuroLinks",
    seoDescription:
      "Refer a patient to NeuroLinks for specialist psychiatric assessment and treatment in Nanaimo, BC. Complete the online form or fax the PDF referral.",
    inSitemap: true,
  },
  {
    wpId: 1457,
    route: "/contact/",
    title: "Contact",
    seoTitle: "Contact NeuroLinks | Nanaimo Psychiatry & TMS Clinic",
    seoDescription:
      "Contact NeuroLinks at 202-6010 Brickyard Road, Nanaimo. Phone 250-739-5530 or email contact@neurolinks.ca.",
    inSitemap: true,
  },
  {
    wpId: 5932,
    route: "/neurolinks-psychiatry-nanaimo-bc/",
    title: "NeuroLinks Psychiatry TMS and Supervised NMDA Medication Treatment in Nanaimo",
    seoTitle: "Psychiatry Clinic in Nanaimo, BC | NeuroLinks",
    seoDescription:
      "NeuroLinks provides psychiatrist-led assessment and individualized treatment planning for depression and related mental health conditions in Nanaimo, BC.",
    layout: "landing",
    inSitemap: false,
  },
] as const satisfies readonly PageRecord[];

export const SITEMAP_ROUTES = PAGE_MANIFEST.filter((page) => page.inSitemap).map(
  (page) => page.route,
);
