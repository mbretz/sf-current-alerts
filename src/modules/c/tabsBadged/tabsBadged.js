import { LightningElement, api, track } from 'lwc';

let uid = 0;

/**
 * Tabset (SLDS "Tabs" default variant) whose tabs can carry a badge. Mirrors lightning-tabset:
 * slotted <c-tab-badged> children register themselves, this component renders the tab bar from
 * their data and toggles which panel is visible.
 */
export default class TabsBadged extends LightningElement {
  @api tablistLabel = 'Tabs';

  @track _headers = [];
  _active;
  _tabs = {};
  _rendered = false;

  @api get activeTabValue() {
    return this._active;
  }
  set activeTabValue(value) {
    const v = value == null ? undefined : String(value);
    if (v === this._active) return;
    if (this._tabs[v]) {
      this._select(v);
    } else {
      this._active = v; // applied when that tab registers
    }
  }

  connectedCallback() {
    this.addEventListener('privatetabregister', this.handleRegister);
    this.addEventListener('privatetabdatachange', this.handleDataChange);
  }

  disconnectedCallback() {
    this.removeEventListener('privatetabregister', this.handleRegister);
    this.removeEventListener('privatetabdatachange', this.handleDataChange);
  }

  renderedCallback() {
    // If no (valid) active tab was requested, fall back to the first one.
    if (!this._rendered) {
      this._rendered = true;
      if ((!this._active || !this._tabs[this._active]) && this._headers.length) {
        this._select(this._headers[0].value);
      }
    }
  }

  get headers() {
    return this._headers;
  }

  handleRegister = (event) => {
    event.stopPropagation();
    const tab = event.target;
    const domId = tab.id || `c-tab-${++uid}`;
    if (!tab.value) tab.value = domId;
    const value = tab.value;

    tab.setAttribute('id', domId);
    tab.setAttribute('role', 'tabpanel');
    tab.setAttribute('aria-label', tab.label || '');
    tab.classList.add('slds-tabs_default__content', 'slds-hide');
    this._tabs[value] = tab;

    event.detail.setDeRegistrationCallback(() => {
      delete this._tabs[value];
      this._headers = this._headers.filter((h) => h.value !== value);
      if (this._active === value && this._headers.length) this._select(this._headers[0].value);
    });

    this._rebuildHeaders();
    if (this._active === value) this._select(value);
  };

  handleDataChange = (event) => {
    event.stopPropagation();
    const tab = event.target;
    tab.setAttribute('aria-label', tab.label || '');
    // `value` may have changed; re-key from the elements themselves.
    this._tabs = Object.fromEntries(
      Object.values(this._tabs).map((t) => [t.value, t])
    );
    this._rebuildHeaders();
  };

  handleSelect(event) {
    event.stopPropagation();
    this._select(event.detail.value);
    this.dispatchEvent(new CustomEvent('select', { detail: { value: this._active } }));
  }

  _rebuildHeaders() {
    // Keep header order identical to DOM order of the slotted tabs.
    const ordered = Array.from(this.querySelectorAll('[role="tabpanel"]'));
    this._headers = ordered.map((tab) => ({
      value: tab.value,
      label: tab.label,
      domId: tab.id,
      badgeCount: tab.badgeCount,
      badgeVariant: tab.badgeVariant
    }));
  }

  _select(value) {
    const tab = this._tabs[value];
    if (!tab) return;
    const previous = this._tabs[this._active];
    if (previous && previous !== tab) {
      previous.classList.add('slds-hide');
      previous.classList.remove('slds-show');
    }
    this._active = value;
    tab.classList.add('slds-show');
    tab.classList.remove('slds-hide');
    tab.loadContent();
  }
}
