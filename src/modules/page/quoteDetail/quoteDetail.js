import { LightningElement, track } from 'lwc';
import TenantConfigModal from 'ui/tenantConfigModal';
import TenantSummaryModal from 'ui/tenantSummaryModal';
import { getCurrentRoute, navigate } from '../../../router';
import { getQuoteById } from '../../data/quotesStore/quotesStore';
import { getQuoteIssues } from '../../data/quoteIssues/quoteIssues';
import { loadAssignments, saveAssignments } from '../../data/productStore/productStore';
import { getTechnicalSkusById } from '../../data/catalogStore/catalogStore';
import { onQuoteUpdate, notifyQuoteUpdate } from '../../data/quoteEvents/quoteEvents';

export default class QuoteDetail extends LightningElement {
    @track _issues = [];
    @track _productCount = 0;
    @track _hasIssues = false;
    _quote = null;
    _unsubQuoteUpdate = null;

    connectedCallback() {
        const route = getCurrentRoute();
        const id = route?.params?.id;
        if (id) {
            this._quote = getQuoteById(id);
        }
        this._readIssues();
        this._unsubQuoteUpdate = onQuoteUpdate(() => this._readIssues());
    }

    disconnectedCallback() {
        this._unsubQuoteUpdate?.();
    }

    _readIssues() {
        const { issues, productCount, hasIssues } = getQuoteIssues();
        this._issues = issues;
        this._productCount = productCount;
        this._hasIssues = hasIssues;
    }

    get quoteTitle() {
        return this._quote?.quoteName ?? 'Quote';
    }

    get highlightFields() {
        return [
            { label: 'Status',              value: this._quote?.status ?? 'In Approval' },
            { label: 'Primary',             value: '✓' },
            { label: 'Service Start Date',  value: '10/2/2025' },
            { label: 'Term (Months)',        value: '12' },
            { label: 'Beginning Quote AOV', value: '--' },
            { label: 'Total Quote Amount',  value: '--' },
        ];
    }

    get breadcrumbs() {
        return [
            { label: 'Quotes', path: '/quotes' },
            { label: this.quoteTitle },
        ];
    }

    get quoteNumber() {
        return this._quote?.quoteNumber ?? '—';
    }

    get accountName() {
        return this._quote?.account ?? '—';
    }

    handleConfigureTenant() {
        navigate('/quote/tenant-configuration');
    }

    handleConfigureQuote() {
        navigate('/quote');
    }

    async handleManageTenant() {
        if (this._hasIssues) {
            const { firstUnassigned } = getQuoteIssues();
            const target = firstUnassigned || null;
            const productName = target ? target.name : 'Quote Tenant';
            const productProvider = target ? (target.provider || 'force.com') : 'force.com';
            const productId = target ? target.id : null;
            const existing = productId ? (loadAssignments()[productId] || null) : null;

            const result = await TenantConfigModal.open({
                size: 'large',
                label: 'Tenant & Fulfillment Configuration',
                modalDescription: 'Assign this product to an existing org or provision a brand-new environment.',
                productName,
                productProvider,
                quantity: target ? (target.quantity || 1) : 1,
                technicalSkus: target ? (target.technicalSkus || getTechnicalSkusById(target.id)) : [],
                initialAssignment: existing,
            });

            if (result && productId) {
                const assignments = loadAssignments();
                assignments[productId] = result;
                saveAssignments(assignments);
                notifyQuoteUpdate();
            }
        } else {
            await TenantSummaryModal.open({
                size: 'large',
                label: 'Tenant Configuration Overview',
            });
        }
    }
}
