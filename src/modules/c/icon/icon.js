import { LightningElement, api } from 'lwc';

const SPRITES = { utility: 'utility-sprite.svg', action: 'action-sprite.svg' };
const PALETTE_VARIANT = /^(warning|error|success)-(\d+)$/;

export default class Icon extends LightningElement {
  @api category = 'utility';
  @api name;
  @api size = 'x-small';
  // 'default' | 'warning' | ... maps to the stock slds-icon-text-* class.
  // '<color>-<step>' (e.g. 'warning-60') picks an exact step of the SLDS palette through the
  // icon's styling hook, for when a design uses a different step than the stock class.
  @api variant;
  @api alternativeText;

  get href() {
    return `${import.meta.env.BASE_URL}assets/icons/${SPRITES[this.category]}#${this.name}`;
  }

  get _palette() {
    return PALETTE_VARIANT.exec(this.variant || '');
  }

  get classes() {
    const c = ['slds-icon'];
    if (this.size && this.size !== 'medium') c.push(`slds-icon_${this.size}`);
    if (this.category === 'utility' && this.variant && !this._palette) {
      c.push(`slds-icon-text-${this.variant}`);
    }
    return c.join(' ');
  }

  get style() {
    const m = this._palette;
    return m ? `--slds-c-icon-color-foreground: var(--slds-g-color-${m[1]}-base-${m[2]});` : undefined;
  }

  get wrapperClasses() {
    return this.category === 'action'
      ? `slds-icon_container slds-icon-action-${this.name}`
      : 'slds-icon_container';
  }
}
