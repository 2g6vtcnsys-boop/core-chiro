// Real content from corechiro.co.uk (home, about, conditions, FAQ; read 2026-10-31).
// Every direction draws from here so the three looks compare like-for-like.
// Rule: nothing invented. Anything we don't have is a <Ph> ("Ka Kin to supply").
// Claims stay inside ASA/CAP guidance for chiropractors: musculoskeletal only,
// so the "Wellness Care" and nerve-interference lines on his old site are
// deliberately left out. ("Tension and inability to relax" is on the CAP list,
// and on his own condition list of 16 Dec 2026.)

import portrait from "./assets/portrait.webp";
import room from "./assets/room.webp";
import emblem from "./assets/logo-emblem.webp";
import wordmark from "./assets/logo-word.webp";
// Ka Kin's own photos and video (sent 2026-11-01)
import kakinSpine from "./assets/kakin-spine.webp";
import roomWide from "./assets/room-wide.webp";
import roomTable from "./assets/room-table.webp";
import roomCertificates from "./assets/room-certificates.webp";
import exam from "./assets/exam.mp4";
import examPoster from "./assets/exam-poster.webp";
// Ka Kin's second batch of photos and video (sent 2026-12-16)
import visitConsultation from "./assets/visit-consultation.webp";
import visitFindings from "./assets/visit-findings.webp";
import adjustLowBack from "./assets/adjust-low-back.webp";
import adjustLowerBack from "./assets/adjust-lower-back.webp";
import adjustMidBack from "./assets/adjust-mid-back.webp";
import childExam from "./assets/child-exam.webp";
import newPatient from "./assets/new-patient.mp4";
import newPatientPoster from "./assets/new-patient-poster.webp";
import arrival from "./assets/arrival.mp4";
import arrivalPoster from "./assets/arrival-poster.webp";
import officeVisit from "./assets/office-visit.mp4";
import officeVisitPoster from "./assets/office-visit-poster.webp";
// © OpenStreetMap contributors, recoloured to A's palette; 1200×900, his door at the centre
import map from "./assets/map.webp";
// Ka Kin's editable content (src/editable/, rules in src/edit.schema.ts). The
// values below read from it, so every page stays in step with his edits.
import { editable, resolveSrc } from "./editable";
const { basics } = editable;

export const img = {
  portrait, room, emblem, wordmark, kakinSpine, roomWide, roomTable, roomCertificates, exam, examPoster, map,
  visitConsultation, visitFindings, adjustLowBack, adjustLowerBack, adjustMidBack, childExam,
  newPatient, newPatientPoster, arrival, arrivalPoster, officeVisit, officeVisitPoster,
};

type Photo = { src: string; alt: string; w: number; h: number };

export const site = {
  name: "Core Chiro",
  practitioner: "Dr Ka Kin Lee",
  short: "Ka Kin",
  role: "Doctor of Chiropractic",
  area: "Richmond",
  address: ["3 Sheridan Road", "Richmond", "TW10 7NH"],
  phone: basics.phone,
  // derived, so an edited phone number can't leave the tel: links behind
  tel: "+44" + basics.phone.replace(/\D/g, "").replace(/^0/, ""),
  email: basics.email,
  instagram: "corechiro.uk",
  // The live site has its own /book-now page; the mock-up linked to his old one.
  book: import.meta.env.VITE_LIVE ? "/book-now/" : "https://www.corechiro.co.uk/book-now/",
  url: "https://www.corechiro.co.uk",
  instagramUrl: "https://www.instagram.com/corechiro.uk",
  maps: "https://www.google.com/maps/search/?api=1&query=Core+Chiro%2C+3+Sheridan+Road%2C+Richmond+TW10+7NH",
  directions: "https://www.google.com/maps/dir/?api=1&destination=Core+Chiro%2C+3+Sheridan+Road%2C+Richmond+TW10+7NH",
  area2: "Ham, Richmond",
  // his own headline and welcome
  headline: "Your go-to family chiropractor in Richmond",
  welcome: "My goal is to serve the families in Richmond and its surrounding areas.",
  // Fees changed by Ka Kin, 16 Dec 2026: no free consultation any more
  offer: basics.offer,
  offerDetail: basics.offerDetail,
};

export const credentials = [
  { k: "GCC", v: "Registered with the General Chiropractic Council, fully insured" },
  { k: "UCA", v: "Member of the United Chiropractic Association" },
  { k: "MChiro", v: "Master of Chiropractic, first-class honours, AECC" },
  { k: "HK", v: "Also registered as a chiropractor in Hong Kong" },
];

