import { LightningElement, api } from 'lwc';

/**
 * A tab panel. Same registration pattern as lightning-tab: it announces itself to the
 * enclosing c-tabs-badged, which owns the tab bar and shows/hides the panel. Unlike the base
 * component it also carries a badge (count + variant) that the tab bar renders inside the tab.
 * Content is only rendered once the tab has been activated.
 */
export default class TabBadged extends LightningElement {
  _loadContent = false;
  _connected = false;
  _deregister;
  _value;
  _label;
  _badgeCount;
  _badgeVariant;

  connectedCallback() {
    this._connected = true;
    this.dispatchEvent(
      new CustomEvent('privatetabregister', {
        bubbles: true,
        composed: true,
        detail: { setDeRegistrationCallback: (fn) => (this._deregister = fn) }
      })
    );
  }

  disconnectedCallback() {
    this._connected = false;
    if (this._deregister) this._deregister();
  }

  @api get value() {
    return this._value;
  }
  set value(v) {
    this._value = v == null ? v : String(v);
    this._notify();
  }

  @api get label() {
    return this._label;
  }
  set label(v) {
    this._label = v;
    this._notify();
  }

  @api get badgeCount() {
    return this._badgeCount;
  }
  set badgeCount(v) {
    this._badgeCount = v;
    this._notify();
  }

  @api get badgeVariant() {
    return this._badgeVariant;
  }
  set badgeVariant(v) {
    this._badgeVariant = v;
    this._notify();
  }

  @api loadContent() {
    this._loadContent = true;
  }

  get shouldRender() {
    return this._loadContent;
  }

  _notify() {
    if (!this._connected) return;
    this.dispatchEvent(
      new CustomEvent('privatetabdatachange', { bubbles: true, composed: true })
    );
  }
}
