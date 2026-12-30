import { LightningElement } from 'lwc';
import { CATEGORIES, ALERTS } from '../../../data/alerts';

export default class AlertsCard extends LightningElement {
  // Badge count and colour come from the data: orange (warning) when the category has any
  // critical alert, otherwise the default gray.
  get tabs() {
    return CATEGORIES.map((category) => {
      const alerts = ALERTS.filter((a) => a.category === category.value);
      return {
        ...category,
        alerts,
        count: alerts.length,
        badgeVariant: alerts.some((a) => a.severity === 'critical') ? 'warning' : 'default'
      };
    });
  }
}
