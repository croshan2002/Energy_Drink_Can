import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FLAVOURS, FLAVOUR_BY_ID, ORDER_STEPS, PRODUCT } from '../lib/content'
import { prefersReducedMotion } from '../lib/store'

const N = PRODUCT.crateSize
const ease = [0.23, 1, 0.32, 1]
const inr = (n) => `₹${n.toLocaleString('en-IN')}`

// Top-down crate of 12. Tap a flavour to drop a can into the next empty slot, tap a can to take it out.
export default function Crate({ flavour }) {
  const [slots, setSlots] = useState(() => Array(N).fill(null))
  const [status, setStatus] = useState('')
  const count = slots.filter(Boolean).length
  const full = count === N

  const add = (id) => {
    setSlots((s) => {
      const i = s.indexOf(null)
      if (i < 0) return s
      const n = [...s]
      n[i] = id
      return n
    })
    setStatus('')
  }
  const fillRest = () => setSlots((s) => s.map((x) => x || flavour))
  const remove = (i) => setSlots((s) => s.map((x, j) => (j === i ? null : x)))
  const empty = () => {
    setSlots(Array(N).fill(null))
    setStatus('')
  }

  const mix = FLAVOURS.map((f) => [f, slots.filter((x) => x === f.id).length]).filter(([, n]) => n)
  const need = N - count

  return (
    <section id="buy" className="band" aria-labelledby="buy-title">
      <div className="band__head">
        <p className="eyebrow glass">Order</p>
        <h2 id="buy-title" className="h2">
          Build a crate of {N}
        </h2>
        <p className="lede">
          Any mix of flavours, {inr(PRODUCT.cratePrice)} a crate. That is {inr(PRODUCT.cratePrice / N)} a can instead of {inr(PRODUCT.canPrice)}, with free delivery in India.
        </p>
      </div>
      <div className="crate-wrap">
        <div className="crate" role="list" aria-label={`Crate, ${count} of ${N} cans`}>
          {slots.map((id, i) => (
            <div key={i} className="slot" role="listitem">
              <AnimatePresence initial={false}>
                {id && (
                  <motion.button
                    key={id + i}
                    className={`top fl-${id}`}
                    onClick={() => remove(i)}
                    aria-label={`Remove ${FLAVOUR_BY_ID[id].name} from slot ${i + 1}`}
                    initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.94, transition: { duration: 0.12 } }}
                    transition={{ duration: 0.2, ease }}
                  >
                    <span aria-hidden="true">{FLAVOUR_BY_ID[id].short}</span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        <div className="crate__side">
          <div className="adders glass" role="group" aria-label="Add a can">
            {FLAVOURS.map((f) => (
              <button key={f.id} className={`add fl-${f.id}`} onClick={() => add(f.id)} disabled={full}>
                <span className="pick__dot" aria-hidden="true" />
                Add {f.short}
              </button>
            ))}
          </div>
          <div className="crate__tools">
            <button className="link" onClick={fillRest} disabled={full}>
              Fill the rest with {FLAVOUR_BY_ID[flavour].short}
            </button>
            <button className="link" onClick={empty} disabled={!count}>
              Empty the crate
            </button>
          </div>

          <p className="crate__count" aria-live="polite">
            <strong>
              {count} of {N}
            </strong>{' '}
            {full ? 'Crate is full.' : `Add ${need} more ${need === 1 ? 'can' : 'cans'}.`}
          </p>
          {mix.length > 0 && (
            <p className="crate__mix">{mix.map(([f, n]) => `${n} ${f.short}`).join(', ')}</p>
          )}

          <div className="crate__buy glass">
            <p className="price">{inr(PRODUCT.cratePrice)}</p>
            <button
              className="btn"
              disabled={!full}
              onClick={() => setStatus(`Crate added to cart: ${mix.map(([f, n]) => `${n} ${f.name}`).join(', ')}.`)}
            >
              Add crate to cart
            </button>
          </div>
          <p className="status" role="status">
            {status}
          </p>
        </div>
      </div>

      <ol className="steps">
        {ORDER_STEPS.map((s) => (
          <li key={s.title}>
            <h3 className="h3">{s.title}</h3>
            <p>{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}
