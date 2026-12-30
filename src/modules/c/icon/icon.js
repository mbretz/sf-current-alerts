import { LightningElement, api } from 'lwc';

const SPRITES = { utility: 'utility-sprite.svg', action: 'action-sprite.svg' };

export default class Icon extends LightningElement {
  @api category = 'utility';
  @api name;
  @api size = 'x-small';
  @api variant; // e.g. 'warning', 'default'; maps to slds-icon-text-*
  @api alternativeText;

  get href() {
    return `${import.meta.env.BASE_URL}assets/icons/${SPRITES[this.category]}#${this.name}`;
  }

  get classes() {
    const c = ['slds-icon'];
    if (this.size && this.size !== 'medium') c.push(`slds-icon_${this.size}`);
    if (this.category === 'utility' && this.variant) c.push(`slds-icon-text-${this.variant}`);
    return c.join(' ');
  }

  get wrapperClasses() {
    return this.category === 'action'
      ? `slds-icon_container slds-icon-action-${this.name}`
      : 'slds-icon_container';
  }
}
