import { LightningElement, api, track } from 'lwc';

const DEFAULT_PAGE_SIZE = 10;

export default class QuoteProductCatalog extends LightningElement {
    _items = [];

    @api set items(val) {
        this._items = val || [];
        this._currentPage = 1;
    }
    get items() {
        return this._items;
    }

    @api catalogCount = '';
    @api categoryOptions = [];
    @api pageSizeOptions = [];
    @api searchValue = '';
    @api categoryValue = 'all';
    @api compact = false;

    @track _currentPage = 1;
    @track _pageSize = DEFAULT_PAGE_SIZE;
    @track _activePopoverId = null;
    _hideTimer = null;

    disconnectedCallback() {
        clearTimeout(this._hideTimer);
    }

    get panelClass() {
        return this.compact ? 'qpc-panel qpc-panel_compact' : 'qpc-panel';
    }

    get totalPages() {
        return Math.max(1, Math.ceil(this._items.length / this._pageSize));
    }

    get paginatedItems() {
        const start = (this._currentPage - 1) * this._pageSize;
        return this._items.slice(start, start + this._pageSize);
    }

    get enrichedItems() {
        const TYPE_LABELS = { parent: 'Commercial', bundled: 'Bundle', alacarte: 'A la Carte' };
        return this.paginatedItems.map(item => ({
            ...item,
            rowClass: `slds-hint-parent qpc-row${item.isSelected ? ' qpc-row_selected slds-is-selected' : ''}`,
            ariaSelected: item.isSelected ? 'true' : 'false',
            typeLabel: TYPE_LABELS[item.type] || '',
            typeBadgeClass: `qpc-type-badge qpc-type-badge_${item.type || 'default'}`,
            showAdded: item.isSelected,
        }));
    }

    get isFirstPage() {
        return this._currentPage === 1;
    }

    get isLastPage() {
        return this._currentPage >= this.totalPages;
    }

    get pageLabel() {
        return String(this._currentPage);
    }

    get totalPagesLabel() {
        return `of ${this.totalPages}`;
    }

    get pageSizeValue() {
        return String(this._pageSize);
    }

    get showPopover() {
        return this._activePopoverId != null;
    }

    get activeSkus() {
        if (!this._activePopoverId) return [];
        const item = this._items.find(i => i.id === this._activePopoverId);
        return item && Array.isArray(item.technicalSkus) ? item.technicalSkus : [];
    }

    get activeHasSkus() {
        return this.activeSkus.length > 0;
    }

    handleCategoryChange(event) {
        this.dispatchEvent(new CustomEvent('categorychange', { detail: { value: event.detail.value } }));
    }

    handleSearchChange(event) {
        this.dispatchEvent(new CustomEvent('searchchange', { detail: { value: event.detail.value } }));
    }

    handleProductSelect(event) {
        const id = event.currentTarget.dataset.id;
        this.dispatchEvent(new CustomEvent('productselect', { detail: { id } }));
    }

    handleCatalogKeydown(event) {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            this.handleProductSelect(event);
        }
    }

    handleFirstPage() {
        this._currentPage = 1;
    }

    handlePrevPage() {
        if (this._currentPage > 1) this._currentPage -= 1;
    }

    handleNextPage() {
        if (this._currentPage < this.totalPages) this._currentPage += 1;
    }

    handleLastPage() {
        this._currentPage = this.totalPages;
    }

    handlePageSizeChange(event) {
        this._pageSize = Number(event.detail.value);
        this._currentPage = 1;
    }

    handleNameEnter(event) {
        clearTimeout(this._hideTimer);
        const id = event.currentTarget.dataset.id;
        const rect = event.currentTarget.getBoundingClientRect();
        this.template.host.style.setProperty('--qpc-popover-top', `${Math.round(rect.bottom) + 4}px`);
        this.template.host.style.setProperty('--qpc-popover-left', `${Math.round(rect.left)}px`);
        this._activePopoverId = id;
    }

    handleNameLeave() {
        this._hideTimer = setTimeout(() => {
            this._activePopoverId = null;
        }, 150);
    }

    handlePopoverEnter() {
        clearTimeout(this._hideTimer);
    }

    handlePopoverLeave() {
        this._activePopoverId = null;
    }
}
