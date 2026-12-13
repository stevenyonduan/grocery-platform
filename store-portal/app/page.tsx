import MercatLogo from './components/MercatLogo'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowDown, ArrowRight, Box, Check, MapPin, Tag, ShoppingBasket } from 'lucide-react'
import Footer from './components/Footer'
import ShopperPreview from './components/ShopperPreview'
import './landing.css'

export const metadata = {
  title: 'Mercat — Groceries closer to home',
  description: 'Discover how Mercat connects shoppers with local groceries. Register your store to manage products, prices and inventory.',
}

const problems = [
  { icon: Tag, color: 'bg-sage text-forest', title: 'Different prices', text: 'A dozen eggs can cost more just a few blocks away.' },
  { icon: Box, color: 'bg-peach text-orange-700', title: 'Empty shelves', text: 'You get to the store and the one thing you came for is gone.' },
  { icon: MapPin, color: 'bg-butter text-amber-900', title: 'Extra miles', text: 'A long drive can eat up the savings on your grocery bill.' },
]

export default function Home() {
  return (
    <div id="top" className="landing pt-4">
      <header className="panel sticky top-3 z-20 mx-auto flex w-[92%] max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <a href="#top"><MercatLogo className="w-24 sm:w-36" /></a>
        <nav className="order-last flex w-full justify-between gap-2 text-sm font-semibold sm:order-none sm:w-auto sm:gap-7">
          <a href="#how-it-works">How it works</a>
          <a href="#shoppers">For shoppers</a>
          <a href="#stores">For stores</a>
        </nav>
        <Link href="/login" className="primary">Store sign in <ArrowRight size={17}/></Link>
      </header>

      <main className="mx-auto w-[90%] max-w-[1200px]">
        <section className="landing-split">
          <div>
            <h1 className="text-[clamp(2rem,10.3vw,4rem)] min-[901px]:text-[min(4.85vw,4.25rem)] leading-[1.04] font-bold tracking-[-0.055em]">
              Smarter shopping.<br/>
              <span className="text-persimmon">Closer to home.</span>
            </h1>
            <p className="intro">We’re building Mercat to help you compare nearby grocery prices and see what’s likely in stock before you make the trip.</p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <a href="#how-it-works" className="primary">Explore Mercat <ArrowDown size={18}/></a>
              <a className="flex items-center gap-2 font-semibold text-forest" href="#stores">For stores <ArrowRight size={18}/></a>
            </div>
          </div>
          <div className="relative aspect-[1.2]">
            <Image src="/landing/harvest.jpg" alt="A wooden crate of freshly picked tomatoes, squash and peppers" fill preload sizes="(min-width: 900px) 48vw, 90vw" className="rounded-[32px] object-cover"/>
            <div className="absolute bottom-[8%] -left-[4%] flex items-center gap-3 rounded-2xl bg-white p-4 shadow-xl motion-safe:transition-transform motion-safe:hover:-translate-y-1">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round"
                className="size-12 rounded-xl bg-peach p-2 text-action">
                <ellipse cx="12" cy="14" rx="10" ry="8" />
                <path d="M12 7 8 3m4 4 4-4m-4 4V2m-4 8 4-3 4 3" />
              </svg>
              <div><p className="font-bold">Tomatoes · $2.49/lb</p>
                <p className="text-sm text-forest">Likely in stock · Preview</p>
              </div>
            </div>
          </div>
        </section>

        <section className="pb-6">
          <h2 className="text-center">Grocery shopping shouldn’t be a guessing game.</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {problems.map(({ icon: Icon, title, text, color }) => (
              <article key={title} className="panel p-7">
                <Icon className={`mb-5 size-12 rounded-2xl p-3 ${color}`}/>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="mt-2 text-gray-600">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <ShopperPreview />

        <section id="shoppers" className="landing-split rounded-[32px] bg-peach px-[6%]">
          <div className="mx-auto w-full max-w-[320px] rounded-[36px] border-[7px] border-forest bg-white px-5 py-7 shadow-xl">
            <div className="mx-auto mb-6 h-1.5 w-14 rounded-full bg-gray-200"/>
            <div className="flex items-center gap-2 text-lg font-bold"><ShoppingBasket className="text-forest"/>My grocery list</div>
            {['Tomatoes · 1 lb', 'Whole milk · 1 gal', 'Eggs · 1 dozen'].map((item,i) => (
              <p key={item} className="flex justify-between border-b border-gray-100 py-4 text-sm">{item}<strong>{['$2.49','$3.49','$4.29'][i]}</strong></p>
            ))}
            <div className="mt-5 rounded-2xl bg-sage p-4 text-sm">Oak Street Market · 0.4 mi
              <p className="mt-1 text-lg font-bold">$10.27 estimated</p>
            </div>
          </div>
          <div className="max-[900px]:order-first">
            <p className="eyebrow">For shoppers · Coming soon</p>
            <h2>Where should you take your list?</h2>
            <p className="intro">Compare your whole basket across local stores. See which items might be missing and whether the savings are worth the travel time.</p>
          </div>
        </section>

        <section id="stores" className="landing-split my-8 rounded-[32px] bg-sage px-[5%]">
          <div>
            <p className="eyebrow">For store owners</p>
            <h2>Bring your shelves online.</h2>
            <ul className="my-6 space-y-3">
              {['Set up your store profile', 'Import a CSV or Excel file', 'Add products with prices and stock levels'].map(text => (
                <li key={text} className="flex items-center gap-3"><Check className="shrink-0 text-forest" size={19}/>{text}</li>
              ))}
            </ul>
            <div className="flex flex-wrap items-center gap-5">
              <Link href="/register" className="primary">Register your store <ArrowRight size={18}/></Link>
              <Link href="/login" className="font-semibold underline underline-offset-4">Sign in</Link>
            </div>
          </div>
          <Image src="/landing/inventory.png" width={1360} height={850} sizes="(min-width: 900px) 45vw, 90vw" alt="Mercat inventory page with sample products, prices and stock levels" className="rounded-2xl shadow-lg" />
        </section>

        <section className="landing-split">
          <Image src="/landing/market.jpg" width={2000} height={1333} sizes="(min-width: 900px) 45vw, 90vw" alt="Fresh fruit and vegetables at a neighborhood market in Florence" className="rounded-[32px]"/>
          <div>
            <p className="eyebrow">Our mission</p>
            <h2>Affordable groceries in every neighborhood.</h2>
            <p className="intro">Everyone deserves access to affordable food close to home. We want to help people discover local stores and help communities see where everyday essentials are still hard to find.</p>
          </div>
        </section>
      </main>
      <Footer variant="landing" />
    </div>
  )
}
