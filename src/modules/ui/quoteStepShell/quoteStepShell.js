import { LightningElement, api, track } from 'lwc';
import { navigate } from '../../../router';
import TenantConfigModal from 'ui/tenantConfigModal';
import { getQuoteIssues } from '../../data/quoteIssues/quoteIssues';
import { loadAssignments, saveAssignments } from '../../data/productStore/productStore';
import { onQuoteUpdate, notifyQuoteUpdate } from '../../data/quoteEvents/quoteEvents';

const VERSION_A_STEPS = [
    { key: 'quote-header',         label: 'Quote Header',        path: '/quote/quote-header' },
    { key: 'product-selection',    label: 'Product Selection',   path: '/quote/product-selection' },
    { key: 'pricing',              label: 'Pricing',             path: '/quote/pricing' },
    { key: 'billing-information',  label: 'Billing Information', path: '/quote/billing-information' },
    { key: 'special-terms',        label: 'Special Terms',       path: '/quote/special-terms' },
    { key: 'quote-review',         label: 'Quote Review',        path: '/quote/review' },
];

const VERSION_B_STEPS = [
    { key: 'quote-header',         label: 'Quote Header',        path: '/quote/quote-header' },
    { key: 'product-selection',    label: 'Product Selection',   path: '/quote/product-selection' },
    { key: 'tenant-configuration', label: 'Tenant Configuration',path: '/quote/tenant-configuration' },
    { key: 'pricing',              label: 'Pricing',             path: '/quote/pricing' },
    { key: 'billing-information',  label: 'Billing Information', path: '/quote/billing-information' },
    { key: 'special-terms',        label: 'Special Terms',       path: '/quote/special-terms' },
    { key: 'quote-review',         label: 'Quote Review',        path: '/quote/review' },
];

export default class QuoteStepShell extends LightningElement {
    @api currentStep = '';
    @api isVersionB = false;
    @api isVersionC = false;
    @api isSaving = false;

    // Action bar — forwarded to ui-quote-action-bar
    @api cancelLabel = '';
    @api backIconName = 'utility:chevronleft';
    @api saveLabel = '';
    @api saveDisabled = false;
    @api submitLabel = '';
    @api nextVariant = 'brand';
    @api nextDisabled = false;
    @api nextIconName = 'utility:chevronright';

    // Quote issues — read from store, refreshed via pub/sub
    @track _issues = [];
    @track _productCount = 0;
    @track _hasIssues = false;
    @track _firstUnassigned = null;

    _unsubQuoteUpdate = null;

    connectedCallback() {
        this._readIssues();
        this._unsubQuoteUpdate = onQuoteUpdate(() => this._readIssues());
    }

    disconnectedCallback() {
        if (this._unsubQuoteUpdate) this._unsubQuoteUpdate();
    }

    _readIssues() {
        const { issues, productCount, hasIssues, firstUnassigned } = getQuoteIssues();
        this._issues = issues;
        this._productCount = productCount;
        this._hasIssues = hasIssues;
        this._firstUnassigned = firstUnassigned;
    }

    get _showWidget() {
        return this._productCount > 0;
    }

    get _showConfigureTenantBtn() {
        return this._hasIssues;
    }

    async handleConfigureTenant() {
        const target = this._firstUnassigned;
        if (!target) return;
        const existing = loadAssignments()[target.id] || null;
        const result = await TenantConfigModal.open({
            size: 'large',
            label: 'Tenant & Fulfillment Configuration',
            productName: target.name,
            initialAssignment: existing,
        });
        if (result) {
            saveAssignments({ ...loadAssignments(), [target.id]: result });
            notifyQuoteUpdate();
        }
    }

    get _backLabel() {
        const steps = this.isVersionB ? VERSION_B_STEPS : VERSION_A_STEPS;
        const i = steps.findIndex(s => s.key === this.currentStep);
        if (i < 0) return '';
        return steps[i - 1]?.label ?? '';
    }

    get _nextLabel() {
        const steps = this.isVersionB ? VERSION_B_STEPS : VERSION_A_STEPS;
        const i = steps.findIndex(s => s.key === this.currentStep);
        if (i < 0) return '';
        return steps[i + 1]?.label ?? '';
    }

    get pathSteps() {
        const steps = this.isVersionB ? VERSION_B_STEPS : VERSION_A_STEPS;
        const currentIdx = steps.findIndex(s => s.key === this.currentStep);
        const lastIdx = steps.length - 1;
        return steps.map((step, i) => {
            const isComplete = i < currentIdx;
            const isCurrent = i === currentIdx;
            const isLast = i === lastIdx;
            const itemClasses = ['slds-path__item', 'qsh-path__item'];
            if (isComplete)      itemClasses.push('slds-is-complete');
            else if (isCurrent)  itemClasses.push('slds-is-current', 'slds-is-active');
            else                 itemClasses.push('slds-is-incomplete');
            if (isLast)          itemClasses.push('qsh-path__item_final');
            return {
                key: step.key,
                label: step.label,
                path: step.path,
                isComplete,
                isCurrent,
                isIncomplete: !isComplete && !isCurrent,
                itemClass: itemClasses.join(' '),
                linkClass: isLast
                    ? 'slds-path__link qsh-path__link_final'
                    : 'slds-path__link',
                tabIndex: isCurrent ? '0' : '-1',
                ariaSelected: isCurrent ? 'true' : 'false',
            };
        });
    }

    handleStepClick(event) {
        event.preventDefault();
        const path = event.currentTarget.dataset.path;
        if (path) navigate(path);
    }

    handleSaveExit() { this.dispatchEvent(new CustomEvent('saveexit')); }
    handleCancel()   { this.dispatchEvent(new CustomEvent('cancel')); }
    handleBack()     { this.dispatchEvent(new CustomEvent('back')); }
    handleSave()     { this.dispatchEvent(new CustomEvent('save')); }
    handleSubmit()   { this.dispatchEvent(new CustomEvent('submit')); }
    handleNext()     { this.dispatchEvent(new CustomEvent('next')); }
}
