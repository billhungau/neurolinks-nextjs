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
    title: "Transcranial Magnetic Stimulation (TMS) in Nanaimo, BC – NeuroLinks",
    seoTitle: "Psychiatric Assessment & TMS in Nanaimo, BC | NeuroLinks",
    seoDescription:
      "NeuroLinks Clinic in Nanaimo, BC offers Transcranial Magnetic Stimulation (TMS) and psychiatric assessment for treatment-resistant depression, OCD, and PTSD.",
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
    wpId: 1320,
    route: "/services/",
    title: "Services",
    seoTitle: "Psychiatric Assessment & Treatment in Nanaimo | NeuroLinks",
    seoDescription:
      "NeuroLinks Clinic in Nanaimo, BC specializes in TMS and psychiatric assessment for depression, OCD and PTSD. Safe, effective, and evidence-based care.",
    inSitemap: true,
  },
  {
    // Net-new NeuroLinks page: no WordPress source to migrate.
    wpId: 0,
    route: "/veterans/",
    title: "Care for Veterans",
    seoTitle: "Psychiatric Assessment & TMS for Veterans in BC | NeuroLinks",
    seoDescription:
      "Psychiatrist-led assessment, assessment and TMS treatment for Veterans in BC, with support navigating VAC and Medavie Blue Cross preauthorization.",
    inSitemap: true,
  },
  {
    wpId: 2197,
    route: "/psychiatrist-tms-nanaimo/",
    title: "About Us",
    seoTitle: "Dr. Chi Hung Au & Our Team | NeuroLinks Nanaimo",
    seoDescription:
      "NeuroLinks in Nanaimo offers expert psychiatric care, TMS therapy and individualized treatment planning for depression and OCD. Book a consultation today.",
    inSitemap: true,
  },
  {
    wpId: 1428,
    route: "/physician-referral/",
    title: "Physician Referral",
    seoTitle: "Refer a Patient for Psychiatric Assessment or TMS | NeuroLinks",
    seoDescription:
      "Refer a patient to NeuroLinks for psychiatric assessment or TMS in Nanaimo, BC. Complete the online form or contact the clinic for referral assistance.",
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
    title: "NeuroLinks Psychiatry TMS in Nanaimo",
    seoTitle: "Psychiatry Clinic in Nanaimo, BC | Psychiatry & TMS | NeuroLinks",
    seoDescription:
      "NeuroLinks is a psychiatrist-led psychiatry clinic in Nanaimo offering evidence-based care, including TMS and psychiatric assessment, for treatment-resistant depression and related conditions.",
    layout: "landing",
    inSitemap: false,
  },
] as const satisfies readonly PageRecord[];

export const SITEMAP_ROUTES = PAGE_MANIFEST.filter((page) => page.inSitemap).map(
  (page) => page.route,
);
