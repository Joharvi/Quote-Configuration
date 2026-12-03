import LightningModal from 'lightning/modal';
import { api, track } from 'lwc';
import { ORGS, getChildSkuProviders } from 'data/tenantStore';

export default class TenantConfigModal extends LightningModal {
    /** Commercial SKU (parent product) name shown at the top. */
    @api productName = '';

    /** Product quantity shown in the top badge row. */
    @api quantity = 0;

    /** Fulfillment provider key, e.g. 'force.com', 'slack-standard'. */
    @api productProvider = 'force.com';

    /** Account name, pre-filled and read-only. */
    @api accountName = 'Goodyear Tire & Rubber Company';

    /** Array of technical SKU names for the Child SKUs section. */
    @api technicalSkus = [];

    /** Pre-load a previously saved assignment. Shape: { tenantId, tenantInfoName, orgId, initialAdmin, description, childAssignments } */
    @api initialAssignment = null;

    @track selectedTenantId = '';
    @track tenantInfoName = '';
    @track description = '';
    @track orgIdInput = '00DXX0000000XXX';
    @track initialAdmin = 'user name of existing user';
    @track childAssignments = {};
    @track showValidationError = false;

    connectedCallback() {
        if (this.initialAssignment) {
            this.selectedTenantId = this.initialAssignment.tenantId || '';
            this.tenantInfoName = this.initialAssignment.tenantInfoName || '';
            this.description = this.initialAssignment.description || '';
            this.orgIdInput = this.initialAssignment.orgId || '00DXX0000000XXX';
            this.initialAdmin = this.initialAssignment.initialAdmin || 'user name of existing user';
            this.childAssignments = this.initialAssignment.childAssignments || {};
        } else {
            this.selectedTenantId = 'prod';
        }
        if (!this.tenantInfoName && this.selectedTenantId) {
            this.tenantInfoName = `${this.providerDisplayName}-001`;
        }
    }

    /* ---- Static option lists ---- */

    get tenantOptions() {
        return [
            { label: '— Search Tenants... —', value: '' },
            ...ORGS.map(o => ({ label: `${o.name} · ${o.environment}`, value: o.id })),
        ];
    }

    /* ---- Derived display values ---- */

    get providerDisplayName() {
        const map = {
            'force.com': 'force.com',
            'slack-standard': 'Slack Business+',
            'slack-grid': 'Slack Enterprise Grid',
            'spiff': 'Spiff',
        };
        return map[this.productProvider] || this.productProvider || 'force.com';
    }

    get mainTenantStatus() {
        return this.selectedTenantId ? 'Complete' : '';
    }

    get parametersJson() {
        if (!this.selectedTenantId) return '';
        const org = ORGS.find(o => o.id === this.selectedTenantId);
        return org ? `{"ExtTenantId":"${org.orgId}"}` : '';
    }

    get parameterLastModifiedDate() {
        return this.selectedTenantId ? 'Example date' : '';
    }

    get showOrgDetails() {
        return this.productProvider === 'force.com';
    }

    /* ---- Child SKUs ---- */

    get hasChildSkus() {
        return this.technicalSkus && this.technicalSkus.length > 0;
    }

    get childSkuRows() {
        return getChildSkuProviders(this.technicalSkus).map(row => {
            const assignedId = this.childAssignments[row.id] || row.defaultTenantId || '';
            const isDefaulted = !!row.defaultTenantId && row.tenantCount === 1;
            const hasTenantsOnAccount = row.tenantCount > 0;
            const isComplete = !!assignedId;

            const tenantOptions = [
                { label: '— Search Tenants... —', value: '' },
                ...row.tenants,
            ];

            const defaultTenant = row.tenants.find(t => t.value === row.defaultTenantId);

            return {
                id: row.id,
                providerName: row.providerName,
                tenantCountLabel: row.tenantCount === 0
                    ? 'No tenant on account'
                    : row.tenantCount === 1
                        ? '1 provisioned tenant'
                        : `${row.tenantCount} provisioned tenants`,
                isDefaulted,
                hasTenantsOnAccount: !isDefaulted && hasTenantsOnAccount,
                defaultTenantLabel: defaultTenant ? defaultTenant.label : '',
                tenantOptions,
                selectedTenantId: assignedId,
                statusLabel: isComplete ? 'Complete' : 'Incomplete',
                statusClass: isComplete ? 'tcm-status-complete' : 'tcm-status-incomplete',
            };
        });
    }

    /* ---- Handlers ---- */

    handleTenantChange(event) {
        this.selectedTenantId = event.detail.value;
        if (!this.tenantInfoName && this.selectedTenantId) {
            this.tenantInfoName = `${this.providerDisplayName}-001`;
        }
        this.showValidationError = false;
    }

    handleTenantInfoNameChange(event) {
        this.tenantInfoName = event.detail.value;
        this.showValidationError = false;
    }

    handleDescriptionChange(event) {
        this.description = event.detail.value;
    }

    handleOrgIdChange(event) {
        this.orgIdInput = event.detail.value;
        this.showValidationError = false;
    }

    handleInitialAdminChange(event) {
        this.initialAdmin = event.detail.value;
    }

    handleChildTenantChange(event) {
        const rowId = event.currentTarget.dataset.id;
        this.childAssignments = { ...this.childAssignments, [rowId]: event.detail.value };
    }

    handleCreateTenant(event) {
        // Placeholder — in a real implementation this would open a provisioning flow
        const rowId = event.currentTarget.dataset.id;
        // eslint-disable-next-line no-console
        console.log('Create new tenant for child SKU provider:', rowId);
    }

    /* ---- Modal actions ---- */

    handleCancel() {
        this.close(null);
    }

    handleConfirm() {
        if (!this.selectedTenantId || !this.tenantInfoName.trim()) {
            this.showValidationError = true;
            return;
        }
        const org = ORGS.find(o => o.id === this.selectedTenantId);
        this.close({
            tenantId: this.selectedTenantId,
            tenantInfoName: this.tenantInfoName,
            description: this.description,
            orgId: this.orgIdInput,
            initialAdmin: this.initialAdmin,
            childAssignments: this.childAssignments,
            // Legacy fields retained for backward compatibility with existing pages
            mode: 'existing',
            orgDisplayId: org ? org.orgId : '',
            environment: org ? org.environment : '',
            name: org ? org.name : '',
            type: org ? org.type : '',
        });
    }
}
