import { mountCreditSale } from './credit-pack-offer.mjs?v=20261124-weekly';
window.__creditPromoStop?.();
window.__creditPromoStop = mountCreditSale(document);
