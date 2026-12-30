// What Ka Kin can change on his site, and the limits that keep the design
// intact. Checked when the site builds (scripts/prerender.mjs stops on any
// problem), in the editor as he types, and by the Blueprint editor Worker.
// Not here, on purpose: condition pages (ASA-sensitive copy Blueprint writes
// and he approves), his story, credentials, videos, the address and layout.
// One entry per file in src/editable/.
import { group, image, list, number, text, type Schema } from "@blueprint/editor";

const price = (label: string) => text(label, 8, { pattern: "^£\\d+(\\.\\d{2})?$", hint: "Write the price like £39." });

export const schema: Schema = {
  basics: group("Home page and contact details", {
    heroLead: text("Big heading, first words", 30, { min: 2 }),
    // measured: about 16.6 characters fit on one line of a 375px phone
    heroUnderlined: text("Big heading, underlined words", 16, { min: 2 }),
    heroIntro: text("Introduction", 240, { min: 20, multiline: true }),
    offer: text("Offer (in the bar along the top)", 50, { min: 5 }),
    offerDetail: text("What the offer includes", 200, { min: 10, multiline: true }),
    // 11 digits starting with 0, spaces allowed between them (077298 77288)
    phone: text("Phone number", 14, { pattern: "^0(?: ?\\d){10}$", hint: "A UK number: 11 digits, starting with 0." }),
    email: text("Email address", 80, { pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$", hint: "A valid email address." }),
  }),

  photos: group("Photos", {
    hero: image("Home: your photo at the top", { hint: "Cropped to a tall arch, so a portrait of you works best." }),
    room: group("Home: inside 3 Sheridan Road", {
      wide: image("Large photo, top left", { hint: "Cropped to a landscape shape." }),
      table: image("Tall photo, bottom left", { hint: "Cropped to a tall shape on phones." }),
      certificates: image("Tall photo, bottom middle", { hint: "Cropped to a tall shape on phones." }),
      adjusting: image("Wide photo, bottom right", { hint: "Cropped to a landscape shape." }),
    }),
    spine: image("Home: photo beside the spine", { hint: "Shown tall, as a portrait." }),
    // each step photo is shown wide or tall, following the photo itself
    steps: group("New patients: photos for each step", {
      consultation: image("Step 1, consultation"),
      examination: image("Step 2, examination"),
      findings: image("Step 4, report of findings"),
      careWide: image("Step 5, left photo"),
      careTall: image("Step 5, right photo"),
    }),
    gallery: list("Home: your gallery", image("Gallery photo", { caption: true, hint: "Shown whole, as you took it." }), { max: 30, item: "Gallery photo" }),
  }),

  // seven days, in order; the structured data for Google is built from these
  hours: list("Opening hours", group("Day", {
    h: text("Hours", 13, { pattern: "^(Closed|\\d{2}:\\d{2}–\\d{2}:\\d{2})$", hint: "Use 24-hour times like 09:30–12:00, or the word Closed." }),
  }), { min: 7, max: 7, fixed: true }),

  fees: group("Fees", {
    // two cards side by side; the first one's price is also quoted in the text
    lead: list("Main fees", group("Main fee", {
      item: text("Name", 40),
      price: price("Price"),
      who: text("Who it's for", 30),
      note: text("What's included", 220, { multiline: true }),
    }), { min: 2, max: 2, fixed: true }),
    rest: list("Other fees", group("Fee", { item: text("Name", 40), price: price("Price"), note: text("Note", 100) }), { max: 6, item: "Fee" }),
    notes: list("Notes under the fees", text("Note", 200, { multiline: true }), { max: 4, item: "Note" }),
  }),

  faqs: list("Questions and answers", group("Question", {
    q: text("Question", 120),
    a: text("Answer", 600, { multiline: true }),
  }), { min: 1, max: 20, item: "Question" }),

  reviews: group("Google reviews", {
    google: group("Rating on Google", {
      rating: text("Star rating", 3, { pattern: "^[1-5]\\.\\d$", hint: "Like 5.0" }),
      count: number("Number of reviews", 1, 9999, { integer: true }),
    }),
    reviews: list("Reviews", group("Review", {
      name: text("Name", 60),
      text: text("Review", 700, { multiline: true }),
    }), { min: 1, max: 9, item: "Review" }),
  }),

  // headings and words on the pages. Fixed lists: the story line has four
  // stops, Home has three visit cards, New patients has five steps.
  pages: group("Page text", {
    home: group("Home", {
      storyHeading: text("His story, heading", 70, { min: 10 }),
      story: list("His story", group("Story part", {
        when: text("When", 24),
        title: text("Title", 40),
        text: text("Text", 220, { multiline: true }),
      }), { min: 4, max: 4, fixed: true }),
      visitHeading: text("First visit, heading", 50, { min: 10 }),
      visitIntro: text("First visit, introduction", 220, { min: 20, multiline: true }),
      visitCards: list("First visit cards", group("Card", {
        title: text("Title", 32),
        text: text("Text", 140, { multiline: true }),
      }), { min: 3, max: 3, fixed: true }),
    }),
    newPatients: group("New patients", {
      heading: text("Page heading", 40, { min: 5 }),
      intro: text("Page introduction", 220, { min: 20, multiline: true }),
      steps: list("Visit steps", group("Step", {
        when: text("When", 14),
        step: text("Step title", 40),
        text: text("Text", 500, { multiline: true }),
      }), { min: 5, max: 5, fixed: true }),
    }),
    contact: group("Contact", {
      intro: text("Page introduction", 220, { min: 20, multiline: true }),
    }),
  }),

  gettingHere: list("Getting here", group("Item", {
    k: text("Heading", 30),
    v: text("Text", 300, { multiline: true }),
  }), { max: 4, item: "Section" }),
};