// Short versions for chips and checklists
export const reasons = [
  "GCC registered and fully insured",
  "First-class Master of Chiropractic (AECC)",
  "Every age, from a few days old to their nineties",
  "Fees listed openly, before you book",
];

export const story = {
  meaning: "His Chinese name, Ka Kin, means “healthy family”.",
  chapters: editable.pages.home.story,
};

// His process, from the About page and FAQ. Order is real, so numbering is honest.
export const visit = [
  {
    step: "Consultation",
    when: "Visit 1",
    text: "A full history: what hurts, since when, and what makes it better or worse.",
  },
  {
    step: "Examination",
    when: "Visit 1",
    text: "A chiropractic examination to find the cause. No adjustment on the first visit.",
  },
  {
    step: "X-rays, if needed",
    when: "Visit 1",
    text: "Only when the examination calls for them. £49 per region.",
  },
  {
    step: "Report of Findings",
    when: "Visit 2",
    text: "Ka Kin explains what he found and what he recommends. Your first adjustment is on this visit.",
  },
  {
    step: "Your care",
    when: "Ongoing",
    text: "Specific adjustments, with stretching, exercise, posture and lifestyle advice. Most people need 8 to 16 sessions.",
  },
];

// From his "Conditions helped" graphic, kept to the musculoskeletal ones.
export type Region = { id: string; label: string; levels: string; conditions: string[]; text: string };
export const regions: Region[] = [
  {
    id: "neck",
    label: "Neck",
    levels: "C1–C7",
    conditions: ["Neck pain", "Headaches from the neck"],
    text: "Neck pain is one of the most common problems Ka Kin sees: at any time about one person in five has it.",
  },
  {
    id: "shoulder",
    label: "Shoulders & upper back",
    levels: "T1–T12",
    conditions: ["Shoulder complaints", "Muscle spasms"],
    text: "Stiffness and spasm between the shoulder blades, and shoulders that ache or won't move freely.",
  },
  {
    id: "lower",
    label: "Lower back",
    levels: "L1–L5",
    conditions: ["Back pain", "Sciatica"],
    text: "Low back pain, and pain that travels down the leg. The examination finds where it starts.",
  },
  {
    id: "hip",
    label: "Hips & knees",
    levels: "Pelvis & legs",
    conditions: ["Hip pain", "Knee pain"],
    text: "Ka Kin trained in extremity adjustments as well as the spine, so hips and knees are part of the picture.",
  },
];

// Fees. Adjustments as his old booking system (PracticeHub) charged them,
// read 2026-11-01. From Ka Kin, 16 Dec 2026: no free consultation; the new
// patient consultation (visit 1) is £39 and replaces both the free one and
// the £80 new patient appointment; X-rays are £49. The PracticeHub deposit
// splits (£40 + £40, £30 + £30) went with PracticeHub, so they're not shown.
export const fees = editable.fees;

// From his email of 3 Nov 2026, in his words.
export const gettingHere = editable.gettingHere;

// From Ka Kin on his call with Douglas, 28 Nov 2026 (replaces his old footer hours).
export const hours = editable.hours;

// The five steps in his own words (About page), trimmed. The fee and session
// lines come from his FAQ. Photos: his, named by him for these steps.
const stepPhoto = (p: { src: string; alt: string; w: number; h: number }): Photo => ({ ...p, src: resolveSrc(p.src) });
const sp = editable.photos.steps;
// his five steps, words from his editable JSON; the photos stay with each step
const stepPhotos: (Photo[] | undefined)[] = [[stepPhoto(sp.consultation)], [stepPhoto(sp.examination)], undefined, [stepPhoto(sp.findings)], [stepPhoto(sp.careWide), stepPhoto(sp.careTall)]];
export const steps: { step: string; when: string; text: string; photos?: Photo[] }[] = editable.pages.newPatients.steps.map((s, i) => ({
  ...s,
  ...(stepPhotos[i] ? { photos: stepPhotos[i] } : {}),
}));

// His FAQ, lightly tidied. Left out: "Most people can benefit from chiropractic
// care" (too broad a claim under ASA guidance), and the cost and cancellation
// answers, which sit in the fees section instead.
export const faqs = editable.faqs;

