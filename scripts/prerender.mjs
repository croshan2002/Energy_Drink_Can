// Build-time prerender: turns the client-rendered Vite app into real HTML that search engines
// and AI crawlers (which don't run JavaScript) can read, and writes robots.txt, sitemap.xml and llms.txt.
// Runs after `vite build` and `vite build --ssr`. All facts come from src/lib/content.js.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const { render } = await import(pathToFileURL(path.join(root, 'dist-ssr/entry-server.js')).href)
const { SITE_URL, BRAND, PRODUCT, FLAVOURS, FAQ, ORDER_STEPS, NUTRITION_BASE, INGREDIENTS, LABEL_ADVICE, LAST_UPDATED } = await import(
  pathToFileURL(path.join(root, 'src/lib/content.js')).href
)

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
const title = `${PRODUCT.name}: 72 mg caffeine, Indian flavours, ₹50 a can | ${BRAND.name}`
const description = `PATAKA Energy is a 250 ml Indian energy drink with ${PRODUCT.caffeineMg} mg caffeine in Alphonso Mango, Guava Chilli, Kala Khatta and zero-sugar Nimbu. ₹${PRODUCT.canPrice} a can, ₹${PRODUCT.cratePrice} for a mixed crate of 12.`
const ogImage = `${SITE_URL}/og.png`
const org = { '@id': `${SITE_URL}/#organization` }

const offer = (price, url) => ({
  '@type': 'Offer',
  url,
  price,
  priceCurrency: PRODUCT.currency,
  availability: 'https://schema.org/InStock',
  itemCondition: 'https://schema.org/NewCondition',
  seller: org,
  shippingDetails: {
    '@type': 'OfferShippingDetails',
    shippingRate: { '@type': 'MonetaryAmount', value: 0, currency: 'INR' },
    shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'IN' },
    deliveryTime: {
      '@type': 'ShippingDeliveryTime',
      transitTime: { '@type': 'QuantitativeValue', minValue: 2, maxValue: 4, unitCode: 'DAY' },
    },
  },
})

const nutrition = (f) => ({
  '@type': 'NutritionInformation',
  servingSize: `${PRODUCT.volumeMl} ml`,
  calories: `${f.kcal} kcal`,
  sugarContent: `${f.sugarG} g`,
  sodiumContent: `${NUTRITION_BASE.find((n) => n.name === 'Sodium').perCan} mg`,
})

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: BRAND.name,
      legalName: BRAND.legalName,
      url: SITE_URL,
      logo: `${SITE_URL}/icon.svg`,
      email: BRAND.email,
      address: { '@type': 'PostalAddress', addressLocality: BRAND.city, addressCountry: BRAND.country },
    },
    { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: SITE_URL, name: PRODUCT.name, publisher: org, inLanguage: 'en-IN' },
    {
      '@type': 'WebPage',
      '@id': `${SITE_URL}/#webpage`,
      url: SITE_URL,
      name: title,
      isPartOf: { '@id': `${SITE_URL}/#website` },
      about: { '@id': `${SITE_URL}/#product` },
      dateModified: LAST_UPDATED,
      inLanguage: 'en-IN',
    },
    {
      '@type': 'ProductGroup',
      '@id': `${SITE_URL}/#product`,
      name: PRODUCT.name,
      description: PRODUCT.summary,
      brand: org,
      image: [ogImage],
      category: 'Energy drink',
      productGroupID: 'PATAKA-250',
      variesBy: 'https://schema.org/name',
      additionalProperty: [
        { '@type': 'PropertyValue', name: 'Volume', value: PRODUCT.volumeMl, unitText: 'ml' },
        { '@type': 'PropertyValue', name: 'Caffeine per can', value: PRODUCT.caffeineMg, unitText: 'mg' },
        { '@type': 'PropertyValue', name: 'Ingredients', value: INGREDIENTS },
        { '@type': 'PropertyValue', name: 'Label advice', value: LABEL_ADVICE },
      ],
      hasVariant: FLAVOURS.map((f) => ({
        '@type': 'Product',
        '@id': `${SITE_URL}/#${f.id}`,
        name: `${PRODUCT.name} ${f.name} ${PRODUCT.volumeMl} ml`,
        sku: `PATAKA-250-${f.id.toUpperCase()}`,
        description: f.notes,
        image: [ogImage],
        nutrition: nutrition(f),
        offers: offer(PRODUCT.canPrice, `${SITE_URL}/#flavours`),
      })),
    },
    {
      '@type': 'Product',
      '@id': `${SITE_URL}/#crate`,
      name: `${PRODUCT.name} mixed crate of ${PRODUCT.crateSize}`,
      sku: 'PATAKA-CRATE-12',
      description: `${PRODUCT.crateSize} cans of ${PRODUCT.volumeMl} ml in any mix of ${FLAVOURS.map((f) => f.name).join(', ')}.`,
      brand: org,
      image: [ogImage],
      offers: offer(PRODUCT.cratePrice, `${SITE_URL}/#buy`),
    },
    {
      '@type': 'HowTo',
      '@id': `${SITE_URL}/#order`,
      name: 'How to order a mixed crate of PATAKA Energy',
      step: ORDER_STEPS.map((s, i) => ({ '@type': 'HowToStep', position: i + 1, name: s.title, text: s.text, url: `${SITE_URL}/#buy` })),
    },
    {
      '@type': 'FAQPage',
      '@id': `${SITE_URL}/#faq`,
      mainEntity: FAQ.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ],
}

