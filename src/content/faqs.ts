export type FaqSegment =
  | { type: "text"; value: string }
  | { type: "link"; value: string; href: string }
  | { type: "strong"; value: string };

export type FaqRich = FaqSegment[];

export type FaqCompareRow = {
  feature: string;
  tms: string;
  ect: string;
};

export type FaqBlock =
  | { type: "p"; content: FaqRich }
  | { type: "label"; value: string }
  | { type: "ul"; items: FaqRich[] }
  | { type: "compare"; rows: FaqCompareRow[] };

export type FaqAnswer = string | FaqRich | FaqBlock[];

export type FaqItem = { q: string; a: FaqAnswer };

export type FaqEvidenceLink = { value: string; href: string };

function segmentsText(segments: FaqRich): string {
  return segments.map((segment) => segment.value).join("");
}

function segmentsLinks(segments: FaqRich): FaqEvidenceLink[] {
  return segments
    .filter((segment): segment is Extract<FaqSegment, { type: "link" }> => segment.type === "link")
    .map(({ value, href }) => ({ value, href }));
}

export function isStructuredFaqAnswer(answer: FaqAnswer): answer is FaqBlock[] {
  const first = Array.isArray(answer) ? answer[0]?.type : undefined;
  return first === "p" || first === "label" || first === "ul" || first === "compare";
}

export function faqAnswerText(answer: FaqAnswer): string {
  if (typeof answer === "string") return answer;
  if (!isStructuredFaqAnswer(answer)) return segmentsText(answer);
  return answer
    .map((block) => {
      if (block.type === "p") return segmentsText(block.content);
      if (block.type === "label") return block.value;
      if (block.type === "ul") return block.items.map(segmentsText).join(" ");
      return block.rows
        .map((row) => `${row.feature} TMS ${row.tms} ECT ${row.ect}`.replace(/\s+/g, " ").trim())
        .join(" ");
    })
    .filter(Boolean)
    .join(" ");
}

export function faqEvidenceLinks(answer: FaqAnswer): FaqEvidenceLink[] {
  if (typeof answer === "string") return [];
  if (!isStructuredFaqAnswer(answer)) return segmentsLinks(answer);
  return answer.flatMap((block) => {
    if (block.type === "p") return segmentsLinks(block.content);
    if (block.type === "ul") return block.items.flatMap(segmentsLinks);
    return [];
  });
}

export function collectFaqEvidenceLinks(items: FaqItem[]): FaqEvidenceLink[] {
  return items.flatMap((item) => faqEvidenceLinks(item.a));
}

type AnswerPart = string | [phrase: string, href: string] | { strong: string };

function answer(...parts: AnswerPart[]): FaqRich {
  return parts.map((part) => {
    if (typeof part === "string") return { type: "text", value: part };
    if (Array.isArray(part)) return { type: "link", value: part[0], href: part[1] };
    return { type: "strong", value: part.strong };
  });
}

function para(...parts: AnswerPart[]): FaqBlock {
  return { type: "p", content: answer(...parts) };
}

function label(value: string): FaqBlock {
  return { type: "label", value };
}

function bullets(...items: string[]): FaqBlock {
  return { type: "ul", items: items.map((item) => answer(item)) };
}

