import LightningModal from 'lightning/modal';
import { api, track } from 'lwc';
import { ORGS } from 'data/tenantStore';

export default class TenantConfigModal extends LightningModal {
    /** Product name shown in the notification context line. */
    @api productName = 'Sales Cloud - Core Edition (NBA Commercial Offering)';

    /**
     * Pre-load a previously confirmed assignment.
     * Shape: { mode: 'existing'|'new', orgId, ... }
     */
    @api initialAssignment = null;

    /**
     * When set to 'new', skips the mode radio and opens straight to the
     * net-new form. Used by the "+" quick-add button on product rows.
     */
    @api initialMode = null;

    @api productProvider = 'force.com';

    /** Short description shown below the notification banner. */
    @api modalDescription = '';

    @track selectedMode = null;
    @track selectedOrgId = null;
    @track orgSearchTerm = '';
    @track envFilterValue = 'all';
    @track showValidationError = false;
    @track downgradeAcknowledged = false;

    // Net-new provider selection (chosen by user inside the modal)
    @track netNewProviderType = '';

    // Net-new form fields
    @track netNewOrgId = '';
    @track netNewCustomerEmail = '';
    @track netNewOrgName = '';
    @track netNewAdminEmail = '';
    @track netNewAdminFirstName = '';
    @track netNewAdminLastName = '';
    @track netNewRegion = '';
    @track netNewObAccountId = '';

    connectedCallback() {
        if (this.initialAssignment) {
            this.selectedMode = this.initialAssignment.mode || null;
            this.selectedOrgId = this.initialAssignment.orgId || null;
            const currentOrg = ORGS.find(o => o.id === this.initialAssignment.orgId);
            if (currentOrg) this.envFilterValue = currentOrg.provider;
            if (this.initialAssignment.mode === 'new') {
                this.netNewProviderType = this.initialAssignment.providerType || '';
                this.netNewOrgId = this.initialAssignment.orgId || '';
                this.netNewCustomerEmail = this.initialAssignment.customerEmail || '';
                this.netNewOrgName = this.initialAssignment.name || '';
                this.netNewAdminEmail = this.initialAssignment.adminEmail || '';
                this.netNewAdminFirstName = this.initialAssignment.adminFirstName || '';
                this.netNewAdminLastName = this.initialAssignment.adminLastName || '';
                this.netNewRegion = this.initialAssignment.region || '';
                this.netNewObAccountId = this.initialAssignment.obAccountId || '';
            }
        }
        if (this.initialMode && !this.selectedMode) {
            this.selectedMode = this.initialMode;
        }
    }

    /* ---- Static option lists ---- */

    get assignmentOptions() {
        return [
            { label: 'Assign to existing org', value: 'existing' },
            { label: 'Provision net-new', value: 'new' },
        ];
    }

    get envFilterOptions() {
        return [
            { label: 'All Environments', value: 'all' },
            { label: 'Force.com', value: 'force.com' },
            { label: 'Slack', value: 'slack' },
        ];
    }

    get regionOptions() {
        return [
            { label: 'US', value: 'US' },
            { label: 'EU', value: 'EU' },
        ];
    }

    get netNewProviderOptions() {
        return [
            { label: '— Select environment type —', value: '' },
            { label: 'Force.com', value: 'force.com' },
            { label: 'Slack Business+', value: 'slack-standard' },
            { label: 'Slack Enterprise Grid', value: 'slack-grid' },
            { label: 'Spiff', value: 'spiff' },
            { label: 'Other', value: 'other' },
        ];
    }

    /* ---- Derived state ---- */

    get isEditing() {
        return !!(this.initialAssignment);
    }

    get notificationText() {
        return this.isEditing
            ? `Edit tenant configuration for ${this.productName}`
            : `Add tenant on ${this.productName}`;
    }

    get showGuidance() {
        return !this.selectedMode;
    }

    get showExistingOrg() {
        return this.selectedMode === 'existing';
    }

    get showNetNew() {
        return this.selectedMode === 'new';
    }

