import Image from "next/image";
import Link from "next/link";
import { SiteChrome } from "@/components/SiteChrome";
import { ButtonLink } from "@/components/ButtonLink";
import { Reveal } from "@/components/Reveal";
import { FaqAccordion } from "@/components/FaqAccordion";
import { FaqJsonLd } from "@/components/FaqJsonLd";
import { TextLink } from "@/components/TextLink";
import { TmsDisclosure } from "@/components/tms/TmsDisclosure";
import { TmsSectionNav } from "@/components/tms/TmsSectionNav";
import type { FaqItem } from "@/content/faqs";
import { MEDIA } from "@/lib/media";
import { IMG_SIZES } from "@/lib/image-sizes";
import { PAGE_OG_IMAGES, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "NMDA Treatment in Nanaimo, BC | NeuroLinks",
  description:
    "Learn what to expect from supervised in-clinic NMDA treatment in Nanaimo, BC, including psychiatric assessment, nurse monitoring and follow-up.",
  path: "/ketamine-treatment-resistant-depression-nanaimo/",
  image: PAGE_OG_IMAGES.services,
});

const TREATMENT_SECTIONS = [
  { id: "overview", label: "Overview" },
  { id: "what-to-expect", label: "What to expect" },
  { id: "how-ketamine-works", label: "How it works" },
  { id: "conditions", label: "Conditions" },
  { id: "safety", label: "Safety" },
  { id: "faqs", label: "FAQs" },
] as const;

const APPOINTMENT_FAQS: FaqItem[] = [
  {
    q: "What happens at the initial assessment?",
    a: "Your psychiatrist reviews your symptoms, past treatments and medical history, then discusses which options may be suitable for you.",
  },
  {
    q: "How is treatment supervised?",
    a: "A registered nurse administers the medication by injection and monitors your vital signs and how you feel during the visit. A psychiatrist oversees your treatment.",
  },
  {
    q: "When will I know which medication is being considered?",
    a: "If your psychiatrist recommends a medication, they will tell you its name and explain the evidence, potential side effects and alternatives before you decide whether to proceed.",
  },
  {
    q: "How will we decide whether to continue treatment?",
    a: "Your care team reviews your symptoms, response and any side effects during follow-up. Your psychiatrist discusses any changes to the treatment plan with you.",
  },
];

const SUPPORT = [
  {
    index: "01",
    stage: "Before treatment",
    title: "Feel prepared",
    body: "Before every session, your nurse explains what to expect, discusses any concerns and helps you approach treatment with realistic expectations.",
  },
  {
    index: "02",
    stage: "During treatment",
    title: "Feel supported",
    body: "Your nurse provides reassurance and support as the experience unfolds, while monitoring your vital signs and how you are feeling.",
  },
  {
    index: "03",
    stage: "After treatment",
    title: "Make sense of the experience",
    body: "After the session, your nurse helps you reflect on the experience, discuss any difficult feelings and consider what may be helpful in your daily life.",
  },
] as const;

const PRINCIPAL = [
  "Major depressive disorder",
  "Treatment-resistant depression",
  "Bipolar depression",
] as const;

const INDIVIDUAL = [
  "Post-traumatic stress disorder",
  "Anxiety disorders",
  "Obsessive-compulsive disorder",
  "Selected pain conditions",
] as const;

const SELECTION = [
  "diagnosis and previous treatment",
  "relevant medical and cardiovascular factors",
  "current medications",
  "substance-use considerations",
  "pregnancy considerations where relevant",
  "previous adverse reactions",
  "ability to participate safely in treatment and follow-up",
] as const;

function RippleMotif() {
  return (
    <svg
      className="ket-ripple"
      viewBox="0 0 240 180"
      aria-hidden="true"
      focusable="false"
    >
      <g fill="none" stroke="currentColor" strokeWidth="1.1">
        <ellipse cx="168" cy="96" rx="22" ry="16" />
        <ellipse cx="168" cy="96" rx="44" ry="32" />
        <ellipse cx="168" cy="96" rx="68" ry="50" />
        <ellipse cx="168" cy="96" rx="94" ry="70" />
        <path d="M18 96h210" />
      </g>
    </svg>
  );
}

