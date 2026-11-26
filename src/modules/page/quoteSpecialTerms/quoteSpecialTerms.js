import { LightningElement, track } from 'lwc';
import { navigate } from '../../../router';
import { getActiveFlowId } from '../../data/flowConfig/flowConfig';
import { closeQuoteSession } from '../../data/quoteSession/quoteSession';
import { clearQuoteData } from '../../data/productStore/productStore';
import { notifyQuoteUpdate } from '../../data/quoteEvents/quoteEvents';

export default class QuoteSpecialTerms extends LightningElement {
    @track _expanded = {
        productTerms: false,
        quoteTerms: true,
        billing: false,
        billingFrequency: false,
        category1: false,
        csgServices: false,
        autoRenewYesNo: true,
    };

    handleToggle(event) {
        const section = event.currentTarget.dataset.section;
        this._expanded = { ...this._expanded, [section]: !this._expanded[section] };
    }

    _chevron(key) {
        return this._expanded[key] ? 'utility:chevrondown' : 'utility:chevronright';
    }

    get isVersionB() { return getActiveFlowId() === 'version-b'; }

    get isProductTermsExpanded()    { return this._expanded.productTerms; }
    get isQuoteTermsExpanded()      { return this._expanded.quoteTerms; }
    get isBillingExpanded()         { return this._expanded.billing; }
    get isBillingFrequencyExpanded(){ return this._expanded.billingFrequency; }
    get isCategory1Expanded()       { return this._expanded.category1; }
    get isCsgServicesExpanded()     { return this._expanded.csgServices; }
    get isAutoRenewExpanded()       { return this._expanded.autoRenewYesNo; }

    get productTermsChevron()     { return this._chevron('productTerms'); }
    get quoteTermsChevron()       { return this._chevron('quoteTerms'); }
    get billingChevron()          { return this._chevron('billing'); }
    get billingFrequencyChevron() { return this._chevron('billingFrequency'); }
    get category1Chevron()        { return this._chevron('category1'); }
    get csgServicesChevron()      { return this._chevron('csgServices'); }
    get autoRenewChevron()        { return this._chevron('autoRenewYesNo'); }

    handleCancel() {
        clearQuoteData();
        notifyQuoteUpdate();
        closeQuoteSession();
        navigate('/opportunities');
    }

    handleSaveExit() {}

    handleBack() {
        navigate('/quote/billing-information');
    }

    handleNext() {
        navigate('/quote/review');
    }
}
