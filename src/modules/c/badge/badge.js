import { LightningElement, api } from 'lwc';

export default class Badge extends LightningElement {
  @api label;
  @api variant = 'default'; // 'default' | 'warning'

  get classes() {
    return this.variant === 'warning' ? 'slds-badge slds-theme_warning' : 'slds-badge';
  }
}
