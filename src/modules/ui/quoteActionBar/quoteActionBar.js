import { LightningElement, api } from 'lwc';

export default class QuoteActionBar extends LightningElement {
    @api cancelLabel = '';

    @api backLabel = '';
    @api backIconName = 'utility:chevronleft';

    @api saveLabel = '';
    @api saveDisabled = false;

    @api nextLabel = '';
    @api nextVariant = 'brand';
    @api nextDisabled = false;
    @api nextIconName = 'utility:chevronright';

    @api submitLabel = '';

    get hasCancel()  { return !!this.cancelLabel; }
    get hasBack()    { return !!this.backLabel; }
    get hasSave()    { return !!this.saveLabel; }
    get hasNext()    { return !!this.nextLabel; }
    get hasSubmit()  { return !!this.submitLabel; }

    handleCancel() {
        this.dispatchEvent(new CustomEvent('cancel'));
    }
    handleBack() {
        this.dispatchEvent(new CustomEvent('back'));
    }
    handleSave() {
        this.dispatchEvent(new CustomEvent('save'));
    }
    handleNext() {
        this.dispatchEvent(new CustomEvent('next'));
    }
    handleSubmit() {
        this.dispatchEvent(new CustomEvent('submit'));
    }
}