export const TMS_FAQS: FaqItem[] = [
  {
    q: "How likely will depression improve with TMS?",
    a: [
      label("Depression without treatment resistance"),
      para(
        "In ",
        [
          "non treatment resistant depression",
          "https://bmcpsychiatry.biomedcentral.com/articles/10.1186/s12888-018-1989-z",
        ],
        ", most patients show significant improvement and two thirds of them can see absence of depressive symptoms.",
      ),
      label("Treatment-resistant depression"),
      para(
        "In ",
        [
          "treatment-resistant depression",
          "https://www.psychiatrist.com/jcp/depression/repetitive-transcranial-magnetic-stimulation-treatment-2/",
        ],
        ", about one in three patients show significant improvement. Compared to patients without TMS, TMS is more than 5 times as likely to achieve a clearance of depressive symptoms: remission rate of treatment-resistant depression with TMS 30%, without TMS 6%.",
      ),
    ],
  },
  {
    q: "Are there any side effects from TMS?",
    a: [
      para("Most side effects are mild and self-limiting."),
      label("Common effects"),
      para("The most common one would be headache and discomfort at the site of stimulation."),
      label("Rare risks"),
      para(
        "Rarely, there is a ",
        ["<0.1%", "https://www.sciencedirect.com/science/article/pii/S1935861X21001182"],
        " risk that seizure could occur. Notably, this is NOT higher than the ",
        ["lifetime prevalence", "https://www.ncbi.nlm.nih.gov/pmc/articles/PMC5272794/"],
        " of seizure in the general population.",
      ),
    ],
  },
  {
    q: "Is the effect of TMS durable?",
    a: [
      para(
        "Yes, the effect of TMS is durable. After the successful initial treatment, half of patients see sustained responses up to 1 year.",
      ),
      para(["Read more about the study", "https://pubmed.ncbi.nlm.nih.gov/30344109/"]),
      para(
        "Receiving a maintenance course of TMS can sustain the therapeutic effect of TMS. We also recommend patients to continue their oral antidepressants to maximize the durability of the treatment effect of TMS.",
      ),
    ],
  },
  {
    q: "I have been taking medications. Why do I need TMS?",
    a: [
      para(
        "Most patients are only treated with medications. However, ",
        [
          "up to 30%",
          "https://www.psychiatrist.com/jcp/depression/prevalence-national-burden-treatment-resistant-depression-major-depressive-disorder-in-us/",
        ],
        " of patients with depression are medication resistant (i.e. do not adequately respond to at least 2 antidepressants). This is even worse in obsessive-compulsive disorder, for which ",
        ["up to 60%", "https://www.sciencedirect.com/science/article/abs/pii/S0278584605003520?via%3Dihub"],
        " are treatment resistant.",
      ),
      para(
        "We often see residual symptoms in depression and obsessive-compulsive disorder, which can result in poor mental wellbeing; impaired social functioning, both occupational and interpersonal; and poor physical health.",
      ),
      para(
        "Therefore, when you have significant symptoms even with medications, you should consider TMS. TMS is a neuromodulation therapy, which has different mechanisms from medications. TMS is effective in reducing symptoms in treatment-resistant ",
        ["depression", "https://www.sciencedirect.com/science/article/abs/pii/S0165032720328573"],
        " and ",
        ["obsessive-compulsive disorder", "https://www.nature.com/articles/s41398-021-01453-0"],
        ".",
      ),
    ],
  },
  {
    q: "Who cannot receive TMS?",
    a: [
      para(
        "Most patients can receive TMS, but there are some contraindications. Since TMS involves magnetic induction, any patients with non-removable metal in their head (except braces or dental fillings) should not receive TMS.",
      ),
      para("Metal implants that can prevent TMS include:"),
      bullets(
        "brain stent",
        "aneurysm clip/coils",
        "deep brain stimulator",
        "metallic implants in your ears and eyes",
        "facial tattoos with metallic or magnetic-sensitive ink",
        "other metal devices or objects implanted in or near the head",
      ),
      para(
        "There are also some relative contraindications, mostly related to an increased risk of seizure. For example, a recent (<30 days) hemorrhagic stroke or head injury. Please discuss with our psychiatrist to evaluate the benefits and risks before the TMS treatment.",
      ),
    ],
  },
  {
    q: "What is the difference between TMS and electroconvulsive therapy (ECT)?",
    a: [
      para(
        "While both are effective for the treatment of several mental health conditions, they work differently. In contrast to ECT, TMS is non-invasive and it does not need anesthesia.",
      ),
      {
        type: "compare",
        rows: [
          { feature: "Anesthesia", tms: "non-invasive; does not need anesthesia", ect: "needs anesthesia" },
          {
            feature: "Recovery after treatment",
            tms: "can return to work straight after",
            ect: "requires recovery time (could be up to a few hours)",
          },
          {
            feature: "Memory effects",
            tms: "neutral/procognitive effect on memory",
            ect: "mild short-term memory loss and confusion",
          },
          {
            feature: "Seizure involvement",
            tms: "rarely induces seizure (<1/10000)",
            ect: "requires a seizure every time",
          },
          {
            feature: "Typical treatment course",
            tms: "30 sessions",
            ect: "6-12 sessions (3-6 weeks)",
          },
          {
            feature: "Coverage",
            tms: "not covered by MSP (enquire private insurance)",
            ect: "covered by MSP",
          },
        ],
      },
    ],
  },
  {
    q: "I am pregnant. Can I receive TMS?",
    a: [
      para(
        "TMS is considered safe for ",
        ["mothers", "https://link.springer.com/article/10.1007/s00737-013-0397-0"],
        " and the ",
        ["fetus", "https://journals.sagepub.com/doi/abs/10.1177/1039856221992636#abstract"],
        ". Treatment of depression during the pregnancy and post-partum period is important. With significant depressive symptoms in the mother, babies have more difficulties developing a secure attachment.",
      ),
      para(
        "A recently published ",
        ["long-term study", "https://pubmed.ncbi.nlm.nih.gov/33653123/"],
        " demonstrated the safety of TMS in both children and mothers. After the mothers had received TMS, they and their children were followed for more than 20 years. None of the mothers or children experienced any detrimental effects from TMS.",
      ),
    ],
  },
  {
    q: "What factors affect the treatment outcome?",
    a: [
      label("Positive predictors of TMS outcome include"),
      bullets(
        "shorter duration of depression",
        "recurrent depressive episode",
        "taking a concomitant antidepressant",
        "being less treatment resistant",
        "presence of sleep disturbance",
      ),
      label("Negative outcome predictors include"),
      bullets(
        "older age",
        "short duration of TMS therapy (<15 sessions)",
        "psychotic depression",
        "history of poor response to electroconvulsive therapy (ECT)",
      ),
      para(
        "Read More: ",
        [
          "Predictors of Response to Repetitive Transcranial Magnetic Stimulation in Depression: A Review of Recent Updates",
          "https://pubmed.ncbi.nlm.nih.gov/30690937/",
        ],
      ),
    ],
  },
  {
    q: "How good is the treatment effect in obsessive-compulsive disorder (OCD)?",
    a: [
      para(
        "The data with TMS has been encouraging. About 40-60% of patients with OCD are resistant to at least one medication. With TMS, ",
        ["near half of patients", "https://pubmed.ncbi.nlm.nih.gov/31109199/"],
        " with treatment resistant OCD can improve their symptoms significantly.",
      ),
      para(
        "TMS also ",
        ["improves depressive symptoms", "https://www.sciencedirect.com/science/article/pii/S0165032722000544"],
        " in addition to the obsessive-compulsive symptoms.",
      ),
    ],
  },
  {
    q: "Is a shorter but more intensive course of TMS available?",
    a: [
      para("Yes. The treatment course of TMS can be given several times a day over 5 days."),
      label("Published research"),
      para(
        "The remission rate was near 80% for patients with depression in a ",
        ["controlled study", "https://ajp.psychiatryonline.org/doi/10.1176/appi.ajp.2021.20101429"],
        " conducted by Stanford University.",
      ),
    ],
  },
];