// His Google reviews, word for word (Google Maps, re-read 2026-12-16: 5.0
// from 7). Google now lists 7, down from 13 on 29 Nov; Maxime Davis and Alex
// Peng, quoted here before, are no longer on it, so they're gone from the
// site too. Six shown. Left out: Lai Bing Sin's, because Google only shows it
// as a machine translation from Chinese, not in his patient's own words.
export const google = editable.reviews.google;
export const reviews = editable.reviews.reviews;

// Condition pages (drafted 2026-11-29, for Ka Kin to approve before they go live).
// Kept to the CAP/ASA list for chiropractors (advice "Health: Chiropractic",
// 1 Jun 2023): back pain not from injury or accident, mechanical neck pain (not
// whiplash), cervicogenic headache and migraine prevention, sciatica (general
// references only: no pain-reduction claims), shoulder complaints and rotator
// cuff (not frozen shoulder), joint pain, hip and knee OA only alongside core
// treatment and exercise, minor sports injuries, muscle spasms. His process,
// care and session numbers are from his own site; the "get help first" lists
// follow NHS advice for each condition.
export type Condition = {
  id: string;
  name: string; // short name for links and the footer
  h1: string;
  title: string; // <title>
  description: string; // meta description
  region: string[]; // which spine areas link here
  lead: string;
  about: string[];
  assess: string;
  care: string;
  first?: string;
  urgent: string[];
  img: "kakinSpine" | "roomWide" | "roomTable" | "roomCertificates";
  imgAlt: string;
};

