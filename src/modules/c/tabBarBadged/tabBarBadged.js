import { LightningElement, api } from 'lwc';

const MORE = '__more__';

/**
 * Tab bar (SLDS tabs_default__nav) with a badge rendered inside each tab link.
 *
 * Like lightning-tab-bar it collapses tabs that don't fit into a "More" tab with a dropdown
 * menu. The selected tab always stays in the bar (choosing an overflowed tab swaps it in), and
 * the badge travels with the tab into the menu. Roving tabindex, arrow/Home/End navigation.
 *
 * Overflow works in two passes: render every tab, measure, then hide the ones that don't fit.
 * The second render happens before the browser paints, so nothing flickers.
 */
export default class TabBarBadged extends LightningElement {
  @api tabHeaders = [];
  @api selectedValue;
  @api tablistLabel = 'Tabs';

  _measuring = true; // true = render all tabs so they can be measured
  _hidden = []; // values of tabs currently collapsed into "More"
  _menuOpen = false;
  _signature = null; // what the current overflow layout was computed for
  _lastWidth = 0;
  _resizeObserver;
  _focusSelectedAfterRender = false;
  _focusMenuItemAfterRender = false;
  _insideClick = false;

  // --- view model ---------------------------------------------------------------------------

  get _selected() {
    return this.selectedValue ?? (this.tabHeaders[0] && this.tabHeaders[0].value);
  }

  get _visibleHeaders() {
    return this._measuring
      ? this.tabHeaders
      : this.tabHeaders.filter((h) => !this._hidden.includes(h.value));
  }

  get tabs() {
    const selected = this._selected;
    return this._visibleHeaders.map((h) => {
      const isSelected = h.value === selected;
      return {
        ...h,
        itemClass: isSelected
          ? 'slds-tabs_default__item slds-no-flex slds-is-active'
          : 'slds-tabs_default__item slds-no-flex',
        ariaSelected: isSelected ? 'true' : 'false',
        tabIndex: isSelected ? '0' : '-1',
        showBadge: h.badgeCount !== undefined && h.badgeCount !== null
      };
    });
  }

  get overflowTabs() {
    if (this._measuring) return [];
    return this.tabHeaders
      .filter((h) => this._hidden.includes(h.value))
      .map((h) => ({
        ...h,
        showBadge: h.badgeCount !== undefined && h.badgeCount !== null
      }));
  }

  get hasOverflow() {
    return !this._measuring && this._hidden.length > 0;
  }

  // The "More" tab is always in the layout so it can be measured; it is only visible when needed.
  get overflowStyle() {
    return this.hasOverflow ? '' : 'visibility: hidden;';
  }

  get triggerClass() {
    return this._menuOpen
      ? 'slds-dropdown-trigger slds-dropdown-trigger_click slds-is-open'
      : 'slds-dropdown-trigger slds-dropdown-trigger_click';
  }

  get menuExpanded() {
    return this._menuOpen ? 'true' : 'false';
  }

  // --- lifecycle ----------------------------------------------------------------------------

  renderedCallback() {
    if (!this._resizeObserver) this._observeResize();

    if (this._measuring) {
      this._computeOverflow();
    } else if (this._currentSignature() !== this._signature) {
      this._measuring = true; // data or selection changed: re-measure
    }

    if (this._focusSelectedAfterRender) {
      const link = this.template.querySelector('a[role="tab"][aria-selected="true"]');
      if (link) {
        this._focusSelectedAfterRender = false;
        link.focus();
      }
    }
    if (this._focusMenuItemAfterRender && this._menuOpen) {
      this._focusMenuItemAfterRender = false;
      const item = this.template.querySelector('a[role="menuitem"]');
      if (item) item.focus();
    }
  }

  disconnectedCallback() {
    if (this._resizeObserver) this._resizeObserver.disconnect();
    this._resizeObserver = undefined;
    document.removeEventListener('click', this._handleDocumentClick);
  }

  // --- overflow -----------------------------------------------------------------------------

  _currentSignature() {
    return JSON.stringify([
      this.tabHeaders.map((h) => [h.value, h.label, h.badgeCount]),
      this._selected
    ]);
  }

  _observeResize() {
    const list = this.template.querySelector('ul[role="tablist"]');
    if (!list || typeof ResizeObserver === 'undefined') return;
    this._resizeObserver = new ResizeObserver(() => {
      const width = list.getBoundingClientRect().width;
      if (Math.abs(width - this._lastWidth) < 1 || this._measuring) return;
      this._lastWidth = width;
      this._measuring = true;
    });
    this._resizeObserver.observe(list);
  }

  _outerWidth(el) {
    const style = getComputedStyle(el);
    return el.getBoundingClientRect().width + parseFloat(style.marginLeft) + parseFloat(style.marginRight);
  }

