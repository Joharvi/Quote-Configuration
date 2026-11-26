import { LightningElement, api } from 'lwc';

export default class QuoteSpecialTermsStep extends LightningElement {
    @api isVersionB = false;
    @api isSaving = false;
    @api cancelLabel = '';
    @api saveLabel = '';
    @api saveDisabled = false;
    @api nextLabel = '';
    @api nextVariant = 'brand';
    @api nextDisabled = false;

    handleSaveExit() { this.dispatchEvent(new CustomEvent('saveexit')); }
    handleCancel()   { this.dispatchEvent(new CustomEvent('cancel')); }
    handleBack()     { this.dispatchEvent(new CustomEvent('back')); }
    handleSave()     { this.dispatchEvent(new CustomEvent('save')); }
    handleNext()     { this.dispatchEvent(new CustomEvent('next')); }
}
