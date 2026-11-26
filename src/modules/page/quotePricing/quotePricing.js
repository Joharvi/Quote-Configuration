import { LightningElement, track } from 'lwc';
import { navigate } from '../../../router';
import { getActiveFlowId } from '../../data/flowConfig/flowConfig';
import { loadProducts, loadAssignments } from '../../data/productStore/productStore';

const DATE_FMT = new Intl.DateTimeFormat('en-US', {
    year: 'numeric', month: 'short', day: '2-digit', timeZone: 'UTC',
});

function fmtDate(iso) {
    if (!iso) return '';
    return DATE_FMT.format(new Date(iso + 'T00:00:00Z'));
}

function addMonthsExact(iso, months) {
    if (!iso) return '';
    const d = new Date(iso + 'T00:00:00Z');
    d.setUTCMonth(d.getUTCMonth() + months);
    return d.toISOString().slice(0, 10);
}

function lastDayOfMonth(iso) {
    if (!iso) return '';
    const d = new Date(iso + 'T00:00:00Z');
    d.setUTCMonth(d.getUTCMonth() + 1, 0);
    return d.toISOString().slice(0, 10);
}

export default class QuotePricing extends LightningElement {
    @track _selectedProducts = [];
    @track _tenantAssignments = {};
    @track _startDate = new Date().toISOString().slice(0, 10);
    @track _termMonths = 12;
    @track _validUntilDate = '';
    @track _autoRenew = false;
    @track _bypassSpecialTerms = false;
    @track _isSaving = false;

    _columns = [
        { label: 'Product',        fieldName: 'name',          type: 'text',     wrapText: false, initialWidth: 320 },
        { label: 'Qty',            fieldName: 'quantity',      type: 'number',   initialWidth: 55,  cellAttributes: { alignment: 'right' } },
        { label: 'Start Date',     fieldName: 'startDateFmt',  type: 'text',     initialWidth: 110 },
        { label: 'End Date',       fieldName: 'endDateFmt',    type: 'text',     initialWidth: 110 },
        { label: 'Term',           fieldName: 'term',          type: 'number',   initialWidth: 58,  cellAttributes: { alignment: 'right' } },
        { label: 'Tenant',         fieldName: 'tenantDisplay', type: 'text',     wrapText: false,   initialWidth: 200 },
        { label: 'List Price',     fieldName: 'listPrice',     type: 'currency', initialWidth: 105, typeAttributes: { currencyCode: 'USD', minimumFractionDigits: 2 }, cellAttributes: { alignment: 'right' } },
        { label: 'Adj Type',       fieldName: 'adjType',       type: 'text',     initialWidth: 85 },
        { label: 'Adj Amt',        fieldName: 'adjAmt',        type: 'text',     initialWidth: 75,  cellAttributes: { alignment: 'right' } },
        { label: 'Net %',          fieldName: 'netPct',        type: 'text',     initialWidth: 58,  cellAttributes: { alignment: 'right' } },
        { label: 'Sales Price',    fieldName: 'salesPrice',    type: 'currency', initialWidth: 108, typeAttributes: { currencyCode: 'USD', minimumFractionDigits: 2 }, cellAttributes: { alignment: 'right' } },
        { label: 'Total Pricing',  fieldName: 'totalPrice',    type: 'currency', initialWidth: 115, typeAttributes: { currencyCode: 'USD', minimumFractionDigits: 2 }, cellAttributes: { alignment: 'right' } },
        { label: 'Pricing Method', fieldName: 'pricingMethod', type: 'text',     initialWidth: 110 },
        { label: 'Approval Level', fieldName: 'approvalLevel', type: 'number',   initialWidth: 80,  cellAttributes: { alignment: 'right' } },
        { label: 'Pricing Notes',  fieldName: 'pricingNotes',  type: 'text',     initialWidth: 160 },
        { label: 'Price Action',   fieldName: 'priceAction',   type: 'text',     initialWidth: 140 },
    ];

    connectedCallback() {
        this._selectedProducts = loadProducts();
        this._tenantAssignments = loadAssignments();
        this._validUntilDate = lastDayOfMonth(this._startDate);
    }

    /* ---- Derived state ---- */

    get isEmpty() { return this._selectedProducts.length === 0; }
    get isVersionB() { return getActiveFlowId() === 'version-b'; }

    get _endDate() {
        return addMonthsExact(this._startDate, this._termMonths);
    }

    get quoteLines() {
        const startFmt = fmtDate(this._startDate);
        const endFmt = fmtDate(this._endDate);
        return this._selectedProducts.map(p => {
            const assignment = this._tenantAssignments[p.id];
            const tenantDisplay = assignment ? assignment.orgDisplayId : 'Not configured';
            const listPrice = parseFloat((p.price || '').replace(/[^0-9.]/g, '')) || 0;
            const qty = p.quantity || 1;
            return {
                id:            p.id,
                name:          p.name,
                quantity:      qty,
                startDateFmt:  startFmt,
                endDateFmt:    endFmt,
                term:          this._termMonths,
                tenantDisplay,
                listPrice,
                adjType:       '% Discount',
                adjAmt:        '',
                netPct:        '0%',
                salesPrice:    listPrice,
                totalPrice:    listPrice * qty,
                pricingMethod: 'Refer to Contract',
                approvalLevel: 0,
                pricingNotes:  '',
                priceAction:   'Recurring',
            };
        });
    }

    get grandTotal() {
        return this.quoteLines.reduce((sum, l) => sum + l.totalPrice, 0);
    }

    get grandTotalFormatted() {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(this.grandTotal);
    }

    get lineCountLabel() {
        const n = this._selectedProducts.length;
        return `${n} Product${n === 1 ? '' : 's'}`;
    }

    get backPath() {
        return this.isVersionB ? '/quote/tenant-configuration' : '/quote/product-selection';
    }

    get saveLabel() { return this._isSaving ? 'Saving…' : 'Save'; }

    /* ---- Handlers ---- */

    handleStartDateChange(event) {
        this._startDate = event.detail.value;
        this._validUntilDate = lastDayOfMonth(this._startDate);
    }

    handleTermChange(event) {
        const v = parseInt(event.detail.value, 10);
        this._termMonths = Number.isFinite(v) && v >= 1 ? v : 12;
    }

    handleValidUntilDateChange(event) {
        this._validUntilDate = event.detail.value;
    }

    handleAutoRenewChange(event) {
        this._autoRenew = event.detail.checked;
    }

    handleBypassSpecialTermsChange(event) {
        this._bypassSpecialTerms = event.detail.checked;
    }

    handleBack() { navigate(this.backPath); }

    async handleSave() {
        if (this._isSaving) return;
        this._isSaving = true;
        await new Promise(r => setTimeout(r, 800));
        this._isSaving = false;
    }

    handleSaveExit() { this.handleSave(); }

    handleCreateQuote() {
        navigate('/quote/billing-information');
    }
}
