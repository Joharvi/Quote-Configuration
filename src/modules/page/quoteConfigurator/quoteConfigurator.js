import { LightningElement } from 'lwc';
import { navigate } from '../../../router';

export default class QuoteConfigurator extends LightningElement {
    connectedCallback() {
        navigate('/quote/quote-header');
    }
}
