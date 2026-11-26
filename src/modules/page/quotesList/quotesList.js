import { LightningElement, track } from 'lwc';
import { navigate } from '../../../router';
import { getSubmittedQuotes, subscribeQuotesStore } from '../../data/quotesStore/quotesStore';

export default class QuotesList extends LightningElement {
    @track _quotes = getSubmittedQuotes();
    _unsubQuotesStore = null;

    connectedCallback() {
        this._unsubQuotesStore = subscribeQuotesStore((quotes) => {
            this._quotes = quotes;
        });
    }

    disconnectedCallback() {
        this._unsubQuotesStore?.();
    }

    get quotes() {
        return this._quotes;
    }

    get hasQuotes() {
        return this._quotes.length > 0;
    }

    handleRowClick(event) {
        const id = event.currentTarget.dataset.id;
        if (id) navigate(`/quotes/${id}`);
    }
}