    get showNetNewProviderFields() {
        return this.showNetNew && !!this.netNewProviderType;
    }

    get showNetNewForceCom() {
        return this.showNetNewProviderFields && this.netNewProviderType === 'force.com';
    }

    get showNetNewSlackStandard() {
        return this.showNetNewProviderFields && this.netNewProviderType === 'slack-standard';
    }

    get showNetNewSlackGrid() {
        return this.showNetNewProviderFields && this.netNewProviderType === 'slack-grid';
    }

    get showNetNewSpiff() {
        return this.showNetNewProviderFields && this.netNewProviderType === 'spiff';
    }

    get showNetNewOther() {
        return this.showNetNewProviderFields && !['force.com', 'slack-standard', 'slack-grid', 'spiff'].includes(this.netNewProviderType);
    }

    get netNewSubdomain() {
        if (!this.netNewOrgName) return '';
        return this.netNewOrgName
            .toLowerCase()
            .replace(/[^a-z0-9]/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '');
    }

    get selectedOrg() {
        if (!this.selectedOrgId) return null;
        return ORGS.find(o => o.id === this.selectedOrgId) || null;
    }

    get showSlackDowngradeWarning() {
        const selected = this.selectedOrg;
        if (!selected || selected.provider !== 'slack') return false;
        if (!this.initialAssignment || !this.initialAssignment.orgId) return false;
        const initialOrg = ORGS.find(o => o.id === this.initialAssignment.orgId);
        if (!initialOrg) return false;
        return initialOrg.slackTierRank > selected.slackTierRank;
    }

    get filteredOrgs() {
        const term = this.orgSearchTerm ? this.orgSearchTerm.toLowerCase() : '';
        return ORGS
            .filter(o => {
                if (this.envFilterValue !== 'all' && o.provider !== this.envFilterValue) return false;
                if (!term) return true;
                return (
                    o.orgId.toLowerCase().includes(term) ||
                    o.name.toLowerCase().includes(term) ||
                    o.environment.toLowerCase().includes(term)
                );
            })
            .map(o => ({
                ...o,
                isSelected: o.id === this.selectedOrgId,
                rowClass: `slds-hint-parent tcm-org-row${o.id === this.selectedOrgId ? ' tcm-org-row_selected slds-is-selected' : ''}`,
                checkboxLabel: `Select ${o.name} org ${o.orgId}`,
            }));
    }

    get isValidSelection() {
        if (!this.selectedMode) return false;
        if (this.selectedMode === 'existing') {
            if (!this.selectedOrgId) return false;
            if (this.showSlackDowngradeWarning && !this.downgradeAcknowledged) return false;
            return true;
        }
        // 'new' — must pick a provider type first
        if (!this.netNewProviderType) return false;
        switch (this.netNewProviderType) {
            case 'force.com':
                return !!this.netNewOrgId.trim();
            case 'slack-standard':
                return !!(this.netNewCustomerEmail.trim() && this.netNewOrgName.trim());
            case 'slack-grid':
                return !!(this.netNewCustomerEmail.trim() && this.netNewOrgName.trim());
            case 'spiff':
                return !!(
                    this.netNewOrgName.trim() &&
                    this.netNewAdminEmail.trim() &&
                    this.netNewAdminFirstName.trim() &&
                    this.netNewAdminLastName.trim() &&
                    this.netNewRegion
                );
            default:
                return !!(this.netNewRegion && (this.netNewObAccountId.trim() || this.netNewAdminEmail.trim()));
        }
    }

    /* ---- Existing-org event handlers ---- */

    handleModeChange(event) {
        this.selectedMode = event.detail.value;
        this.showValidationError = false;
        this.downgradeAcknowledged = false;
        if (this.selectedMode !== 'existing') this.selectedOrgId = null;
        if (this.selectedMode !== 'new') this.netNewProviderType = '';
    }

