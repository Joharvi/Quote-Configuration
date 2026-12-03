import { LightningElement, track } from 'lwc';
import TenantConfigModal from 'ui/tenantConfigModal';
import { navigate } from '../../../router';
import { getActiveFlowId } from '../../data/flowConfig/flowConfig';
import { loadProducts, saveProducts, loadAssignments, saveAssignments } from '../../data/productStore/productStore';
import { onQuoteUpdate, notifyQuoteUpdate } from '../../data/quoteEvents/quoteEvents';
import { getTenantSelectOptions, getOrgById, buildAssignmentFromOrg } from '../../data/tenantStore/tenantStore';
import { ALL_CATALOG_ITEMS, getTechnicalSkusById } from '../../data/catalogStore/catalogStore';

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
        const all = this._selectedProducts;
        return all.map(p => {
            const assignment = this.tenantAssignments[p.id];
            const isAssigned = !!assignment;
            const tenantOrgId = (assignment && assignment.mode === 'existing') ? (assignment.orgId || '') : 'prod';
            const tenantDisplay = isAssigned
                ? `${assignment.environment} · ${assignment.orgDisplayId}`
                : 'Not configured';
            const children = all.filter(c => c.parentId === p.id);
            const hasUnassignedChildren = children.length > 0 && children.some(c => !this.tenantAssignments[c.id]);
            return { ...p, isAssigned, showWarning: !isAssigned, tenantDisplay, tenantOrgId, hasUnassignedChildren };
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
            { id: product.id, name: product.name, price: product.price, quantity: 1, provider: product.provider, technicalSkus: product.technicalSkus || [], type: product.type },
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
        await this._openTenantModal(productId, product);
    }

    async handleAddNewTenant(event) {
        const productId = event.detail.id;
        const product = this._selectedProducts.find(p => p.id === productId);
        if (!product) return;

        const result = await TenantConfigModal.open({
            size: 'large',
            label: 'Maintain Tenant Information',
            productName: product.name,
            productProvider: product.provider || 'force.com',
            quantity: product.quantity || 0,
            accountName: 'Goodyear Tire & Rubber Company',
            technicalSkus: product.technicalSkus || getTechnicalSkusById(product.id),
            initialAssignment: null,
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

    async _openTenantModal(productId, product) {
        const existing = this.tenantAssignments[productId] || null;
        const result = await TenantConfigModal.open({
            size: 'large',
            label: 'Maintain Tenant Information',
            productName: product.name,
            productProvider: product.provider || 'force.com',
            quantity: product.quantity || 0,
            accountName: 'Goodyear Tire & Rubber Company',
            technicalSkus: product.technicalSkus || getTechnicalSkusById(product.id),
            initialAssignment: existing,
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
