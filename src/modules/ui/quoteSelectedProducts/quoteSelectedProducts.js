import { LightningElement, api } from 'lwc';

export default class QuoteSelectedProducts extends LightningElement {
    @api products = [];
    @api countLabel = '';
    @api showControls = false;
    @api showTenantColumn = false;
    @api showActions = false;
    @api tenantFilterOptions = [];
    @api cartOptions = [];
    @api compact = false;
    @api emptyIcon = 'standard:search';
    @api emptyHeading = '';
    @api emptyMessage = '';
    @api showEmptyBack = false;
    @api tenantOptions = [];
    /** 'inline' (default A/B/C) | 'menu' (D) */
    @api actionsVariant = 'inline';

    get hasProducts() {
        return Array.isArray(this.products) && this.products.length > 0;
    }

    get showEmpty() {
        return !this.hasProducts;
    }

    get panelClass() {
        return this.compact ? 'qsp-panel qsp-panel_compact' : 'qsp-panel';
    }

    get showActionsColumn() {
        return this.showTenantColumn || this.showActions;
    }

    get useMenuActions() {
        return this.actionsVariant === 'menu';
    }

    get showChildTenantWarning() {
        return true;
    }

    /**
     * Flatten products into tree order: each parent immediately followed by
     * its children (extra tenants). Adds display properties per row.
     */
    get treeProducts() {
        const TYPE_LABELS = { parent: 'Commercial', bundled: 'Bundle', alacarte: 'A la Carte' };
        const all = this.products || [];
        const parents = all.filter(p => !p.parentId);
        const result = [];
        for (const parent of parents) {
            const children = all.filter(p => p.parentId === parent.id);
            result.push({
                ...parent,
                isChild: false,
                // Show "+" button on parent rows whenever the tenant column is visible
                showAddNew: this.showTenantColumn,
                rowClass: 'slds-hint-parent',
                typeLabel: TYPE_LABELS[parent.type] || '',
                typeBadgeClass: `qsp-type-badge qsp-type-badge_${parent.type || 'default'}`,
            });
            for (const child of children) {
                result.push({
                    ...child,
                    isChild: true,
                    showAddNew: false,
                    rowClass: 'slds-hint-parent qsp-row_child',
                    typeLabel: '',
                    typeBadgeClass: '',
                });
            }
        }
        return result;
    }

    handleQuantityChange(event) {
        const id = event.currentTarget.dataset.id;
        const quantity = parseInt(event.detail.value, 10);
        this.dispatchEvent(new CustomEvent('quantitychange', { detail: { id, quantity } }));
    }

    handleDeleteProduct(event) {
        const id = event.currentTarget.dataset.id;
        this.dispatchEvent(new CustomEvent('deleteproduct', { detail: { id } }));
    }

    handleEditTenant(event) {
        const id = event.currentTarget.dataset.id;
        this.dispatchEvent(new CustomEvent('edittenant', { detail: { id } }));
    }

    handleAddNewTenant(event) {
        const id = event.currentTarget.dataset.id;
        this.dispatchEvent(new CustomEvent('addnewtenant', { detail: { id } }));
    }

    handleTenantChange(event) {
        const id = event.currentTarget.dataset.id;
        const orgId = event.detail.value;
        this.dispatchEvent(new CustomEvent('tenantchange', { detail: { id, orgId } }));
    }

    handleMenuSelect(event) {
        const id = event.currentTarget.dataset.id;
        const value = event.detail.value;
        if (value === 'edit') {
            this.dispatchEvent(new CustomEvent('edittenant', { detail: { id } }));
        } else if (value === 'add') {
            this.dispatchEvent(new CustomEvent('addnewtenant', { detail: { id } }));
        } else if (value === 'delete') {
            this.dispatchEvent(new CustomEvent('deleteproduct', { detail: { id } }));
        }
    }

    handleDeleteAll() {
        this.dispatchEvent(new CustomEvent('deleteall'));
    }

    handleEmptyBack() {
        this.dispatchEvent(new CustomEvent('emptyback'));
    }
}