    handleNetNewProviderChange(event) {
        this.netNewProviderType = event.detail.value;
        this.netNewOrgId = '';
        this.netNewCustomerEmail = '';
        this.netNewOrgName = '';
        this.netNewAdminEmail = '';
        this.netNewAdminFirstName = '';
        this.netNewAdminLastName = '';
        this.netNewRegion = '';
        this.netNewObAccountId = '';
        this.showValidationError = false;
    }

    handleOrgSearch(event) {
        this.orgSearchTerm = event.detail.value;
    }

    handleEnvFilterChange(event) {
        this.envFilterValue = event.detail.value;
    }

    handleOrgRowClick(event) {
        const orgId = event.currentTarget.dataset.id;
        this.selectedOrgId = this.selectedOrgId === orgId ? null : orgId;
        this.showValidationError = false;
        this.downgradeAcknowledged = false;
    }

    handleOrgCheck(event) {
        const orgId = event.currentTarget.dataset.id;
        this.selectedOrgId = event.detail.checked ? orgId : null;
        this.showValidationError = false;
        this.downgradeAcknowledged = false;
        event.stopPropagation();
    }

    handleDowngradeAcknowledge(event) {
        this.downgradeAcknowledged = event.detail.checked;
    }

    /* ---- Net-new form event handlers ---- */

    handleNetNewOrgIdChange(event) {
        this.netNewOrgId = event.detail.value;
        this.showValidationError = false;
    }

    handleNetNewEmailChange(event) {
        this.netNewCustomerEmail = event.detail.value;
        this.showValidationError = false;
    }

    handleNetNewOrgNameChange(event) {
        this.netNewOrgName = event.detail.value;
        this.showValidationError = false;
    }

    handleNetNewAdminEmailChange(event) {
        this.netNewAdminEmail = event.detail.value;
        this.showValidationError = false;
    }

    handleNetNewFirstNameChange(event) {
        this.netNewAdminFirstName = event.detail.value;
        this.showValidationError = false;
    }

    handleNetNewLastNameChange(event) {
        this.netNewAdminLastName = event.detail.value;
        this.showValidationError = false;
    }

    handleNetNewRegionChange(event) {
        this.netNewRegion = event.detail.value;
        this.showValidationError = false;
    }

    handleNetNewObAccountIdChange(event) {
        this.netNewObAccountId = event.detail.value;
        this.showValidationError = false;
    }

    /* ---- Modal actions ---- */

    handleCancel() {
        this.close(null);
    }

    handleConfirm() {
        if (!this.isValidSelection) {
            this.showValidationError = true;
            return;
        }
        if (this.selectedMode === 'existing') {
            const org = ORGS.find(o => o.id === this.selectedOrgId);
            this.close({
                mode: 'existing',
                orgId: this.selectedOrgId,
                orgDisplayId: org ? org.orgId : '',
                environment: org ? org.environment : '',
                name: org ? org.name : '',
                type: org ? org.type : '',
            });
            return;
        }
        // net-new
        this.close({
            mode: 'new',
            providerType: this.netNewProviderType,
            orgId: this.netNewOrgId || this.netNewSubdomain || 'net-new',
            orgDisplayId: this.netNewOrgId || this.netNewSubdomain || 'Net New',
            environment: this._netNewEnvironmentLabel(),
            name: this.netNewOrgName || this.netNewOrgId || 'New Org',
            type: 'Net New',
            customerEmail: this.netNewCustomerEmail,
            adminEmail: this.netNewAdminEmail,
            adminFirstName: this.netNewAdminFirstName,
            adminLastName: this.netNewAdminLastName,
            region: this.netNewRegion,
            obAccountId: this.netNewObAccountId,
        });
    }

    _netNewEnvironmentLabel() {
        switch (this.netNewProviderType) {
            case 'force.com':      return `Force.com Org · ${this.netNewOrgId}`;
            case 'slack-standard': return `Slack — ${this.netNewOrgName}`;
            case 'slack-grid':     return `Slack Enterprise Grid — ${this.netNewOrgName}`;
            case 'spiff':          return `Spiff — ${this.netNewOrgName}`;
            default:               return `Net New — ${this.netNewOrgName || this.netNewObAccountId}`;
        }
    }
}
