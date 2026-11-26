import { LightningElement, api, track } from 'lwc';
import { getActiveFlowId } from '../../data/flowConfig/flowConfig';
import { FLOWS, STEP_SUMMARIES } from '../../data/requirementSummaries/requirementSummaries';

const EXPANDED_WIDTH = '248px';
const COLLAPSED_WIDTH = '76px';
const CSS_VAR = '--rn-panel-width';
const ANIM_DURATION_MS = 600;

export default class RequirementNotes extends LightningElement {
    @api currentPage = '';
    @track _isExpanded = true;
    @track _animating = false;
    _animTimer = null;

    connectedCallback() {
        this._applyWidth();
    }

    disconnectedCallback() {
        document.documentElement.style.removeProperty(CSS_VAR);
        if (this._animTimer) clearTimeout(this._animTimer);
    }

    _applyWidth() {
        document.documentElement.style.setProperty(CSS_VAR, this._isExpanded ? EXPANDED_WIDTH : COLLAPSED_WIDTH);
    }

    get isExpanded() {
        return this._isExpanded;
    }

    get currentFlow() {
        const id = getActiveFlowId() || 'version-a';
        return FLOWS[id] || FLOWS['version-a'];
    }

    get currentStep() {
        const page = this.currentPage || '';
        return STEP_SUMMARIES[page] || null;
    }

    get hasRequirements() {
        return this.currentStep && this.currentStep.requirements.length > 0;
    }

    get hasStep() {
        return this.currentStep !== null;
    }

    get panelClass() {
        return `rn-panel${this._isExpanded ? ' rn-panel_expanded' : ' rn-panel_collapsed'}`;
    }

    get illustrationClass() {
        return `rn-illustration${this._animating ? ' rn-illustration_animating' : ''}`;
    }

    get toggleIcon() {
        return this._isExpanded ? 'utility:chevronleft' : 'utility:chevronright';
    }

    get toggleLabel() {
        return this._isExpanded ? 'Collapse panel' : 'Expand panel';
    }

    get illustrationSrc() {
        return `${import.meta.env.BASE_URL}images/nba-illustration.png`;
    }

    handleToggle() {
        this._isExpanded = !this._isExpanded;
        this._applyWidth();
        this._animating = true;
        if (this._animTimer) clearTimeout(this._animTimer);
        this._animTimer = setTimeout(() => {
            this._animating = false;
        }, ANIM_DURATION_MS);
    }
}
