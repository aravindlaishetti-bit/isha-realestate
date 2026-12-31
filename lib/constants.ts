export const BRAND = {
  name: "ISHA REALESTATE",
  shortName: "IR",
  tagline: "Explore Properties. Find Your Place.",
  description:
    "Property assistance in Hyderabad and surrounding regions of Telangana, with clear communication and a customer-first approach.",
  location: "Hyderabad, Telangana",
  phone: "9991117748",
  phoneDisplay: "+91 99911 17748",
  phoneHref: "tel:+919991117748",
  whatsappNumber: "919991117748",
  whatsappDisplay: "+91 99911 17748",
  whatsappHref: "https://wa.me/919991117748",
  email: "isharealestateofficial@gmail.com",
  emailHref: "mailto:isharealestateofficial@gmail.com",
  instagramUrl: "https://www.instagram.com/isha_realestate_official/",
  designerLinkedInUrl: "https://www.linkedin.com/in/aravind-laishetti-32491037a/",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://isharealestate.in",
} as const;

export const BRANCH_ADDRESS =
  "2-75, Karkapatla Biotech Park, Main Road, Beside Bus Stop, Markook Mandal, Siddipet District, Telangana – 502281, India";

export const BRANCH_MAPS_URL =
  "https://maps.app.goo.gl/ay55bzYbQ6DbbFWW6";

export const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Buy Land", href: "/buy-land" },
  { label: "Sell Land", href: "/sell-land" },
  { label: "All Lands", href: "/lands" },
  { label: "Services", href: "/services" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
] as const;

export const LAND_TYPES = [
  "Residential Plot",
  "Villa Plot",
  "Open Land",
  "Agricultural Land",
  "Farm Land",
  "Commercial Land",
  "Commercial",
  "Other",
] as const;

export const PROPERTY_STATUSES = [
  { value: "available", label: "Available" },
  { value: "coming-soon", label: "Coming Soon" },
  { value: "sold", label: "Sold" },
] as const;

export const BUDGET_OPTIONS = [
  { value: "all", label: "Any Budget", min: null, max: null },
  { value: "under-20l", label: "Under â‚¹20 Lakh", min: null, max: 2000000 },
  { value: "20l-50l", label: "â‚¹20 Lakh â€“ â‚¹50 Lakh", min: 2000000, max: 5000000 },
  { value: "50l-1cr", label: "â‚¹50 Lakh â€“ â‚¹1 Crore", min: 5000000, max: 10000000 },
  { value: "above-1cr", label: "â‚¹1 Crore & Above", min: 10000000, max: null },
] as const;

/** Only services the business actually offers. No credentials or guarantees claimed. */
export const SERVICES = [
  {
    title: "Property Buying Assistance",
    description:
      "Help with understanding your requirements, enquiring about available land options, and taking the next steps with clarity.",
  },
  {
    title: "Property Selling Assistance",
    description:
      "Assistance with presenting your land for enquiry and coordinating communication with interested parties.",
  },
  {
    title: "Site Visit Assistance",
    description:
      "Coordinating site visits so you can see the location, surroundings, and approach in person before deciding.",
  },
  {
    title: "Location and Area Information",
    description:
      "Sharing available information about Hyderabad, Telangana, and surrounding areas to help you compare locations.",
  },
  {
    title: "Title-Document Enquiries",
    description:
      "Assisting with enquiries about property-related documents that are available for review.",
  },
  {
    title: "Documentation Support",
    description:
      "General guidance on the types of documents to review and the questions to ask during a property transaction.",
  },
  {
    title: "Pricing Information",
    description:
      "Sharing available pricing information on enquiry. Final terms are confirmed directly with the concerned parties.",
  },
] as const;

export const LOCATION_HIGHLIGHTS = [
  {
    name: "Hyderabad & Outskirts",
    description:
      "Enquire about land opportunities and area information across Hyderabad and its developing outskirts.",
    image: "/images/hyderabad-open-plots.jpg",
    imageAlt:
      "Aerial view of rural farmlands and a roadway on the outskirts of Hyderabad â€” illustrative regional landscape",
  },
  {
    name: "Telangana Regions",
    description:
      "Open land and agricultural surroundings across Telangana. Contact us for area-specific details and availability enquiries.",
    image: "/images/telangana-green-fields.jpg",
    imageAlt:
      "Green fields and hills near Suryapet, Telangana â€” illustrative regional landscape",
  },
  {
    name: "Warangal & Surroundings",
    description:
      "Assistance with property enquiries in Warangal and nearby regions of Telangana.",
    image: "/images/warangal-surroundings.jpg",
    imageAlt:
      "Historic stone gateways amidst greenery in Warangal, Telangana â€” illustrative regional surroundings",
  },
] as const;

/** General informational categories only â€” never a claim about a specific property. */
export const TITLE_DOCUMENT_TOPICS = [
  {
    title: "Title & Sale Deed Records",
    description:
      "Documents that record ownership and previous transfers of a property.",
  },
  {
    title: "Land Revenue & Pattadar Records",
    description:
      "Land revenue records and passbooks maintained by the relevant authorities, where applicable.",
  },
  {
    title: "Survey & Boundary Details",
    description:
      "Survey numbers, extents, and boundaries that help identify the exact parcel of land.",
  },
  {
    title: "Encumbrance & Approval Information",
    description:
      "Encumbrance certificates, land-use/conversion details, and approval information relevant to the property.",
  },
] as const;
