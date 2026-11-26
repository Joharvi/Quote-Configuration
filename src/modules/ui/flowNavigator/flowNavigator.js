import { LightningElement, track } from 'lwc';
import { navigate } from '../../../router';
import { getActiveFlowId, setActiveFlowId } from '../../data/flowConfig/flowConfig';
import { clearQuoteData } from '../../data/productStore/productStore';
import { closeQuoteSession } from '../../data/quoteSession/quoteSession';
import { notifyQuoteUpdate } from '../../data/quoteEvents/quoteEvents';

const BAR_HEIGHT = 48;

const FLOWS = [
    {
        id: 'version-a',
        label: 'Version A',
        subtitle: 'Tenant & fulfillment configuration in product selection step',
        entryPath: '/opportunities',
    },
    {
        id: 'version-b',
        label: 'Version B',
        subtitle: 'Tenant Configuration as a dedicated step after product selection',
        entryPath: '/opportunities',
    },
    {
        id: 'version-c',
        label: 'Version C',
        subtitle: 'Products auto-assign default org; inline tenant editing with Slack downgrade warning',
        entryPath: '/opportunities',
    },
    {
        id: 'version-d',
        label: 'Version D',
        subtitle: 'Dropdown action menu per product row — clearer labels for new users',
        entryPath: '/opportunities',
    },
];

export default class FlowNavigator extends LightningElement {
    @track isExpanded = false;
    @track _activeFlowId = getActiveFlowId();

    connectedCallback() {
        document.documentElement.style.setProperty('--fn-bar-height', `${BAR_HEIGHT}px`);
    }

    disconnectedCallback() {
        document.documentElement.style.removeProperty('--fn-bar-height');
    }

    get flows() {
        return FLOWS.map((f) => ({
            ...f,
            itemClass: `fn__flow-item${f.id === this._activeFlowId ? ' fn__flow-item_active' : ''}`,
        }));
    }

    get activeFlow() {
        return FLOWS.find((f) => f.id === this._activeFlowId) ?? FLOWS[0];
    }

    get panelClass() {
        return `fn__panel${this.isExpanded ? ' fn__panel_open' : ''}`;
    }

    get isExpandedStr() {
        return this.isExpanded ? 'true' : 'false';
    }

    handleToggle() {
        this.isExpanded = !this.isExpanded;
    }

    handleFlowSelect(event) {
        const id = event.currentTarget.dataset.id;
        const flow = FLOWS.find((f) => f.id === id);
        if (!flow) return;
        this._activeFlowId = id;
        setActiveFlowId(id);
        this.isExpanded = false;
        clearQuoteData();
        notifyQuoteUpdate();
        closeQuoteSession();
        navigate(flow.entryPath);
    }

    handleFlowKeydown(event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            this.handleFlowSelect(event);
        }
    }
}