export default function NmdaTreatmentPage() {
  return (
    <SiteChrome>
      <section id="ket-hero" className="ket-hero relative overflow-hidden bg-[var(--nl-navy)]">
        <div className="absolute inset-0">
          <Image
            src={MEDIA.servicesBanner}
            alt=""
            fill
            priority
            sizes={IMG_SIZES.fullBleed}
            className="hero-photo object-cover object-center"
          />
          <div className="hero-scrim pointer-events-none absolute inset-0 md:hidden" aria-hidden="true" />
          <div className="ket-hero-wash pointer-events-none absolute inset-0 hidden md:block" aria-hidden="true" />
          <div
            className="hero-top-scrim pointer-events-none absolute inset-x-0 top-0 md:hidden"
            aria-hidden="true"
          />
          <div
            className="pointer-events-none absolute inset-x-0 top-0 hidden h-24 bg-gradient-to-b from-[var(--nl-navy)]/55 to-transparent md:block"
            aria-hidden="true"
          />
        </div>
        <div className="nl-wrap relative z-10 flex min-h-[clamp(500px,64svh,570px)] flex-col justify-end pt-20 pb-8 md:justify-center md:py-16">
          <div className="hero-intro max-w-[36rem]">
            <h1 className="hero-enter font-serif text-[clamp(2.25rem,6vw,3.75rem)] font-semibold leading-[1.02] text-white">
              Supervised NMDA Medication Treatment
            </h1>
            <p className="hero-enter hero-enter-2 mt-4 max-w-[36ch] text-[0.975rem] leading-[1.55] text-white/90 md:mt-5 md:max-w-md md:text-[1.05rem] md:leading-[1.65]">
              In-clinic treatment in Nanaimo with registered nurse monitoring and psychiatrist
              oversight.
            </p>
            <div className="hero-enter hero-enter-3 mt-7 flex flex-wrap gap-3">
              <ButtonLink
                href="/contact/"
                variant="accent"
                className="grow basis-36 whitespace-nowrap md:grow-0"
              >
                Request an assessment
              </ButtonLink>
              <ButtonLink
                href="#what-to-expect"
                variant="on-dark"
                className="grow basis-36 whitespace-nowrap md:grow-0"
              >
                What to expect
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <TmsSectionNav sections={TREATMENT_SECTIONS} />

      <section id="overview" className="tms-section ket-ivory">
        <div className="tms-wrap">
          <Reveal>
            <h2 className="tms-h2">What is supervised in-clinic treatment?</h2>
            <p className="tms-lede mt-4">
              If depression symptoms have persisted despite previous treatment, a psychiatric
              assessment can help clarify your options. Your psychiatrist reviews what you have
              tried and discusses whether supervised treatment or another option may be appropriate.
            </p>
            <p className="tms-lede mt-4">
              When supervised treatment is recommended, your psychiatrist explains what it involves,
              the potential benefits and risks, and the alternatives before you decide whether to
              proceed.
            </p>
          </Reveal>
        </div>
      </section>

      <section id="what-to-expect" className="tms-section bg-white">
        <div className="tms-wrap">
          <Reveal>
            <h2 className="tms-h2">Support before, during and after every session</h2>
            <p className="tms-lede mt-4">
              An experienced registered nurse helps you prepare for each treatment, supports you
              throughout the experience and helps you reflect afterward. Your vital signs are
              monitored alongside your comfort and wellbeing.
            </p>
            <p className="ket-admin">
              The medication is given by injection at the clinic by a registered nurse under
              psychiatrist supervision.
            </p>
            <div className="ket-support-block">
              <div className="ket-support-rule" aria-hidden="true" />
              <ol className="ket-support-grid">
                {SUPPORT.map((item) => (
                  <li key={item.index}>
                    <p className="ket-support-index">{item.index}</p>
                    <p className="ket-support-stage">{item.stage}</p>
                    <h3>{item.title}</h3>
                    <p>{item.body}</p>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="how-ketamine-works" className="tms-section ket-gold">
        <div className="tms-wrap">
          <Reveal className="ket-mech">
            <div className="relative">
              <RippleMotif />
              <h2 className="tms-h2">How NMDA treatment works</h2>
              <p className="tms-lede mt-4">
                The medication acts on NMDA receptors. Its effects on mood are thought to involve
                changes in glutamate signalling and neuroplasticity. The precise antidepressant
                mechanism remains an active area of research.
              </p>
            </div>
            <TmsDisclosure summary="Read more about proposed mechanisms">
              <ul>
                <li>
                  The medication temporarily blocks NMDA receptors. These receptors help regulate
                  communication between brain cells.
                </li>
                <li>
                  The medication may affect signalling through glutamate, a chemical that helps brain
                  cells communicate. Researchers are studying how changes in this signalling may
                  affect mood.
                </li>
                <li>
                  Researchers are also studying possible effects on{" "}
                  <a
                    href="https://www.nature.com/articles/s41398-023-02451-0"
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    brain plasticity
                  </a>
                  , including processes that involve proteins such as brain-derived neurotrophic
                  factor (BDNF).
                </li>
              </ul>
            </TmsDisclosure>
          </Reveal>
        </div>
      </section>

      <section id="conditions" className="tms-section tms-mist">
        <div className="tms-wrap">
          <Reveal>
            <h2 className="tms-h2">Conditions considered for NMDA treatment</h2>
            <p className="tms-lede mt-4">
              The evidence and regulatory status vary by condition. Your psychiatrist reviews your
              diagnosis and treatment history to determine whether supervised in-clinic treatment
              may be appropriate for you.
            </p>
            <div className="tms-condition-grid">
              <div>
                <h3>Principal clinical focus</h3>
                <ul>
                  {PRINCIPAL.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Considered individually</h3>
                <ul>
                  {INDIVIDUAL.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="safety" className="tms-section bg-white">
        <div className="tms-wrap">
          <Reveal>
            <h2 className="tms-h2">Careful selection and monitored treatment</h2>
            <div className="ket-safety">
              <div>
                <h3>Careful patient selection</h3>
                <p>
                  Suitability is assessed individually before treatment is recommended. A
                  psychiatrist reviews your diagnosis, previous treatments, medical history and
                  relevant safety considerations, then discusses whether supervised treatment may be
                  appropriate.
                </p>
                <ul>
                  {SELECTION.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3>Monitored treatment</h3>
                <p>
                  Treatment occurs in a controlled clinical setting. Response and tolerability
                  are monitored. Temporary psychological and physical effects can occur, and the
                  treatment plan may be adjusted according to clinical response.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="ket-tms-link-band ket-ivory">
        <div className="tms-wrap">
          <TextLink href="/about-tms-treatment-on-psychiatric-illness/">
            Also considering TMS? Learn about TMS
          </TextLink>
        </div>
      </section>

      <section className="tms-section tms-navy tms-assess">
        <div className="tms-wrap">
          <Reveal>
            <h2 className="tms-h2">Discuss your treatment options</h2>
            <p className="tms-lede tms-lede-on-dark mt-4">
              Our team can explain how to arrange a psychiatric assessment and what information
              to bring about your previous treatments.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/contact/" variant="accent">
                Request an assessment
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="faqs" className="tms-section bg-white">
        <div className="tms-wrap">
          <FaqJsonLd items={APPOINTMENT_FAQS} />
          <div className="tms-faq-layout">
            <div className="tms-faq-intro">
              <h2 className="tms-h2">Frequently asked questions</h2>
              <p className="tms-lede mt-4">
                Answers to common questions about assessment, supervision and follow-up.
              </p>
              <p className="mt-6">
                <Link href="/contact/" className="tms-text-link">
                  Contact the clinic
                </Link>
              </p>
            </div>
            <FaqAccordion items={APPOINTMENT_FAQS} variant="editorial" />
          </div>
        </div>
      </section>
    </SiteChrome>
  );
}