import { LightningElement } from 'lwc';
import { navigate } from '../../../router';
import { getActiveFlowId } from '../../data/flowConfig/flowConfig';
import { closeQuoteSession } from '../../data/quoteSession/quoteSession';
import { clearQuoteData } from '../../data/productStore/productStore';
import { notifyQuoteUpdate } from '../../data/quoteEvents/quoteEvents';

export default class QuoteBillingInformation extends LightningElement {
    get isVersionB() {
        return getActiveFlowId() === 'version-b';
    }

    get sameAsBilling() { return true; }

    get billingLanguageOptions() {
        return [
            { label: 'English', value: 'English' },
            { label: 'Spanish', value: 'Spanish' },
            { label: 'French', value: 'French' },
            { label: 'German', value: 'German' },
        ];
    }

    get invoiceDispatchOptions() {
        return [
            { label: 'Email', value: 'Email' },
            { label: 'Print', value: 'Print' },
            { label: 'Fax', value: 'Fax' },
        ];
    }

    get countryOptions() {
        return [
            { label: 'US - United States', value: 'US' },
            { label: 'CA - Canada', value: 'CA' },
            { label: 'GB - United Kingdom', value: 'GB' },
            { label: 'AU - Australia', value: 'AU' },
        ];
    }

    get billingFrequencyOptions() {
        return [
            { label: 'Annual', value: 'Annual' },
            { label: 'Semi-Annual', value: 'Semi-Annual' },
            { label: 'Quarterly', value: 'Quarterly' },
            { label: 'Monthly', value: 'Monthly' },
        ];
    }

    get taxExemptionOptions() {
        return [
            { label: '--None--', value: 'none' },
            { label: 'Federal Exempt', value: 'FederalExempt' },
            { label: 'State Exempt', value: 'StateExempt' },
            { label: 'Non-Profit', value: 'NonProfit' },
        ];
    }

    get paymentMethodOptions() {
        return [
            { label: 'Check', value: 'Check' },
            { label: 'Credit Card', value: 'CreditCard' },
            { label: 'Wire Transfer', value: 'WireTransfer' },
            { label: 'ACH', value: 'ACH' },
        ];
    }

    get paymentTermOptions() {
        return [
            { label: 'Net 30', value: 'Net30' },
            { label: 'Net 15', value: 'Net15' },
            { label: 'Net 60', value: 'Net60' },
            { label: 'Due on Receipt', value: 'DueOnReceipt' },
        ];
    }

    get autoRenewOptions() {
        return [
            { label: 'Yes', value: 'Yes' },
            { label: 'No', value: 'No' },
        ];
    }

    handleCancel() {
        clearQuoteData();
        notifyQuoteUpdate();
        closeQuoteSession();
        navigate('/opportunities');
    }

    handleSaveExit() {}

    handleBack() {
        navigate('/quote/pricing');
    }

    handleNext() {
        navigate('/quote/special-terms');
    }
}
