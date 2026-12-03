import { LightningElement, track } from 'lwc';
import TenantConfigModal from 'ui/tenantConfigModal';
import TenantSummaryModal from 'ui/tenantSummaryModal';
import { navigate } from '../../../router';
import { getQuoteIssues } from '../../data/quoteIssues/quoteIssues';
import { loadProducts, loadAssignments, saveAssignments } from '../../data/productStore/productStore';
import { getTechnicalSkusById } from '../../data/catalogStore/catalogStore';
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
        navigate('/quote/product-selection');
    }

    async handleManageTenant() {
        const { firstUnassigned } = getQuoteIssues();
        const products = loadProducts();
        const target = firstUnassigned || products[0] || null;
        const productName = target ? target.name : 'Quote Tenant';
        const productProvider = target ? (target.provider || 'force.com') : 'force.com';
        const productId = target ? target.id : null;
        const existing = productId ? (loadAssignments()[productId] || null) : null;

        const result = await TenantConfigModal.open({
            size: 'large',
            label: 'Maintain Tenant Information',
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
    }
}
