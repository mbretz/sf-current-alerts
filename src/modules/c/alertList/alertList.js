import { LightningElement, api } from 'lwc';

export default class AlertList extends LightningElement {
  _alerts = [];
  _expanded = {}; // id -> boolean. Multi-expand: any number of rows can be open at once.

  @api get alerts() {
    return this._alerts;
  }
  set alerts(value) {
    this._alerts = value || [];
    // Seed open/closed state from the data the first time we see each alert.
    const next = { ...this._expanded };
    this._alerts.forEach((a) => {
      if (!(a.id in next)) next[a.id] = Boolean(a.defaultExpanded);
    });
    this._expanded = next;
  }

  get rows() {
    return this._alerts.map((a) => ({ ...a, expanded: this._expanded[a.id] }));
  }

  handleToggle(event) {
    const id = event.currentTarget.dataset.id;
    this._expanded = { ...this._expanded, [id]: !this._expanded[id] };
  }
}
