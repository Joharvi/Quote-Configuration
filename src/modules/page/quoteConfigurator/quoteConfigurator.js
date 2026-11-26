import { LightningElement, track } from 'lwc';
import { subscribe, navigate } from '../../../router';
import QuoteHeader from 'page/quoteHeader';
import QuoteProductSelection from 'page/quoteProductSelection';
import QuoteTenantConfiguration from 'page/quoteTenantConfiguration';
import QuotePricing from 'page/quotePricing';
import QuoteBillingInformation from 'page/quoteBillingInformation';
import QuoteSpecialTerms from 'page/quoteSpecialTerms';
import QuoteReview from 'page/quoteReview';

const STEP_CTORS = {
    '/quote':                     QuoteHeader,
    '/quote/quote-header':        QuoteHeader,
    '/quote/product-selection':   QuoteProductSelection,
    '/quote/tenant-configuration':QuoteTenantConfiguration,
    '/quote/pricing':             QuotePricing,
    '/quote/billing-information': QuoteBillingInformation,
    '/quote/special-terms':       QuoteSpecialTerms,
    '/quote/review':              QuoteReview,
};

export default class QuoteConfigurator extends LightningElement {
    @track _stepCtor = null;
    _unsubscribe = null;

    connectedCallback() {
        this._unsubscribe = subscribe((route) => {
            this._stepCtor = STEP_CTORS[route?.path] ?? QuoteHeader;
        });
    }

    disconnectedCallback() {
        this._unsubscribe?.();
    }

    get stepCtor() {
        return this._stepCtor;
    }

    handleSaveExit() {
        navigate('/opportunities');
    }
}
