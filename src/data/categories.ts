export type CategoryGroup = { label: string; items: string[] };
export type Category = { slug: string; name: string; description: string; subcategories: string[]; groups?: CategoryGroup[] };

const grouped = (groups: CategoryGroup[]) => ({ groups, subcategories: groups.flatMap((group) => group.items) });

export const categories: Category[] = [
  { slug:"electronics", name:"Electronics", description:"Compare consumer electronics using verified specifications and dated market information.", subcategories:["Phones","Laptops","Tablets","Headphones","Cameras","TVs and monitors","Smart home"] },
  { slug:"home", name:"Home", description:"Research appliances, furniture, kitchen equipment, and household products.", subcategories:["Kitchen appliances","Cleaning","Furniture","Bedding","Lighting","Home improvement"] },
  { slug:"health-and-personal-care", name:"Health and Personal Care", description:"Evidence-conscious product information with careful handling of safety and manufacturer claims.", subcategories:["Personal care devices","Oral care","Grooming","Fitness equipment","Wellness accessories"] },
  { slug:"sports-and-outdoors", name:"Sports and Outdoors", description:"Compare equipment by intended activity, durability, fit, and documented specifications.", subcategories:["Camping","Hiking","Cycling","Fitness","Team sports","Water sports"] },
  { slug:"automotive", name:"Automotive", description:"Research vehicle accessories and maintenance products with compatibility clearly stated.", subcategories:["Car accessories","Maintenance tools","Dash cameras","Travel and storage"] },
  { slug:"baby-and-kids", name:"Baby and Kids", description:"Careful research prioritizing age suitability, safety notices, and manufacturer documentation.", subcategories:["Baby gear","Feeding","Nursery","Toys","School supplies"] },
  { slug:"fashion", name:"Fashion", description:"Compare apparel, footwear, bags, and accessories with attention to materials and sizing.", subcategories:["Clothing","Shoes","Bags","Watches","Accessories"] },
  { slug:"beauty", name:"Beauty", description:"Compare products using disclosed ingredients, use cases, and substantiated claims.", subcategories:["Skincare","Haircare","Makeup","Fragrance","Beauty tools"] },
  { slug:"office-and-productivity", name:"Office and Productivity", description:"Compare work and study tools by practical features and compatibility.", subcategories:["Office furniture","Keyboards and mice","Printers","Storage","Writing supplies"] },
  { slug:"toys-and-hobbies", name:"Toys and Hobbies", description:"Explore recreation products with transparent age, skill, and compatibility information.", subcategories:["Games","Crafts","Musical equipment","Collectibles","Outdoor play"] },
  {
    slug:"pet-supplies", name:"Pet Supplies",
    description:"Compare pet products by animal needs, size, materials, care, and manufacturer guidance.",
    subcategories:["Cat food","Cat litter","Cat furniture and trees","Cat toys","Cat carriers","Cat grooming","Cat health accessories","Cat feeding and water","Cat beds","Cat scratching","Cat collars and harnesses","Cat travel","Cat safety","Dog food","Dog treats","Dog beds","Dog crates and gates","Dog toys","Dog collars and harnesses","Dog leashes","Dog grooming","Dog feeding and water","Dog travel","Dog training","Dog safety"],
    groups:[
      {label:"Cat supplies",items:["Cat food","Cat litter","Cat furniture and trees","Cat toys","Cat carriers","Cat grooming","Cat health accessories","Cat feeding and water","Cat beds","Cat scratching","Cat collars and harnesses","Cat travel","Cat safety"]},
      {label:"Dog supplies",items:["Dog food","Dog treats","Dog beds","Dog crates and gates","Dog toys","Dog collars and harnesses","Dog leashes","Dog grooming","Dog feeding and water","Dog travel","Dog training","Dog safety"]}
    ]
  },
  {
    slug:"ai-tools", name:"AI Tools", description:"Research and compare AI software for writing, research, image and video creation, voice, coding, automation, and business workflows. Plans and capabilities must be checked against current official documentation.",
    ...grouped([
      {label:"Create and communicate",items:["AI writing and editing","AI image generation and design","AI video generation and avatars","AI voice and speech","AI transcription and meeting notes","AI translation and localization","AI presentation tools"]},
      {label:"Research and build",items:["AI research and knowledge assistants","AI coding assistants","AI agents and automation","AI customer support","AI productivity assistants"]}
    ])
  },
  {
    slug:"financial-tools", name:"Financial Tools", description:"Compare business finance software and financial operations tools by fees, supported countries, eligibility, integrations, security, and terms. ChoiceAtlas does not provide investment, lending, or personalized financial advice.",
    ...grouped([
      {label:"Accounts and payments",items:["Business banking and multi-currency accounts","International payments and transfers","Business cards and spend management","Payment gateways"]},
      {label:"Finance operations",items:["Expense management","Invoicing and billing","Accounting and bookkeeping","Payroll software","Tax preparation software","Cash-flow management","Budgeting software","Financial reporting"]}
    ])
  },
  {
    slug:"business-software", name:"Business Software", description:"Evaluate software that helps teams run, market, sell, secure, and grow a business, using current feature documentation and transparent pricing.",
    ...grouped([
      {label:"Sales and marketing",items:["CRM software","Email marketing platforms","SEO and content tools","E-commerce platforms","Customer support software"]},
      {label:"Operations and infrastructure",items:["Project management","Team collaboration","Website builders and hosting","Cybersecurity software","Cloud storage and backup","HR and recruitment software","Analytics and reporting"]}
    ])
  }
];

const categorySlugs = categories.map((category) => category.slug);
if (new Set(categorySlugs).size !== categorySlugs.length) throw new Error("Duplicate category slug.");
for (const category of categories) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category.slug)) throw new Error(`Invalid category slug: ${category.slug}`);
  if (!category.name.trim() || !category.description.trim() || category.subcategories.length === 0) throw new Error(`Incomplete category: ${category.slug}`);
  if (new Set(category.subcategories.map((topic) => topic.toLowerCase())).size !== category.subcategories.length) throw new Error(`Duplicate topic in ${category.slug}`);
  if (category.groups) {
    const groupedTopics = category.groups.flatMap((group) => group.items);
    if (groupedTopics.length !== category.subcategories.length || new Set(groupedTopics).size !== groupedTopics.length ||
        groupedTopics.some((topic) => !category.subcategories.includes(topic)) ||
        new Set(category.groups.map((group) => group.label.toLowerCase())).size !== category.groups.length ||
        category.groups.some((group) => !group.label.trim() || group.items.length === 0)) throw new Error(`Category groups do not match topics: ${category.slug}`);
  }
}
const pets = categories.find((category) => category.slug === "pet-supplies");
if (!pets || pets.groups?.find((group) => group.label === "Cat supplies")?.items.length !== 13 ||
    pets.groups?.find((group) => group.label === "Dog supplies")?.items.length !== 12) throw new Error("Pet taxonomy must retain 13 cat topics and 12 dog topics.");

export const getCategoryBySlug = (slug: string) => categories.find((item) => item.slug === slug);
