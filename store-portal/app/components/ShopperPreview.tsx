'use client'

import { useState } from 'react'
import { MapPin, Search, Store } from 'lucide-react'

const steps = [
  ['Find an item', 'Start with a grocery you need, like a pound of tomatoes.'],
  ['Compare nearby stores', 'Check the price per pound, distance and estimated availability.'],
  ['Choose your trip', 'A shorter trip may save you more than a lower shelf price across town.'],
]
const stores = [
  { name: 'Oak Street Market', price: '$2.49', distance: '0.4 mi', location: 'left-[20%] top-[39%]' },
  { name: 'Garden Foods', price: '$2.29', distance: '3.2 mi', location: 'right-[12%] top-[27%]' },
  { name: 'Valley Grocer', price: '$2.79', distance: '1.8 mi', location: 'right-[24%] top-[50%]' },
]

export default function ShopperPreview() {
  const [step, setStep] = useState(0)
  const [selected, setSelected] = useState(0)
  const store = stores[selected]
  const tripNotes = [
    '20¢ more per pound, but 2.8 miles closer than Garden Foods.',
    'Lowest shelf price, but 2.8 miles farther than Oak Street.',
    'Oak Street is 1.4 miles closer and 30¢ less per pound.',
  ]
  return (
    <section id="how-it-works" className="landing-split">
      <div>
        <p className="eyebrow">Shopper preview</p>
        <h2>How Mercat works</h2>
        <div className="mt-7 grid gap-2">
          {steps.map(([title, description], i) => (
            <button key={title} aria-pressed={step === i} onClick={() => {
              setStep(i)
              setSelected(i === 1 ? 1 : 0)
            }} className="flex gap-4 rounded-2xl p-4 text-left hover:bg-white aria-pressed:bg-mint">
              <span className="font-bold text-market">0{i + 1}</span>
              <span><strong className="block text-lg">{title}</strong>{description}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="relative h-[470px] overflow-hidden rounded-[32px] bg-[#e5ebdd]">
        <svg aria-hidden="true" className="absolute size-full" viewBox="0 0 560 430" preserveAspectRatio="xMidYMid slice">
          <defs>
            <pattern id="blocks" width="88" height="54" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)">
              <rect width="88" height="54" fill="none" stroke="white" strokeWidth="6" />
            </pattern>
          </defs>
          <rect width="560" height="430" fill="url(#blocks)" />
          <path d="M240 0L320 135 215 185 130 0M430 265L560 210V350Z" fill="#bfdfbd"/>
          <path d="M400 -30Q230 133 365 223T260 470" fill="none" stroke="#aed8ee" strokeWidth="23"/>
          <path d="M0 285L560 35M80 0L310 430M0 135L560 375" stroke="white" strokeWidth="10"/>
        </svg>
        <div className="absolute inset-x-5 top-5 flex items-center gap-3 rounded-2xl bg-white p-4 font-semibold shadow-sm">
          <Search size={19}/> Tomatoes <span className="ml-auto text-sm text-gray-600">Near me</span>
        </div>
        {stores.map(({name,price,location}, i) => (
          <button key={name} aria-label={name + ' ' + price} aria-pressed={i === selected}
            onClick={() => setSelected(i)}
            className={`absolute rounded-full bg-white px-4 py-2 font-bold shadow-md aria-pressed:bg-market aria-pressed:text-white ${location}`}>
            {price}
          </button>
        ))}
        <div aria-live="polite" className="absolute inset-x-4 bottom-4 rounded-2xl bg-white p-4 shadow-md">
          <div className="flex items-center gap-2 font-bold"><Store size={18} className="text-market"/>{store.name}</div>
          <p className="mt-1 flex flex-wrap items-center gap-1 text-sm">
            {store.price}/lb · <MapPin size={14}/>{store.distance} · Likely in stock
          </p>
          {step === 2 && <p className="mt-1 text-sm font-medium text-market">{tripNotes[selected]}</p>}
          <p className="mt-1 text-xs text-gray-600">Illustrative map and sample prices</p>
        </div>
      </div>
    </section>
  )
}
