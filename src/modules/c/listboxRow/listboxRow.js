import { LightningElement, api } from 'lwc';

/**
 * Listbox row with an optional expandable section: a hybrid of the SLDS Listbox "row" and the
 * Expandable Section. A row with no description is a plain row; one with a description gets a
 * chevron toggle and reveals the description when expanded.
 */
export default class ListboxRow extends LightningElement {
  @api label;
  @api severity = 'info'; // 'critical' | 'info'
  @api description;
  @api expanded = false;

  get isExpandable() {
    return Boolean(this.description);
  }

  get isCritical() {
    return this.severity === 'critical';
  }

  get iconName() {
    return this.isCritical ? 'alert' : 'info_alt';
  }

  get iconVariant() {
    // Figma binds the critical icon to Icon/Warning (#DD7A01), which is SLDS warning palette step 60.
    return this.isCritical ? 'warning-60' : 'default';
  }

  get chevronName() {
    return this.expanded ? 'chevrondown' : 'chevronright';
  }

  get labelClass() {
    return this.isCritical ? 'slds-text-title_bold' : '';
  }

  get ariaExpanded() {
    return this.expanded ? 'true' : 'false';
  }

  get hintText() {
    return this.expanded ? 'Collapse to hide details' : 'Expand to read more';
  }

  get showDescription() {
    return this.isExpandable && this.expanded;
  }

  handleToggle() {
    this.dispatchEvent(new CustomEvent('toggle'));
  }
}