export const NMDA_FAQS: FaqItem[] = [
  {
    q: "How effective is NMDA treatment?",
    a: answer(
      "Studies have examined the medication used in this treatment for ",
      ["treatment-resistant depression", "https://ajp.psychiatryonline.org/doi/full/10.1176/appi.ajp.2016.16010037"],
      " and ",
      ["chronic PTSD", "https://ajp.psychiatryonline.org/doi/full/10.1176/appi.ajp.2020.20050596"],
      ". In depression studies, a response commonly means that the score on a symptom scale has fallen by at least half. Patients may notice a smaller improvement, and some do not improve. The evidence varies by condition and route of administration. Research has also examined ",
      ["repeated treatment", "https://www.sciencedirect.com/science/article/abs/pii/S0165032720327026"],
      ". Findings from IV studies cannot tell us how likely an individual is to respond to an injection in clinic.",
    ),
  },
  {
    q: "When might I notice a change?",
    a: answer(
      "Some people notice changes early in the course, while others notice little or no change. An ",
      ["IV study with treatment for up to four weeks", "https://ajp.psychiatryonline.org/doi/full/10.1176/appi.ajp.2016.16010037"],
      " used a different route from the in-clinic injections described here. During the course, your team asks about changes in mood, sleep, daily functioning and side effects to help you and your psychiatrist decide whether to continue.",
    ),
  },
  {
    q: "How is the medication administered?",
    a: answer(
      "NeuroLinks offers intramuscular injections, which deliver the medication into a muscle. A registered nurse gives the injection in clinic under psychiatrist supervision and monitors you during the visit and recovery. The initial course is typically scheduled twice weekly over 3 weeks. Research has evaluated ",
      ["intramuscular", "https://link.springer.com/article/10.1186/s12888-022-04268-5"],
      " and ",
      ["subcutaneous injections", "https://www.frontiersin.org/journals/psychiatry/articles/10.3389/fpsyt.2021.513068/full"],
      ". Your psychiatrist will explain your treatment schedule, and the clinic will review recovery and transportation instructions before your first visit.",
    ),
  },
  {
    q: "What are the risks and side effects?",
    a: answer(
      "Potential effects include dizziness, nausea, changes in blood pressure, and temporarily feeling detached or disoriented. Your nurse monitors how you feel and checks your vital signs. Your psychiatrist can explain the findings of ",
      ["safety studies", "https://www.sciencedirect.com/science/article/pii/S0022395621001369"],
      " and the ",
      ["side effects", "https://www.clinicalkey.com/#!/content/playContent/1-s2.0-S2215036617302729"],
      " and longer-term risks relevant to you.",
    ),
  },
  {
    q: "Is maintenance treatment necessary?",
    a: "Maintenance is an individual decision. At follow-up, your psychiatrist reviews how long any improvement lasts, any side effects, and your preferences before discussing whether to continue or consider other options.",
  },
  {
    q: "What factors affect the treatment outcome?",
    a: answer(
      "Researchers have studied whether factors such as illness duration, symptom severity and previous treatment response predict outcomes. See these studies on ",
      ["possible predictors of improvement", "https://www.liebertpub.com/doi/abs/10.1089/cap.2023.0047"],
      " and ",
      ["factors associated with poorer response", "https://onlinelibrary.wiley.com/doi/abs/10.1002/hup.2836"],
      ". These findings have limits when predicting any individual’s response.",
    ),
  },
  {
    q: "Who may be advised against this treatment?",
    a: "Let your psychiatrist know about medical conditions, pregnancy, current medications, substance use and any history of psychosis. They will explain how factors such as uncontrolled blood pressure or an unstable heart condition may affect whether treatment is suitable.",
  },
  {
    q: "What if I feel distressed during treatment?",
    a: "Some people feel detached, anxious or disoriented during an appointment. Tell your nurse if this happens. They can help you manage the experience and continue monitoring you during recovery.",
  },
  {
    q: "Is the medication approved in Canada for depression?",
    a: answer(
      "The injectable medication used in this service is authorized in Canada for anesthetic uses. Its use here for depression is off-label. Your psychiatrist can explain what that means and discuss alternatives. See ",
      ["Health Canada’s information on off-label use", "https://www.canada.ca/en/health-canada/services/drugs-health-products/medeffect-canada/health-product-infowatch/march-2022.html"],
      ".",
    ),
  },
  {
    q: "How do I choose between NMDA treatment and TMS?",
    a: [
      para(
        "TMS uses magnetic pulses delivered through a coil placed against the scalp. A standard course usually involves visits on weekdays over several weeks, and most patients can return to their usual activities after each session.",
      ),
      para(
        "Supervised NMDA treatment involves an injection and a period of monitoring and recovery in clinic. The initial course typically involves two visits a week for three weeks. Plan for a ride home and follow the clinic’s instructions about when you can resume driving.",
      ),
      para(
        "The options have different ",
        ["short-term side effects", "https://www.thelancet.com/journals/lanpsy/article/PIIS2215-0366(22)00317-0/abstract"],
        ". Your psychiatrist can help you weigh those differences, your previous treatment response and how each schedule would fit around work, travel or other commitments.",
      ),
    ],
  },
];

