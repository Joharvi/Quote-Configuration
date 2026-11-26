import { LightningElement } from 'lwc';
import { navigate } from '../../../router';
import { closeQuoteSession } from '../../data/quoteSession/quoteSession';
import { getActiveFlowId } from '../../data/flowConfig/flowConfig';
import { clearQuoteData } from '../../data/productStore/productStore';
import { notifyQuoteUpdate } from '../../data/quoteEvents/quoteEvents';

export default class QuoteHeader extends LightningElement {
    emptyOptions = [];

    resellerRoleOptions = [
        { label: 'Select an Option', value: '' },
        { label: 'Reseller', value: 'Reseller' },
        { label: 'Distributor', value: 'Distributor' },
    ];

    currencyOptions = [
        { label: 'USD', value: 'USD' },
        { label: 'EUR', value: 'EUR' },
        { label: 'GBP', value: 'GBP' },
    ];

    priceListOptions = [
        { label: 'CPQ - Direct - Commercial - Ohana - WW - USD', value: 'CPQ - Direct - Commercial - Ohana - WW - USD' },
    ];

    countryOptions = [
        { label: 'US - United States', value: 'US - United States' },
        { label: 'CA - Canada', value: 'CA - Canada' },
        { label: 'GB - United Kingdom', value: 'GB - United Kingdom' },
    ];

    get isVersionB() {
        return getActiveFlowId() === 'version-b';
    }

    handleCancel() {
        clearQuoteData();
        notifyQuoteUpdate();
        closeQuoteSession();
        navigate('/opportunities');
    }

    handleSaveExit() {}

    handleNext() {
        navigate('/quote/product-selection');
    }
}
