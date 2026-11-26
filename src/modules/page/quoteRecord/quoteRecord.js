import { LightningElement, track } from 'lwc';
import TenantConfigModal from 'ui/tenantConfigModal';
import TenantSummaryModal from 'ui/tenantSummaryModal';
import { navigate } from '../../../router';
import { getQuoteIssues } from '../../data/quoteIssues/quoteIssues';
import { loadAssignments, saveAssignments } from '../../data/productStore/productStore';
import { onQuoteUpdate, notifyQuoteUpdate } from '../../data/quoteEvents/quoteEvents';

export default class QuoteRecord extends LightningElement {
    @track _issues = [];
    @track _productCount = 0;
    @track _hasIssues = false;

    _unsubQuoteUpdate = null;

    highlightFields = [
        { label: 'Status',              value: 'Draft' },
        { label: 'Primary',             value: '✓' },
        { label: 'Service Start Date',  value: '10/2/2025' },
        { label: 'Term (Months)',        value: '12' },
        { label: 'Beginning Quote AOV', value: '--' },
        { label: 'Total Quote Amount',  value: '--' },
    ];

    breadcrumbs = [
        { label: 'Quotes', path: '/quote/record' },
        { label: '00850071 New Business' },
    ];

    connectedCallback() {
        this._readIssues();
        this._unsubQuoteUpdate = onQuoteUpdate(() => this._readIssues());
    }

    disconnectedCallback() {
        if (this._unsubQuoteUpdate) this._unsubQuoteUpdate();
    }

    _readIssues() {
        const { issues, productCount, hasIssues } = getQuoteIssues();
        this._issues = issues;
        this._productCount = productCount;
        this._hasIssues = hasIssues;
    }

    handleConfigureTenant() {
        navigate('/quote/tenant-configuration');
    }

    handleConfigureQuote() {
        navigate('/quote');
    }

    async handleManageTenant() {
        if (this._hasIssues) {
            // Troubleshoot path: open config modal for the first unassigned product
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
                initialAssignment: existing,
            });

            if (result && productId) {
                const assignments = loadAssignments();
                assignments[productId] = result;
                saveAssignments(assignments);
                notifyQuoteUpdate();
            }
        } else {
            // All tenants configured: open the summary overview modal
            await TenantSummaryModal.open({
                size: 'large',
                label: 'Tenant Configuration Overview',
            });
        }
    }
}