export const conditions: Condition[] = [
  {
    id: "back-pain",
    name: "Back pain and lumbago",
    h1: "Back pain and lumbago",
    title: "Back pain and lumbago | Chiropractor in Ham, Richmond | Core Chiro",
    description:
      "Back pain or lumbago? Dr Ka Kin Lee, chiropractor at 3 Sheridan Road, Ham, Richmond, finds the cause first, then builds your care around it. New patient consultation £39.",
    region: ["lower"],
    lead: "Back pain is one of the most common reasons people come to see Ka Kin. Whether it started this week or has been there for years, he begins by finding out where it's coming from.",
    about: [
      "Lumbago is an older word for pain in the lower back. It can be a dull ache that's there most of the time, or a sharp pain that catches you when you bend, lift or get up from a chair. Many people find it's worse after sitting for a long time, or first thing in the morning.",
      "Most back pain comes from the muscles, joints and ligaments around the spine rather than anything serious. The way you sit, work and move, and how active you are, can all play a part. That's why Ka Kin looks at the whole picture, not only the sore spot.",
    ],
    assess:
      "Your first visit starts with a full history: where it hurts, how it started, what makes it better or worse, and how it affects your day. Ka Kin then examines your posture and how your spine and hips move, and carries out orthopaedic tests. X-rays are taken only if the examination calls for them.",
    care: "From your second visit, your care is built around what he found: specific adjustments, with stretches and exercises to do at home, and advice on posture, sitting and lifting. On average, patients need 8 to 16 sessions, depending on the problem.",
    first: "If your back pain started after a fall, an accident or an injury, see your GP first.",
    urgent: [
      "numbness or tingling around your genitals or bottom",
      "difficulty peeing, or you can't control when you pee or poo",
      "numbness, pins and needles or weakness in both legs, or weakness that's getting worse",
      "back pain with a high temperature, chest pain or weight loss you can't explain",
    ],
    img: "kakinSpine",
    imgAlt: "Dr Ka Kin Lee explaining the spine with a model",
  },
  {
    id: "neck-pain-and-headaches",
    name: "Neck pain and headaches",
    h1: "Neck pain and headaches from the neck",
    title: "Neck pain and headaches | Chiropractor in Ham, Richmond | Core Chiro",
    description:
      "Neck pain and headaches that start in the neck: how Dr Ka Kin Lee, chiropractor in Ham, Richmond, assesses and treats them. New patient consultation £39.",
    region: ["neck"],
    lead: "A stiff, aching neck often comes with headaches that start at the back of the head. Ka Kin looks at the neck and upper back together, to find what's behind both.",
    about: [
      "Mechanical neck pain is the everyday kind: a neck that's stiff when you turn your head, aches after a day at a desk or on your phone, or is sore after sleeping awkwardly. It often spreads into the shoulders or between the shoulder blades.",
      "Some headaches come from the neck itself; doctors call them cervicogenic headaches. They usually start at the back of the head or the base of the skull, often on one side, and come with a stiff neck. Ka Kin also sees people who get migraines, as part of helping to prevent them, and can talk you through whether chiropractic suits you.",
    ],
    assess:
      "Ka Kin takes a full history, including when your headaches come on and how you sit, work and sleep. He then examines your posture and how your neck and upper back move, and carries out orthopaedic tests. X-rays are taken only if the examination calls for them.",
    care: "Your care may combine specific adjustments to the neck and upper back with stretches and exercises, and advice on your desk, screens, posture and sleep. On average, patients need 8 to 16 sessions, depending on the problem.",
    first: "If your neck pain started after a car accident, a fall or another injury, such as whiplash, see your GP first.",
    urgent: [
      "a sudden, severe headache unlike any you've had before",
      "a headache with a stiff neck and a high temperature, a rash, or eyes that hurt in the light",
      "a headache after a head injury, or with weakness, numbness, slurred speech or confusion",
      "pins and needles or weakness in your arms that's getting worse",
    ],
    img: "roomTable",
    imgAlt: "A treatment table at Core Chiro, under framed chiropractic quotes",
  },
  {
    id: "sciatica",
    name: "Sciatica",
    h1: "Sciatica",
    title: "Sciatica | Chiropractor in Ham, Richmond | Core Chiro",
    description:
      "Sciatica: what it is, how Dr Ka Kin Lee, chiropractor, assesses it, and when to see your GP first. 3 Sheridan Road, Ham, Richmond. New patient consultation £39.",
    region: ["lower"],
    lead: "Sciatica is pain that travels from the lower back, through the buttock and down the leg. Ka Kin sees patients with sciatica, and every one starts with a careful examination.",
    about: [
      "The sciatic nerve runs from your lower back, through your buttock and down the back of each leg. When it's irritated or pressed on, it can cause pain, tingling, numbness or weakness anywhere along that path, usually in one leg. It's often worse when you sit, cough or sneeze.",
      "Sciatica describes the symptoms rather than the cause, and there are several possible causes in the lower back, such as a slipped disc. Finding where it starts matters, which is why the first visit is all about assessment.",
    ],
    assess:
      "Ka Kin takes a full history, then examines how your lower back and hips move and carries out orthopaedic tests, to find where the problem is coming from. X-rays are taken only if the examination calls for them. If anything suggests you need a different kind of care, he'll refer you on.",
    care: "If chiropractic is right for you, your care plan may combine specific adjustments with stretches, exercises and advice on posture and staying active. At your second visit he explains what he recommends, and why.",
    urgent: [
      "sciatica in both legs",
      "numbness or weakness in both legs that's severe or getting worse",
      "numbness around or under your genitals, or around your bottom",
      "difficulty peeing, or you can't control when you pee or poo",
    ],
    img: "roomWide",
    imgAlt: "The treatment room at Core Chiro, with its adjusting tables",
  },
  {
    id: "shoulder-hip-and-knee-pain",
    name: "Shoulder, hip and knee pain",
    h1: "Shoulder, hip and knee pain",
    title: "Shoulder, hip and knee pain | Chiropractor in Ham, Richmond | Core Chiro",
    description:
      "Shoulder pain, rotator cuff problems, and hip and knee pain, with Dr Ka Kin Lee, chiropractor in Ham, Richmond. New patient consultation £39.",
    region: ["shoulder", "hip"],
    lead: "Ka Kin trained to adjust the joints of the arms and legs as well as the spine, so a painful shoulder, hip or knee is part of what he looks at.",
    about: [
      "Shoulder pain can come from the joint itself or from the muscles and tendons around it, including the rotator cuff, which holds the shoulder steady as you lift your arm. It often shows up when you reach overhead or behind your back, or lie on that side at night. It can be linked to the neck and upper back too, so Ka Kin examines those as well.",
      "Hip and knee pain often builds up gradually: stiffness when you get going in the morning, an ache after a walk, or pain on the stairs. If you have osteoarthritis in a hip or knee, chiropractic care can be used alongside the treatment and exercises your GP or physiotherapist recommends, not instead of them.",
      "He also sees minor sports injuries and muscle spasms.",
    ],
    assess:
      "Ka Kin takes a full history, then examines the joint, how it moves, and how it relates to your spine and posture, and carries out orthopaedic tests. X-rays are taken only if the examination calls for them.",
    care: "Your care may combine adjustments to the joint and, where needed, the spine, with stretches, strengthening exercises and advice on staying active. On average, patients need 8 to 16 sessions, depending on the problem.",
    first: "If the pain started after a fall or an injury, see your GP first.",
    urgent: [
      "you can't move your arm, or can't put weight on your leg, after an injury",
      "a joint that has changed shape, or is hot, red and swollen, especially with a high temperature",
      "shoulder or arm pain with chest pain or breathlessness: call 999",
    ],
    img: "roomCertificates",
    imgAlt: "Ka Kin's framed qualifications beside a spine model",
  },
];

