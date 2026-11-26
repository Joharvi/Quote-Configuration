import { LightningElement, track } from 'lwc';
import TenantConfigModal from 'ui/tenantConfigModal';
import { navigate } from '../../../router';
import { getActiveFlowId } from '../../data/flowConfig/flowConfig';
import { loadProducts, saveProducts, loadAssignments, saveAssignments } from '../../data/productStore/productStore';
import { onQuoteUpdate, notifyQuoteUpdate } from '../../data/quoteEvents/quoteEvents';
import { getTenantSelectOptions, getOrgById, buildAssignmentFromOrg } from '../../data/tenantStore/tenantStore';

const FORCE_COM_DEFAULT_ORG = {
    mode: 'existing',
    orgId: 'prod',
    orgDisplayId: '00D500000018fT5EAI',
    environment: 'Production',
    name: 'Acme Corp Production',
    type: 'Production',
};

const SLACK_DEFAULT_ORG = {
    mode: 'existing',
    orgId: 'slack-eg',
    orgDisplayId: 'T01EG23ABCD',
    environment: 'Slack Enterprise Grid',
    name: 'Acme Corp — Enterprise Grid',
    type: 'Enterprise Grid',
};

const CORE_SKUS = [
    'Data 360 Provisioning',
    'Salesforce Foundations',
    'Flex Entitlements - Core',
    'Slack Provisioning - Core & Advanced (Business+), 1:1 qty',
];
const ADVANCED_SKUS = [
    'Data 360 Provisioning',
    'Salesforce Foundations',
    'Flex Entitlements - Advanced',
    'Slack Provisioning - Core & Advanced (Business+), 1:1 qty',
    'Backup & Recover (10GB data / 10GB files)',
    'Archive (10GB data / 10GB files)',
];
const MAX_SKUS = [
    'Data 360 Provisioning',
    'Salesforce Foundations',
    'Flex Entitlements - Max',
    'Slack Provisioning - Max (Enterprise+), 1:1 qty',
    'Backup & Recover (10GB data / 10GB files)',
    'Archive (10GB data / 10GB files)',
    'Spiff Provisioning, 1:1 qty',
];

