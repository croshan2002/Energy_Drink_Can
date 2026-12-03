import { FLAVOUR_BY_ID, INGREDIENTS, LABEL_ADVICE, NUTRITION_BASE, PRODUCT } from '../lib/content'

const fmt = (n) => (Number.isInteger(n) ? n.toLocaleString('en-IN') : n < 1 ? n.toFixed(2) : String(Math.round(n * 10) / 10))

// The back of the can, printed big: nutrition per 100 ml and per can, ingredients, advice.
export default function Label({ flavour }) {
  const f = FLAVOUR_BY_ID[flavour]
  const per = PRODUCT.volumeMl / 100
  const rows = [
    { name: 'Energy', perCan: f.kcal, unit: 'kcal' },
    { name: 'Total sugars', perCan: f.sugarG, unit: 'g' },
    { name: 'Added sugars', perCan: f.sugarG, unit: 'g' },
    ...NUTRITION_BASE,
  ]
  return (
    <section id="label" className="band" aria-labelledby="label-title">
      <div className="band__head">
        <p className="eyebrow glass">The fine print</p>
        <h2 id="label-title" className="h2">
          What is in a can of {f.name}
        </h2>
        <p className="lede">The back of the can, printed big. It follows the flavour you poured.</p>
      </div>
      <div className="label glass">
        <table className="nutri">
          <caption>Nutrition information (approx.)</caption>
          <thead>
            <tr>
              <th scope="col">Per serving</th>
              <th scope="col">100 ml</th>
              <th scope="col">Can ({PRODUCT.volumeMl} ml)</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name}>
                <th scope="row">{r.name}</th>
                <td>
                  {fmt(r.perCan / per)} {r.unit}
                </td>
                <td>
                  {fmt(r.perCan)} {r.unit}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="label__side">
          <h3 className="h3">Ingredients</h3>
          <p>{INGREDIENTS}</p>
          {f.sweetener && <p>Sweetened with {f.sweetener.toLowerCase()} (955). No added sugar.</p>}
          <div className="advice">
            <span className="veg" role="img" aria-label="Vegetarian" />
            <p>{LABEL_ADVICE}</p>
          </div>
          <p className="small">
            Best before {PRODUCT.shelfLifeMonths} months from packing. Store in a cool, dry place. Serve chilled.
          </p>
        </div>
      </div>
    </section>
  )
}
