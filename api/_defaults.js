// The site's content as it was hard-coded in the HTML before the admin panel.
// Served until the first save from /admin, and used to fill any missing field.
export const DEFAULTS = {
  contact: { email: "maisoncolchia@gmail.com", phone: "+1 (347) 930-4986" },
  home: {
    signupTitle: "Next Exhibition",
    signupLead:
      "Leave your email and we will let you know when the next Maison Colchia exhibition opens.",
    exhibitionDate: "2027-04-04",
    exhibitionAddress: "Address to be announced",
  },
  social: { facebook: "", instagram: "", tiktok: "", x: "" },
  story: {
    tag: "Maison Colchia · New York",
    title: "Our Story",
    lead: "One line, drawn on a cave stone 1,800,000 years ago - and it never stopped.",
    text: "Our story starts 1,800,000 years ago in Dmanisi, Georgia, when the first Europeans began the line.\n\nSince then, we gave wine to the world - the first wine on earth, 8,000 years ago.\n\nThe story continued. Till now, Georgia has given hundreds of thousands of talents, in every industry.\n\nSince then, Georgia proudly stood against every empire around it. And we proudly still exist - with our own language, our own writing, and such a long history, all backed up by the beautiful talents Georgia produced. And it’s not the end. It’s only the start.\n\nWe are here to represent, we are here to show the Georgian talents.\n\nToday Maison Colchia carries the legacy forward - special VIP evenings introducing Georgian art and jewelry, and you can be part of this long story. You can become part of this story.",
    landscapes: [
      { image: "/assets/story/gergeti.webp", caption: "Gergeti Trinity Church, Kazbegi" },
      { image: "/assets/story/ushguli.webp", caption: "Ushguli towers, Svaneti" },
    ],
    works: [
      { image: "/assets/story/pirosmani-margarita.webp", caption: "Niko Pirosmani, Actress Margarita, 1909" },
      { image: "/assets/story/mother-of-georgia.webp", caption: "Elguja Amashukeli, Mother of Georgia, Tbilisi" },
      { image: "/assets/story/ali-and-nino.webp", caption: "Tamara Kvesitadze, Ali and Nino, Batumi" },
      { image: "/assets/story/kakabadze-my-mother.webp", caption: "David Kakabadze, Imereti - My Mother, 1918" },
      { image: "/assets/story/pirosmani-giraffe.webp", caption: "Niko Pirosmani, Giraffe" },
      { image: "/assets/story/gudiashvili-kintos-feast.webp", caption: "Lado Gudiashvili, Kinto’s Feast, 1919" },
      { image: "/assets/story/pirosmani-fisherman.webp", caption: "Niko Pirosmani, Fisherman" },
      { image: "/assets/story/knight-in-panthers-skin.webp", caption: "The Knight in the Panther’s Skin - the knight wrestles the panther" },
      { image: "/assets/story/otskheli-winged-painter.webp", caption: "Petre Otskheli, theatre and film designer - Winged Painter, his 1936 costume sketch for Leo Esakia’s film" },
    ],
    motto: "Maison Colchia for Georgian talents.",
    sources: "Sources: Dmanisi remains, about 1,800,000 years old, the oldest known outside Africa; PNAS, “Early Neolithic Wine of Georgia” (about 6000 BC); UNESCO - qvevri wine-making (2013).",
  },
  artists: {
    tag: "Collection",
    title: "Artists",
    intro:
      "Six authors whose work belongs to the Maison Colchia collection. Each of them reads the myth of Colchis in their own language.",
    meta: [
      { value: "06", label: "Artists" },
      { value: "2018-2025", label: "Period" },
      { value: "Tbilisi", label: "On view" },
    ],
    closingTitle: "Interested in a work?",
    closingText:
      "Write to us for availability and prices - part of the collection is on permanent view.",
    items: [
      {
        name: "Nino Beridze",
        medium: "Oil on canvas · 2019-2024",
        note: "Large-format landscapes in which the Colchian marshland turns to golden haze. Colour goes on in layers - a single canvas can take her the better part of a year.",
        image: "",
        a: "#1d1610",
        b: "#3b2b18",
      },
      {
        name: "Levan Kavtaradze",
        medium: "Mixed media · 2021-2025",
        note: 'Metal leaf and pigment worked together on canvas. His series "Argonauts" turns the reflection on the sea into a physical surface.',
        image: "",
        a: "#141a1d",
        b: "#2f3b43",
      },
      {
        name: "Ana Mikeladze",
        medium: "Watercolour on paper · 2022-2025",
        note: "Small formats, closer to diary entries than to pictures. She returns to one motif again and again until the form comes apart.",
        image: "",
        a: "#1f140c",
        b: "#43291b",
      },
      {
        name: "Giorgi Lomidze",
        medium: "Acrylic on wood · 2020-2024",
        note: "He works on salvaged doors and boards - the material is part of the piece. The splits in the wood stay on as lines in the composition.",
        image: "",
        a: "#15151d",
        b: "#2d2c46",
      },
      {
        name: "Tamar Chkheidze",
        medium: "Tempera on paper · 2018-2023",
        note: "She carries the technique of icon painting into contemporary portraiture. For her the gold ground is a historical quotation, not decoration.",
        image: "",
        a: "#1b1914",
        b: "#3e3827",
      },
      {
        name: "Davit Nadiradze",
        medium: "Charcoal on canvas · 2023-2025",
        note: 'The monochrome series "Birth of the Universe". He takes light out of darkness - the canvas is blacked out first, then the form is cleared back into it.',
        image: "",
        a: "#101314",
        b: "#27353b",
      },
    ],
  },
  jewelry: {
    soon: "We would love to represent your country",
    tag: "Collection",
    title: "Jewelry",
    intro:
      "Two collections, one source - Colchian goldsmithing. Every piece is finished by hand in the Tbilisi workshop.",
    meta: [
      { value: "02", label: "Collections" },
      { value: "14K / 925", label: "Metal" },
      { value: "By hand", label: "Made" },
    ],
    closingTitle: "Commission a piece",
    closingText:
      "Pieces are available at the workshop and to order. Write to us for prices and lead times.",
    items: [
      {
        name: "The Golden Fleece",
        medium: "14K gold · Hand-forged",
        note: "At the centre of the collection is the scale motif of the fleece - every element is forged separately and set by hand. Earrings, medallions and bracelets, each piece numbered.",
        image: "",
        a: "#231a0d",
        b: "#5b441a",
      },
      {
        name: "Constellation in Silver",
        medium: "925 silver, white stones · Limited",
        note: "The map of Georgia drawn in stars - the same motif that opens the site. Necklaces and rings in which every stone marks one city.",
        image: "",
        a: "#14191c",
        b: "#394850",
      },
    ],
  },
};
