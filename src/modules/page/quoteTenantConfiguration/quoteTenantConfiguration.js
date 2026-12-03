import { LightningElement, track } from 'lwc';
import { navigate } from '../../../router';
import TenantConfigModal from 'ui/tenantConfigModal';
import { getActiveFlowId } from '../../data/flowConfig/flowConfig';
import { loadProducts, saveProducts, loadAssignments, saveAssignments } from '../../data/productStore/productStore';
import { onQuoteUpdate, notifyQuoteUpdate } from '../../data/quoteEvents/quoteEvents';
import { getTenantSelectOptions, getOrgById, buildAssignmentFromOrg } from '../../data/tenantStore/tenantStore';
import { getTechnicalSkusById } from '../../data/catalogStore/catalogStore';

export default class QuoteTenantConfiguration extends LightningElement {
    @track _selectedProducts = [];
    @track _tenantAssignments = {};

    _unsubQuoteUpdate = null;

    connectedCallback() {
        this._selectedProducts = loadProducts();
        this._tenantAssignments = loadAssignments();
        this._unsubQuoteUpdate = onQuoteUpdate(() => {
            this._selectedProducts = loadProducts();
            this._tenantAssignments = loadAssignments();
        });
    }

    disconnectedCallback() {
        if (this._unsubQuoteUpdate) this._unsubQuoteUpdate();
    }

    /* ---- Computed product list ---- */

    get tenantSelectOptions() {
        return getTenantSelectOptions();
    }

    get selectedProducts() {
        return this._selectedProducts.map(p => {
            const assignment = this._tenantAssignments[p.id];
            const isAssigned = !!assignment;
            const tenantOrgId = (assignment && assignment.mode === 'existing') ? (assignment.orgId || '') : 'prod';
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

    get isVersionB() {
        return getActiveFlowId() === 'version-b';
    }

    get showEmptyBack() {
        return true;
    }

    /* ---- Handlers ---- */

    handleTenantChange(event) {
        const { id, orgId } = event.detail;
        if (!orgId) {
            const updated = { ...this._tenantAssignments };
            delete updated[id];
            this._tenantAssignments = updated;
        } else {
            const org = getOrgById(orgId);
            if (!org) return;
            this._tenantAssignments = {
                ...this._tenantAssignments,
                [id]: buildAssignmentFromOrg(org),
            };
        }
        saveAssignments(this._tenantAssignments);
        notifyQuoteUpdate();
    }

    handleQuantityChange(event) {
        const productId = event.detail.id;
        const qty = event.detail.quantity;
        this._selectedProducts = this._selectedProducts.map(p =>
            p.id === productId
                ? { ...p, quantity: Number.isFinite(qty) && qty >= 1 ? qty : 1 }
                : p
        );
        saveProducts(this._selectedProducts);
        notifyQuoteUpdate();
    }

    handleDeleteProduct(event) {
        const productId = event.detail.id;
        const idsToRemove = new Set(
            [productId, ...this._selectedProducts.filter(p => p.parentId === productId).map(p => p.id)]
        );
        this._selectedProducts = this._selectedProducts.filter(p => !idsToRemove.has(p.id));
        const updated = { ...this._tenantAssignments };
        for (const id of idsToRemove) delete updated[id];
        this._tenantAssignments = updated;
        saveProducts(this._selectedProducts);
        saveAssignments(this._tenantAssignments);
        notifyQuoteUpdate();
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
            this._tenantAssignments = { ...this._tenantAssignments, [childId]: result };
            saveProducts(this._selectedProducts);
            saveAssignments(this._tenantAssignments);
            notifyQuoteUpdate();
        }
    }

    handleEmptyBack() {
        navigate('/quote/product-selection');
    }

    async _openTenantModal(productId, product) {
        const existing = this._tenantAssignments[productId] || null;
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
            this._tenantAssignments = { ...this._tenantAssignments, [productId]: result };
            saveAssignments(this._tenantAssignments);
            notifyQuoteUpdate();
        }
    }

    handleSaveExit() {}
    handleSalesSupport() {}

    handleBackStep() {
        navigate('/quote/product-selection');
    }

    handleNextStep() {
        navigate('/quote/pricing');
    }
}