  _computeOverflow() {
    const list = this.template.querySelector('ul[role="tablist"]');
    const moreItem = this.template.querySelector('li[data-overflow]');
    const items = this.template.querySelectorAll('li[data-tab]');
    if (!list || !moreItem) return;

    const containerWidth = list.getBoundingClientRect().width;
    this._lastWidth = containerWidth;

    const widths = {};
    items.forEach((li) => {
      widths[li.dataset.value] = this._outerWidth(li);
    });
    const values = this.tabHeaders.map((h) => h.value);

    this._hidden = this._pickOverflow(
      values,
      widths,
      this._selected,
      containerWidth,
      this._outerWidth(moreItem)
    );
    this._signature = this._currentSignature();
    this._measuring = false;
    if (!this._hidden.length) this._menuOpen = false;
  }

  /** Everything fits -> nothing hidden. Otherwise keep the selected tab, then as many tabs as fit, in order. */
  _pickOverflow(values, widths, selected, containerWidth, moreWidth) {
    const total = values.reduce((sum, v) => sum + (widths[v] || 0), 0);
    if (total <= containerWidth) return [];

    const keep = new Set();
    let budget = containerWidth - moreWidth;
    if (selected && widths[selected] !== undefined) {
      keep.add(selected);
      budget -= widths[selected];
    }
    for (const v of values) {
      if (keep.has(v)) continue;
      if (widths[v] > budget) break;
      keep.add(v);
      budget -= widths[v];
    }
    return values.filter((v) => !keep.has(v));
  }

  // --- tab interactions ---------------------------------------------------------------------

  handleClick(event) {
    event.preventDefault();
    this._menuOpen = false;
    this._select(event.currentTarget.dataset.value);
  }

  handleKeyDown(event) {
    if (event.target.matches && event.target.matches('a[role="menuitem"]')) {
      this._handleMenuKeyDown(event);
      return;
    }

    const visible = this._visibleHeaders.map((h) => h.value);
    const stops = this.hasOverflow ? [...visible, MORE] : visible;
    const onMore = event.target.matches && event.target.matches('button[data-more]');

    if (onMore && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault();
      this._openMenu(true);
      return;
    }

    const current = onMore ? stops.length - 1 : stops.indexOf(this._selected);
    let next;
    switch (event.key) {
      case 'ArrowRight':
        next = (current + 1) % stops.length;
        break;
      case 'ArrowLeft':
        next = (current - 1 + stops.length) % stops.length;
        break;
      case 'Home':
        next = 0;
        break;
      case 'End':
        next = stops.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();

    if (stops[next] === MORE) {
      this._menuOpen = false;
      this.template.querySelector('button[data-more]').focus();
    } else if (stops[next] === this._selected) {
      // Already selected (e.g. ArrowLeft from "More"): nothing re-renders, so focus it directly.
      this._menuOpen = false;
      const link = this.template.querySelector('a[role="tab"][aria-selected="true"]');
      if (link) link.focus();
    } else {
      this._menuOpen = false;
      this._focusSelectedAfterRender = true;
      this._select(stops[next]);
    }
  }

  // --- "More" menu --------------------------------------------------------------------------

  toggleMenu() {
    if (this._menuOpen) {
      this._closeMenu();
    } else {
      this._openMenu(false);
    }
  }

  _openMenu(focusFirstItem) {
    this._menuOpen = true;
    this._focusMenuItemAfterRender = focusFirstItem;
    // Close when the user clicks anywhere outside the tab bar.
    document.addEventListener('click', this._handleDocumentClick);
  }

  _closeMenu(returnFocus = false) {
    this._menuOpen = false;
    document.removeEventListener('click', this._handleDocumentClick);
    if (returnFocus) {
      const button = this.template.querySelector('button[data-more]');
      if (button) button.focus();
    }
  }

  // Clicks inside the bar set this flag first (see handleInsideClick); anything else closes the menu.
  // (event.target is retargeted by synthetic shadow, so a flag is more reliable than contains().)
  _handleDocumentClick = () => {
    if (this._insideClick) {
      this._insideClick = false;
      return;
    }
    this._closeMenu();
  };

  handleInsideClick() {
    this._insideClick = this._menuOpen;
  }

  _handleMenuKeyDown(event) {
    const items = Array.from(this.template.querySelectorAll('a[role="menuitem"]'));
    const index = items.indexOf(event.target);
    switch (event.key) {
      case 'ArrowDown':
        items[(index + 1) % items.length].focus();
        break;
      case 'ArrowUp':
        items[(index - 1 + items.length) % items.length].focus();
        break;
      case 'Home':
        items[0].focus();
        break;
      case 'End':
        items[items.length - 1].focus();
        break;
      case 'Escape':
        this._closeMenu(true);
        break;
      case 'Tab':
        this._closeMenu();
        return; // let focus move on naturally
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  handleMenuItemClick(event) {
    event.preventDefault();
    const value = event.currentTarget.dataset.value;
    this._closeMenu();
    this._focusSelectedAfterRender = true;
    this._select(value);
  }

  _select(value) {
    this.dispatchEvent(new CustomEvent('select', { detail: { value } }));
  }
}
