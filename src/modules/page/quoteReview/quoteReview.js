import { LightningElement } from 'lwc';
import { navigate } from '../../../router';
import { getActiveFlowId } from '../../data/flowConfig/flowConfig';
import { closeQuoteSession } from '../../data/quoteSession/quoteSession';
import { clearQuoteData } from '../../data/productStore/productStore';
import { notifyQuoteUpdate } from '../../data/quoteEvents/quoteEvents';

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
        navigate('/quote/record');
    }
}