export const LANDING_FAQS: FaqItem[] = [
  {
    q: "Why consider TMS or ketamine when medications haven't worked?",
    a: [
      para(
        "Some individuals do not experience sufficient benefit from antidepressant medications, or cannot tolerate their side effects.",
      ),
      para(
        "TMS and ketamine are ",
        { strong: "evidence-based treatments" },
        " that work through different mechanisms than traditional medications and may offer additional options when standard approaches have not provided adequate relief.",
      ),
      para(
        "These treatments are considered within a ",
        { strong: "psychiatrist-led assessment" },
        " to determine appropriateness and safety.",
      ),
    ],
  },
  {
    q: "How soon could I start noticing changes with treatment?",
    a: [
      para({ strong: "Response timelines vary." }),
      para(
        "With TMS, changes often emerge gradually over the course of treatment, though some individuals notice improvements earlier.",
      ),
      para(
        "Ketamine therapy may produce more rapid changes for some people, ",
        { strong: "sometimes within days" },
        ", though responses differ.",
      ),
      para("Your psychiatrist will discuss realistic expectations based on your clinical profile."),
    ],
  },
  {
    q: "Will the results last, or will my symptoms come back?",
    a: [
      para(
        "Both TMS and ketamine aim to produce meaningful symptom improvement, but ",
        { strong: "long-term outcomes vary" },
        " between individuals.",
      ),
      para(
        "Some people experience sustained benefit, while others may require maintenance strategies or additional treatments.",
      ),
      para(
        { strong: "Ongoing psychiatric monitoring" },
        " helps guide next steps if symptoms return.",
      ),
    ],
  },
  {
    q: "How do I know if I'm the right candidate for TMS or ketamine therapy?",
    a: [
      para(
        "Candidacy is determined through a ",
        { strong: "comprehensive psychiatric assessment" },
        " that reviews your diagnosis, treatment history, medical factors, and goals of care.",
      ),
      para(
        { strong: "Not everyone is suitable" },
        " for these treatments, and careful evaluation ensures that recommendations are safe, appropriate, and individualized.",
      ),
    ],
  },
  {
    q: "Are there any side effects I should know about?",
    a: [
      bullets(
        "TMS is generally well tolerated; common side effects may include scalp discomfort or headache, usually mild and temporary.",
        "Ketamine therapy can cause short-term effects such as dissociation, changes in blood pressure, or nausea, which are monitored closely during treatment.",
      ),
      para("Your psychiatrist will review potential risks and benefits in detail before proceeding."),
    ],
  },
  {
    q: "How do TMS and ketamine actually work on the brain?",
    a: [
      para(
        "Transcranial Magnetic Stimulation (TMS) uses ",
        { strong: "focused magnetic fields" },
        " to stimulate specific areas of the brain involved in mood regulation, particularly regions that may be underactive in depression. Repeated stimulation over time can help modify activity in neural circuits associated with depression and related conditions. TMS is ",
        { strong: "non-invasive" },
        " and does not require anesthesia.",
      ),
      para(
        "Ketamine therapy works through a different mechanism. Ketamine affects ",
        { strong: "glutamate signaling" },
        " in the brain and is thought to promote rapid changes in neural connectivity and plasticity. This mechanism is distinct from traditional antidepressants and may help explain why some individuals experience improvement even after multiple medication trials. Ketamine is administered in a medically supervised setting with careful monitoring.",
      ),
      para(
        "Both treatments are offered within a structured psychiatric assessment to determine appropriateness, safety, and expected benefit based on an individual's clinical history.",
      ),
    ],
  },
  {
    q: "What does a typical TMS treatment course look like?",
    a: [
      para(
        "TMS is delivered in outpatient sessions typically lasting ",
        { strong: "3–20 minutes" },
        ", depending on the protocol.",
      ),
      para("Treatments are usually provided ", { strong: "multiple times per week" }, " over several weeks."),
      para(
        "An accelerated TMS option may be available for selected individuals following psychiatric assessment.",
      ),
    ],
  },
  {
    q: "How is ketamine therapy administered and monitored?",
    a: [
      para(
        "Ketamine is administered ",
        { strong: "intramuscularly" },
        " by a ",
        { strong: "registered nurse" },
        " under the supervision of a psychiatrist.",
      ),
      para(
        "Each session takes place in a medically monitored setting, with careful observation before, during, and after treatment to ensure safety and comfort.",
      ),
    ],
  },
  {
    q: "What happens if I don't respond to TMS or ketamine?",
    a: [
      para({ strong: "Not all individuals respond" }, " to these treatments."),
      para(
        "If adequate benefit is not achieved, your psychiatrist will review alternative strategies, which may include:",
      ),
      bullets(
        "adjustments to treatment",
        "additional therapies",
        "referral for other evidence-based options",
      ),
    ],
  },
  {
    q: "Can I continue my current medications during treatment?",
    a: [
      para(
        { strong: "In many cases" },
        ", existing psychiatric medications are continued, though this depends on individual circumstances.",
      ),
      para(
        "Medication decisions are reviewed and managed by your psychiatrist as part of the overall treatment plan.",
      ),
    ],
  },
];
