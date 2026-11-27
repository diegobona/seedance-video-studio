import {useEffect,useRef,useState} from 'react'
import {useSiteI18n} from '../lib/site-i18n'
import {CREDIT_PACKS} from '../../assets/credit-packs.mjs'
import {renderPricingPack,creditPackTerms,renderCreditPackFeatures,creditPackPurchaseCopy} from '../../assets/credit-pack-cards.mjs'
import {renderCreditSale,mountCreditSale} from '../../assets/credit-pack-offer.mjs'
import {creditTaxNote,renderCreditPricingDetails} from '../../assets/credit-pricing-content.mjs'
import {openSelectedCreditPurchase,creditCheckoutErrorMessage} from '../../assets/credit-checkout.mjs'
import {PurchaseAssurance} from './site-trust'
import '../../assets/credit-pack-cards.css'
import '../../assets/credit-pricing.css'

export function BillingCreditPacks({disabled=false}:{disabled?:boolean}) {
 const {locale}=useSiteI18n(),text=(en:string,zh:string)=>locale==='zh'?zh:en
 const inFlight=useRef(false)
 const saleRoot=useRef<HTMLElement|null>(null)
 useEffect(()=>saleRoot.current?mountCreditSale(saleRoot.current):undefined,[locale])
 const [ready,setReady]=useState(false),[busyPack,setBusyPack]=useState<string|null>(null),[error,setError]=useState('')
 useEffect(()=>{setReady(true)},[])
 async function buy(packId:string) {
  if(disabled||inFlight.current)return
  inFlight.current=true;setBusyPack(packId);setError('')
  try{await openSelectedCreditPurchase({locale,packId})}
  catch(caught){setError(creditCheckoutErrorMessage(caught,locale))}
  finally{inFlight.current=false;setBusyPack(null)}
 }
 return <section ref={saleRoot} className="billing-credit-packs" aria-labelledby="billing-packs-title">
  <header className="billing-packs-heading"><h2 id="billing-packs-title">{text('Credit packs','积分包')}</h2><p className="credit-pack-terms-summary">{creditPackTerms(locale)}</p><p className="credit-tax-note">{creditTaxNote(locale)}</p></header>
  <div className="credit-sale-mount" dangerouslySetInnerHTML={{__html:renderCreditSale(locale)}}/>
  <div className="credit-pricing-packs">{CREDIT_PACKS.map((pack,index)=><article className={`credit-tier credit-tier-${index}`} data-credit-pack-card data-pack-id={pack.id} key={pack.id}>
   <div className="billing-pack-details" dangerouslySetInnerHTML={{__html:renderPricingPack(pack,locale,{detailsOnly:true})}} suppressHydrationWarning/>
   <button type="button" className="credit-tier-buy" onClick={()=>void buy(pack.id)} disabled={!ready||disabled||busyPack!==null} aria-busy={busyPack===pack.id} aria-label={creditPackPurchaseCopy(pack,locale).ariaLabel}>{busyPack===pack.id?text('Opening checkout…','正在打开付款…'):creditPackPurchaseCopy(pack,locale).label}</button>
   <div className="billing-pack-details" dangerouslySetInnerHTML={{__html:renderCreditPackFeatures(pack,locale)}}/>
  </article>)}</div>
  <div className="credit-pricing-details" dangerouslySetInnerHTML={{__html:renderCreditPricingDetails(locale)}}/>
  {error&&<p className="billing-purchase-error" role="alert">{error}</p>}
  <PurchaseAssurance/>
 </section>
}
