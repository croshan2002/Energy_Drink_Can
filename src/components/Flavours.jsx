import { FLAVOURS, PRODUCT } from '../lib/content'

// A menu board: one heavy row per flavour. Picking a row pours that flavour over the page.
export default function Flavours({ flavour, onPick }) {
  return (
    <section id="flavours" className="band" aria-labelledby="flavours-title">
      <div className="band__head">
        <p className="eyebrow glass">The range</p>
        <h2 id="flavours-title" className="h2">
          Four flavours, same {PRODUCT.caffeineMg} mg kick
        </h2>
        <p className="lede">Every can is {PRODUCT.volumeMl} ml with {PRODUCT.caffeineMg} mg of caffeine. Only the fruit and the sugar change.</p>
      </div>
      <ul className="board">
        {FLAVOURS.map((f) => {
          const on = flavour === f.id
          return (
            <li key={f.id} className={`row fl-${f.id} ${on ? 'on' : ''}`}>
              <span className="row__can" aria-hidden="true" />
              <h3 className="row__name">{f.name}</h3>
              <p className="row__notes">{f.notes}</p>
              <dl className="row__facts">
                <div>
                  <dt>Sugar</dt>
                  <dd>{f.sugarG} g</dd>
                </div>
                <div>
                  <dt>Energy</dt>
                  <dd>{f.kcal} kcal</dd>
                </div>
                <div>
                  <dt>Caffeine</dt>
                  <dd>{PRODUCT.caffeineMg} mg</dd>
                </div>
              </dl>
              <button className="btn btn--sm row__btn" aria-pressed={on} onClick={() => onPick(f.id)}>
                {on ? 'Poured' : 'Pour this one'}
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