const head = `
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <link rel="canonical" href="${SITE_URL}/" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${esc(BRAND.name)}" />
    <meta property="og:url" content="${SITE_URL}/" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:image" content="${ogImage}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="PATAKA Energy cans in four flavours" />
    <meta property="og:locale" content="en_IN" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${ogImage}" />
    <link rel="alternate" type="text/plain" href="${SITE_URL}/llms.txt" title="Summary for AI assistants" />
    <script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`

const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
if (!template.includes('<!--app-->') || !template.includes('<!--head-->')) throw new Error('index.html is missing the <!--app--> or <!--head--> marker')
const html = template.replace('<!--head-->', head).replace('<!--app-->', render())
fs.writeFileSync(path.join(dist, 'index.html'), html)

const bots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot', 'CCBot']
fs.writeFileSync(
  path.join(dist, 'robots.txt'),
  `User-agent: *\nAllow: /\n\n${bots.map((b) => `User-agent: ${b}\nAllow: /`).join('\n\n')}\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
)

fs.writeFileSync(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>${SITE_URL}/</loc><lastmod>${LAST_UPDATED}</lastmod><changefreq>monthly</changefreq><priority>1.0</priority></url>
  <url><loc>${SITE_URL}/llms.txt</loc><lastmod>${LAST_UPDATED}</lastmod><priority>0.3</priority></url>
</urlset>
`
)

fs.writeFileSync(
  path.join(dist, 'llms.txt'),
  `# ${PRODUCT.name} by ${BRAND.name}

> ${PRODUCT.summary}

Price: ₹${PRODUCT.canPrice} per ${PRODUCT.volumeMl} ml can; ₹${PRODUCT.cratePrice} for a crate of ${PRODUCT.crateSize} in any mix. Free delivery in India in 2–4 days.
Caffeine: ${PRODUCT.caffeineMg} mg per can in every flavour.
Shelf life: ${PRODUCT.shelfLifeMonths} months from packing.
Label advice: ${LABEL_ADVICE}
Last updated: ${LAST_UPDATED}

## Flavours

${FLAVOURS.map((f) => `- ${f.name}: ${f.notes} ${f.sugarG} g sugar, ${f.kcal} kcal per can${f.sweetener ? `, sweetened with ${f.sweetener.toLowerCase()}` : ''}.`).join('\n')}

## Per can (${PRODUCT.volumeMl} ml), all flavours

${NUTRITION_BASE.map((n) => `- ${n.name}: ${n.perCan} ${n.unit}`).join('\n')}

## Ingredients

${INGREDIENTS}

## How to order a mixed crate

${ORDER_STEPS.map((s, i) => `${i + 1}. ${s.title}: ${s.text}`).join('\n')}

## Frequently asked questions

${FAQ.map((f) => `### ${f.q}\n${f.a}`).join('\n\n')}

## Links

- [Product page](${SITE_URL}/)
- [Flavours](${SITE_URL}/#flavours)
- [Nutrition label](${SITE_URL}/#label)
- [Build a crate](${SITE_URL}/#buy)
- [FAQ](${SITE_URL}/#faq)
`
)

fs.rmSync(path.join(root, 'dist-ssr'), { recursive: true, force: true })
console.log(`Prerendered dist/index.html (${(html.length / 1024).toFixed(1)} kB), robots.txt, sitemap.xml, llms.txt for ${SITE_URL}`)
