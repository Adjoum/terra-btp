// Toutes les infos modifiables au même endroit.
// Remplace par tes vraies coordonnées, photos et chiffres.

export const site = {
  brand: "TERRA BTP",
  baseline: "Maçonnerie · Lotissement · Construction Bâtiment . Opérations Immobilières . Divers Services",
  founder: "Yao Yao Kra Augustin",
  founderRole: "Maître-maçon, chef de chantier",
  region: "San-Pédro · Côte d'Ivoire",
  phone: "+225 07 68 65 55 71",
  whatsapp: "2250718661532",
  email: "akybatconstruction01@gmail.com", //"contact@terrabtp.ci",

  hero: {
    kicker: "BTP · Côte d'Ivoire · depuis 2009",
    title: ["On bâtit", "ce qui dure."],
    lead:
      "De la fondation à la remise des clés. Maçonnerie, lotissement et finitions menés sur le terrain, dans les délais et au prix annoncé.",
  },

  // Photos de chantier de l'en-tête (carrousel).
  // Remplace ces URLs Unsplash par tes propres photos.
  carousel: [
    {
      url: "/images/photoAccueil1.jpeg",// "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1920&q=80",
      caption: "Villa duplex R+1 — San-Pédro",
    },
    {
      url: "/images/photoAccueil2.jpeg",// "https://images.unsplash.com/photo-1581094794329-c8112a89af12?w=1920&q=80",
      caption: "Viabilisation de lotissement — Grand-Béréby",
    },
    {
      url: "/images/photoAccueil3.jpeg",// "https://images.unsplash.com/photo-1541888946425-d81bb19240f5?w=1920&q=80",
      caption: "Immeuble commercial R+2 — Centre-ville",
    },
    {
      url: "/images/photoAccueil4.jpeg",// "https://images.unsplash.com/photo-1590725140246-20acdee442be?w=1920&q=80",
      caption: "Coulage de dalle portée — Villa basse",
    },
  ],

  stats: [
    { value: "15", suffix: "ans", label: "sur les chantiers" },
    { value: "120", suffix: "+", label: "ouvrages livrés" },
    { value: "100", suffix: "%", label: "devis tenus" },
    { value: "30", suffix: "", label: "compagnons formés" },
  ],

  // Étapes réelles d'un chantier — l'ordre porte une information.
  process: [
    {
      title: "Visite & devis",
      text: "On vient sur le terrain, on mesure, on chiffre. Devis détaillé, sans surprise.",
    },
    {
      title: "Plans & fondations",
      text: "Implantation, terrassement, semelles et chaînage. La base se joue ici.",
    },
    {
      title: "Élévation & gros œuvre",
      text: "Murs, planchers, charpente. La structure monte selon le plan validé.",
    },
    {
      title: "Finitions & livraison",
      text: "Enduits, sols, réseaux, nettoyage. On remet les clés d'un ouvrage fini.",
    },
  ],

  about: {
    photo:
      "images/im_background_AI.jpeg",  // "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=900&q=80",
    title: "L'homme derrière les murs",
    intro:
      "Yao Y. Kra Augustin a posé sa première brique à 19 ans. Quinze ans plus tard, il dirige ses propres chantiers à San-Pédro et dans tout le sud-ouest ivoirien.",
    paragraphs: [
      "Formé sur le tas auprès des anciens, il a appris le métier dans l'ordre : porter, gâcher, monter, puis diriger. Cette progression, il l'impose aujourd'hui à ses compagnons — on ne saute pas d'étape sur un chantier sérieux.",
      "Sa conviction : un ouvrage se juge dix ans après la livraison, pas le jour de la remise des clés. D'où l'obsession pour la qualité du béton, le respect des règles de l'art et la sécurité sur site.",
      "Au-delà de la truelle, il forme la relève. Une trentaine de jeunes sont passés par ses chantiers et exercent aujourd'hui leur métier dans la région.",
    ],
    values: [
      { label: "Délais tenus", text: "Un planning annoncé est un planning respecté." },
      { label: "Béton aux normes", text: "Dosage et cure contrôlés, pas d'improvisation." },
      { label: "Sécurité d'abord", text: "Aucun ouvrage ne vaut un accident évitable." },
      { label: "Transmission", text: "Former la prochaine génération de bâtisseurs." },
    ],
  },
};

export type Site = typeof site;
