import { LightningElement } from 'lwc';
import { navigate } from '../../../router';
import { setActiveFlowId } from '../../data/flowConfig/flowConfig';
import { clearQuoteData } from '../../data/productStore/productStore';
import { closeQuoteSession } from '../../data/quoteSession/quoteSession';
import { notifyQuoteUpdate } from '../../data/quoteEvents/quoteEvents';
import { FLOWS } from '../../data/flowsConfig/flowsConfig';

const BADGE_CLASS_MAP = {
    live: 'home-flow-card__badge home-flow-card__badge_live',
    'in-progress': 'home-flow-card__badge home-flow-card__badge_in-progress',
    exploration: 'home-flow-card__badge home-flow-card__badge_exploration',
    recommended: 'home-flow-card__badge home-flow-card__badge_recommended',
    warning: 'home-flow-card__badge home-flow-card__badge_warning',
};

export default class Home extends LightningElement {


    get flowCount() {
        return FLOWS.length;
    }

    get flows() {
        return FLOWS.map((flow) => {
            const isRecommended = flow.badgeVariant === 'recommended';
            return {
                ...flow,
                badgeClass: BADGE_CLASS_MAP[flow.badgeVariant] ?? 'home-flow-card__badge',
                stepsWithKey: flow.steps.map((step, i) => ({ step, key: `${flow.id}-${i}` })),
                cardClass: isRecommended
                    ? 'home-flow-card home-flow-card_recommended'
                    : 'home-flow-card',
            };
        });
    }

    get requirementAreas() {
        return [
            { id: 'product-selection', title: 'Product Selection', count: 6, icon: 'utility:product_workspace' },
            { id: 'tenant-management', title: 'Tenant Management', count: 6, icon: 'utility:connected_apps' },
            { id: 'rule-framework', title: 'Rule Framework', count: 6, icon: 'utility:rules' },
            { id: 'asset-rules', title: 'Asset-Aware Rules', count: 4, icon: 'utility:asset_object' },
            { id: 'entitlement', title: 'Entitlement & Usage', count: 4, icon: 'utility:entitlement' },
            { id: 'pricing', title: 'Pricing', count: 9, icon: 'utility:price_book_entries' },
            { id: 'lifecycle', title: 'Lifecycle & Governance', count: 7, icon: 'utility:change_record_type' },
            { id: 'technical-sku', title: 'Technical SKU Mgmt', count: 5, icon: 'utility:settings' },
            { id: 'billing', title: 'Billing Architecture', count: 6, icon: 'utility:bill' },
            { id: 'ux', title: 'UX & Accessibility', count: 5, icon: 'utility:desktop_and_phone' },
        ];
    }

    handleStartFlow(event) {
        const flowId = event.currentTarget.dataset.flowId;
        this._launchFlow(flowId);
    }

    handleStartDefaultFlow() {
        this._launchFlow('version-b');
    }

    handleScrollToFlows() {
        const el = this.template.querySelector('[data-id="flows-section"]');
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    _launchFlow(flowId) {
        const flow = FLOWS.find((f) => f.id === flowId) ?? FLOWS[0];
        setActiveFlowId(flowId);
        clearQuoteData();
        notifyQuoteUpdate();
        closeQuoteSession();
        navigate(flow.entryPath);
    }
}
