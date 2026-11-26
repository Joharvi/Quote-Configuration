import LightningModal from 'lightning/modal';
import { track } from 'lwc';
import TenantConfigModal from 'ui/tenantConfigModal';
import { loadProducts, loadAssignments, saveAssignments } from 'data/productStore';
import { notifyQuoteUpdate } from 'data/quoteEvents';

export default class TenantSummaryModal extends LightningModal {
    @track _products = [];
    @track _assignments = {};

    connectedCallback() {
        this._products = loadProducts();
        this._assignments = loadAssignments();
    }

    get productRows() {
        const all = this._products;
        const parents = all.filter(p => !p.parentId);
        const result = [];
        for (const parent of parents) {
            const children = all.filter(p => p.parentId === parent.id);
            result.push(this._buildRow(parent, false));
            for (const child of children) {
                result.push(this._buildRow(child, true));
            }
        }
        return result;
    }

    _buildRow(product, isChild) {
        const assignment = this._assignments[product.id];
        const isAssigned = !!assignment;
        const tenantDisplay = isAssigned
            ? `${assignment.environment} · ${assignment.orgDisplayId}`
            : 'Not configured';
        return {
            ...product,
            isChild,
            isAssigned,
            showWarning: !isChild && !isAssigned,
            tenantDisplay,
            tenantClass: isAssigned ? 'tsm-tenant-label' : 'tsm-tenant-label tsm-tenant-label_empty',
            rowClass: isChild ? 'slds-hint-parent tsm-row_child' : 'slds-hint-parent',
        };
    }

    async handleEditRow(event) {
        const productId = event.currentTarget.dataset.id;
        const product = this._products.find(p => p.id === productId);
        if (!product) return;

        const result = await TenantConfigModal.open({
            size: 'large',
            label: 'Tenant & Fulfillment Configuration',
            modalDescription: 'Assign this product to an existing org or provision a brand-new environment.',
            productName: product.name,
            productProvider: product.provider || 'force.com',
            initialAssignment: this._assignments[productId] || null,
        });

        if (result) {
            this._assignments = { ...this._assignments, [productId]: result };
            saveAssignments(this._assignments);
            notifyQuoteUpdate();
        }
    }

    handleClose() {
        this.close(null);
    }
}
