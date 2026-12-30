import { LightningElement, api } from 'lwc';

// SLDS Card header blueprint: icon + title on the left, optional actions slot on the right.
export default class CardHeader extends LightningElement {
  @api heading;
  @api iconCategory = 'action';
  @api iconName;
}