const ALL_CATALOG_ITEMS = [
    // Parent SKUs — Sales & Service Cloud
    { id: 'p1', name: 'Sales & Service Cloud - Core', price: '$325/user/mo', type: 'parent', technicalSkus: CORE_SKUS, defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'p2', name: 'Sales & Service Cloud - Advanced', price: '$525/user/mo', type: 'parent', technicalSkus: ADVANCED_SKUS, defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'p3', name: 'Sales & Service Cloud - Max', price: '$700/user/mo', type: 'parent', technicalSkus: MAX_SKUS, defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    // Parent SKUs — Sales Cloud
    { id: 'p4', name: 'Sales Cloud - Core', price: '$195/user/mo', type: 'parent', technicalSkus: CORE_SKUS, defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'p5', name: 'Sales Cloud - Advanced', price: '$395/user/mo', type: 'parent', technicalSkus: ADVANCED_SKUS, defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'p6', name: 'Sales Cloud - Max', price: '$550/user/mo', type: 'parent', technicalSkus: MAX_SKUS, defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    // Parent SKUs — Service Cloud
    { id: 'p7', name: 'Service Cloud - Core', price: '$195/user/mo', type: 'parent', technicalSkus: CORE_SKUS, defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'p8', name: 'Service Cloud - Advanced', price: '$395/user/mo', type: 'parent', technicalSkus: ADVANCED_SKUS, defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'p9', name: 'Service Cloud - Max', price: '$550/user/mo', type: 'parent', technicalSkus: MAX_SKUS, defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    // Bundled products (no standalone SKU)
    { id: 'b1', name: 'Tableau Next (with Tableau Agent)', price: '$75/user/mo', type: 'bundled', technicalSkus: [], defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'b2', name: 'Premier Success', price: '$45/user/mo', type: 'bundled', technicalSkus: [], defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    // Standalone Slack SKUs
    { id: 's1', name: 'Slack Business+', price: '$12.50/user/mo', type: 'parent', technicalSkus: [], defaultOrg: SLACK_DEFAULT_ORG, provider: 'slack-standard' },
    { id: 's2', name: 'Slack Enterprise Grid', price: '$22.50/user/mo', type: 'parent', technicalSkus: [], defaultOrg: SLACK_DEFAULT_ORG, provider: 'slack-grid' },
    // Standalone Spiff
    { id: 'sp1', name: 'Spiff (Incentive Compensation)', price: '$65/user/mo', type: 'parent', technicalSkus: [], defaultOrg: null, provider: 'spiff' },
    // A la carte — Agentforce add-ons
    { id: 'a1', name: 'Agentforce for Sales', price: '$125/user/mo', type: 'alacarte', technicalSkus: [], defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'a2', name: 'Agentforce for Service', price: '$125/user/mo', type: 'alacarte', technicalSkus: [], defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'a3', name: 'Agentforce for Field Service', price: '$125/user/mo', type: 'alacarte', technicalSkus: [], defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'a4', name: 'Agentforce for Industries', price: '$150/user/mo', type: 'alacarte', technicalSkus: [], defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'a5', name: 'Agentforce for CRM (Sales + Service)', price: '$150/user/mo', type: 'alacarte', technicalSkus: [], defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'a6', name: 'Agentforce for Sales & Service - Core', price: '$125/user/mo', type: 'alacarte', technicalSkus: [], defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
    { id: 'a7', name: 'Agentforce for Sales & Service - Advanced', price: '$175/user/mo', type: 'alacarte', technicalSkus: [], defaultOrg: FORCE_COM_DEFAULT_ORG, provider: 'force.com' },
];

export default class QuoteProductSelection extends LightningElement {
    @track _selectedProducts = [];
    @track tenantAssignments = {};

    searchTerm = '';
    selectedCategory = 'all';

    categoryOptions = [
        { label: 'All Categories', value: 'all' },
        { label: 'Parent SKUs', value: 'parent' },
        { label: 'Bundled', value: 'bundled' },
        { label: 'A la Carte', value: 'alacarte' },
    ];

    pageSizeOptions = [
        { label: '10', value: '10' },
        { label: '20', value: '20' },
        { label: '30', value: '30' },
    ];

    tenantFilterOptions = [{ label: 'All Tenants', value: '' }];
    cartOptions = [{ label: 'Default Cart', value: 'default' }];

    _unsubQuoteUpdate = null;

    /* ---- Catalog ---- */

    get filteredCatalogItems() {
        const term = this.searchTerm ? this.searchTerm.toLowerCase() : '';
        // Only show top-level catalog items (no child products from the catalog)
        const selectedIds = new Set(this._selectedProducts.filter(p => !p.parentId).map(p => p.id));
        return ALL_CATALOG_ITEMS
            .filter(item => !term || item.name.toLowerCase().includes(term))
            .filter(item => this.selectedCategory === 'all' || item.type === this.selectedCategory)
            .map(item => ({
                ...item,
                isSelected: selectedIds.has(item.id),
                selectLabel: `Select ${item.name}`,
            }));
    }

    get catalogCount() {
        return `${this.filteredCatalogItems.length} Product(s)`;
    }

    /* ---- Selected products (enriched with tenant data for display) ---- */

    get selectedProducts() {
        return this._selectedProducts.map(p => {
            const assignment = this.tenantAssignments[p.id];
            const isAssigned = !!assignment;
            const tenantOrgId = (assignment && assignment.mode === 'existing') ? (assignment.orgId || '') : '';
            const tenantDisplay = isAssigned
                ? `${assignment.environment} · ${assignment.orgDisplayId}`
                : 'Not configured';
            return { ...p, isAssigned, showWarning: !isAssigned, tenantDisplay, tenantOrgId };
        });
    }

    get hasSelectedProducts() {
        return this._selectedProducts.length > 0;
    }

    get selectedCountLabel() {
        return `Selected Products (${this._selectedProducts.length})`;
    }

    get tenantSelectOptions() {
        return getTenantSelectOptions();
    }

    /* ---- Derived page state ---- */

    get isVersionB() {
        return getActiveFlowId() === 'version-b';
    }

    get isVersionC() {
        return getActiveFlowId() === 'version-c';
    }

    get isVersionD() {
        return getActiveFlowId() === 'version-d';
    }

    get actionsVariant() {
        return this.isVersionD ? 'menu' : 'inline';
    }

    connectedCallback() {
        this._selectedProducts = loadProducts();
        this.tenantAssignments = loadAssignments();
        this._unsubQuoteUpdate = onQuoteUpdate(() => {
            this.tenantAssignments = loadAssignments();
        });
    }

    disconnectedCallback() {
        if (this._unsubQuoteUpdate) this._unsubQuoteUpdate();
    }

    _syncStore() {
        saveProducts(this._selectedProducts);
        saveAssignments(this.tenantAssignments);
        notifyQuoteUpdate();
    }

    /* ---- Catalog handlers ---- */

    handleSearchChange(event) {
        this.searchTerm = event.detail.value;
    }

    handleCategoryChange(event) {
        this.selectedCategory = event.detail.value;
    }

    handleProductSelect(event) {
        const productId = event.detail.id;
        const product = ALL_CATALOG_ITEMS.find(p => p.id === productId);
        if (!product) return;

        const alreadySelected = this._selectedProducts.some(p => p.id === productId);
        if (alreadySelected) return;

        this._selectedProducts = [
            ...this._selectedProducts,
            { id: product.id, name: product.name, price: product.price, quantity: 1, provider: product.provider },
        ];

        // Version C: auto-assign default org when product is added
        if (this.isVersionC && product.defaultOrg) {
            this.tenantAssignments = { ...this.tenantAssignments, [product.id]: product.defaultOrg };
        }

        this._syncStore();
    }

    handleQuantityChange(event) {
        const productId = event.detail.id;
        const qty = event.detail.quantity;
        this._selectedProducts = this._selectedProducts.map(p =>
            p.id === productId
                ? { ...p, quantity: Number.isFinite(qty) && qty >= 1 ? qty : 1 }
                : p
        );
        this._syncStore();
    }

    handleDeleteProduct(event) {
        const productId = event.detail.id;
        // Cascade: if deleting a parent also remove all its extra-tenant children
        const idsToRemove = new Set(
            [productId, ...this._selectedProducts.filter(p => p.parentId === productId).map(p => p.id)]
        );
        this._selectedProducts = this._selectedProducts.filter(p => !idsToRemove.has(p.id));
        const updated = { ...this.tenantAssignments };
        for (const id of idsToRemove) delete updated[id];
        this.tenantAssignments = updated;
        this._syncStore();
        if (this._selectedProducts.length === 0) this.searchTerm = '';
    }

    handleDeleteAll() {
        this._selectedProducts = [];
        this.tenantAssignments = {};
        this.searchTerm = '';
        this._syncStore();
    }

    /* ---- Tenant configuration ---- */

    handleTenantChange(event) {
        const { id, orgId } = event.detail;
        if (!orgId) {
            const updated = { ...this.tenantAssignments };
            delete updated[id];
            this.tenantAssignments = updated;
        } else {
            const org = getOrgById(orgId);
            if (!org) return;
            this.tenantAssignments = {
                ...this.tenantAssignments,
                [id]: buildAssignmentFromOrg(org),
            };
        }
        this._syncStore();
    }

    async handleEditTenant(event) {
        const productId = event.detail.id;
        const product = this._selectedProducts.find(p => p.id === productId);
        if (!product) return;
        await this._openTenantModal(productId, product.name, product.provider, null);
    }

    async handleAddNewTenant(event) {
        const productId = event.detail.id;
        const product = this._selectedProducts.find(p => p.id === productId);
        if (!product) return;

        const result = await TenantConfigModal.open({
            size: 'large',
            label: 'Add Tenant',
            modalDescription: 'Assign an additional environment to this product. It will be provisioned alongside the default tenant.',
            productName: product.name,
            productProvider: product.provider || 'force.com',
            initialAssignment: null,
            initialMode: null,
        });

        if (result) {
            const childId = `${productId}-x-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
            this._selectedProducts = [
                ...this._selectedProducts,
                {
                    id: childId,
                    name: product.name,
                    price: product.price,
                    quantity: product.quantity,
                    provider: product.provider,
                    parentId: productId,
                },
            ];
            this.tenantAssignments = { ...this.tenantAssignments, [childId]: result };
            this._syncStore();
        }
    }

    async _openTenantModal(productId, productName, productProvider, initialMode) {
        const existing = this.tenantAssignments[productId] || null;
        const result = await TenantConfigModal.open({
            size: 'large',
            label: 'Tenant & Fulfillment Configuration',
            modalDescription: 'Assign this product to an existing org or provision a brand-new environment.',
            productName,
            productProvider: productProvider || 'force.com',
            initialAssignment: existing,
            initialMode: initialMode || null,
        });
        if (result) {
            this.tenantAssignments = { ...this.tenantAssignments, [productId]: result };
            this._syncStore();
        }
    }

    /* ---- Navigation ---- */

    handleBackStep() {
        navigate('/quote/quote-header');
    }

    handleNextStep() {
        if (this.isVersionB) {
            navigate('/quote/tenant-configuration');
        } else {
            navigate('/quote/pricing');
        }
    }

    handleSaveExit() {}
}