// Ka Kin's condition list (19), sent 16 Dec 2026 with an illustration for
// each (AI-generated by him, so they're labelled as illustrations, never as
// patients). His wording, in his order, which follows the CAP/ASA list. Where
// his shorter wording drops a qualifier the ASA attaches, the note puts it
// back (short-term ankle sprain and plantar fasciitis; migraine prevention;
// OA alongside core treatment; back pain not from injury; neck pain not
// whiplash). `page` links a tile to one of the four condition pages above.
const condImg = import.meta.glob<string>("./assets/conditions/*.webp", { eager: true, import: "default" });
const ci = (slug: string) => condImg[`./assets/conditions/${slug}.webp`];

export type ListedCondition = { name: string; note?: string; img: string; alt: string; page?: string };
export const conditionList: ListedCondition[] = [
  { name: "Ankle sprain", note: "Short-term management", img: ci("ankle-sprain"), alt: "A woman sitting on a bench, holding her ankle" },
  { name: "Cramp", img: ci("cramp"), alt: "A woman on a bench, holding her calf" },
  { name: "Elbow pain and tennis elbow", note: "Lateral epicondylitis, arising from associated musculoskeletal conditions of the back and neck", img: ci("tennis-elbow"), alt: "A woman holding the outside of her elbow" },
  { name: "Headache arising from the neck", note: "Cervicogenic headache", img: ci("headache"), alt: "A woman at a desk, rubbing the back of her neck", page: "neck-pain-and-headaches" },
  { name: "Joint pains", note: "Including wrist pain and TMJ (jaw joint)", img: ci("joint-pains"), alt: "An older woman holding her wrist" },
  { name: "Hip and knee pain from osteoarthritis", note: "Alongside the treatment and exercise your GP or physiotherapist recommends", img: ci("hip-knee-osteoarthritis"), alt: "A man sitting on a bench, a hand on his knee", page: "shoulder-hip-and-knee-pain" },
  { name: "Backache and mid back pain", note: "General, acute and chronic, not arising from an injury or accident", img: ci("backache"), alt: "A man holding his back beside a dining table", page: "back-pain" },
  { name: "Generalised aches and pains", img: ci("aches-and-pains"), alt: "A woman holding her shoulder" },
  { name: "Lumbago and low back pain", img: ci("lumbago"), alt: "A man on the edge of a bed, holding his lower back", page: "back-pain" },
  { name: "Mechanical neck pain", note: "Not neck pain from an injury, such as whiplash", img: ci("neck-pain"), alt: "A woman holding the back of her neck", page: "neck-pain-and-headaches" },
  { name: "Migraine headache", note: "Care aimed at helping to prevent them", img: ci("migraine"), alt: "A woman with her hand to her temple, eyes closed", page: "neck-pain-and-headaches" },
  { name: "Minor sports injuries", img: ci("sports-injuries"), alt: "A man on a park bench, holding his knee" },
  { name: "Muscle spasms", img: ci("muscle-spasms"), alt: "A woman reaching into a laundry basket, her hand on her back" },
  { name: "Plantar fasciitis", note: "Short-term management", img: ci("plantar-fasciitis"), alt: "A woman on a bed, holding the sole of her foot" },
  { name: "Rotator cuff injuries", note: "Injuries, disease or disorders", img: ci("rotator-cuff"), alt: "A man holding the top of his shoulder", page: "shoulder-hip-and-knee-pain" },
  { name: "Sciatica", img: ci("sciatica"), alt: "A man leaning on a chair, holding his lower back and hip", page: "sciatica" },
  { name: "Shoulder dysfunction, disorders and pain", img: ci("shoulder-dysfunction"), alt: "A woman reaching up to a shelf, holding her shoulder", page: "shoulder-hip-and-knee-pain" },
  { name: "Soft tissue disorders of the shoulder", img: ci("shoulder-soft-tissue"), alt: "A woman holding her shoulder", page: "shoulder-hip-and-knee-pain" },
  { name: "Tension and inability to relax", img: ci("tension"), alt: "An older man sitting on a sofa, looking tense" },
];
