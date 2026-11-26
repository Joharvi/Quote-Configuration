import { LightningElement } from 'lwc';
import { navigate } from '../../../router';
import { getActiveFlowId } from '../../data/flowConfig/flowConfig';
import { closeQuoteSession } from '../../data/quoteSession/quoteSession';
import { clearQuoteData } from '../../data/productStore/productStore';
import { notifyQuoteUpdate } from '../../data/quoteEvents/quoteEvents';
import { createQuoteRecord, addSubmittedQuote } from '../../data/quotesStore/quotesStore';

export default class QuoteReview extends LightningElement {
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

    handleBack() {
        navigate('/quote/special-terms');
    }

    handleNext() {}

    handleSubmit() {
        const quote = createQuoteRecord();
        addSubmittedQuote(quote);
        clearQuoteData();
        notifyQuoteUpdate();
        closeQuoteSession();
        navigate('/quotes');
    }
}
