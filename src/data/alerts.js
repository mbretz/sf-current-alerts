// Mock data. Branch reproduces the Figma exactly (3 critical + 3 non-critical, 6 total).
// A tab's badge count and colour are derived from this data (orange if any alert is critical).

const DETAIL =
  'This is extra detail about the alert printed directly in component that can be up to 250 characters and potentially wrap lines';

export const CATEGORIES = [
  { value: 'account', label: 'Account' },
  { value: 'branch', label: 'Branch' },
  { value: 'contact', label: 'Contact' },
  { value: 'department', label: 'Department' }
];

export const ALERTS = [
  // Branch
  { id: 'b1', category: 'branch', severity: 'critical', title: 'This is a very important alert' },
  { id: 'b2', category: 'branch', severity: 'critical', title: 'This is a very important alert', description: DETAIL },
  { id: 'b3', category: 'branch', severity: 'critical', title: 'This is a very important alert', description: DETAIL, defaultExpanded: true },
  { id: 'b4', category: 'branch', severity: 'info', title: 'This is a non-critical alert', description: DETAIL },
  { id: 'b5', category: 'branch', severity: 'info', title: 'This is a non-critical alert' },
  { id: 'b6', category: 'branch', severity: 'info', title: 'This is a non-critical alert', description: DETAIL, defaultExpanded: true },
  // Account (no critical alerts, so gray badge)
  { id: 'a1', category: 'account', severity: 'info', title: 'Account review is due next month', description: DETAIL },
  { id: 'a2', category: 'account', severity: 'info', title: 'Primary contact recently changed' },
  // Contact (no critical alerts, so gray badge)
  { id: 'c1', category: 'contact', severity: 'info', title: 'Preferred contact method not set', description: DETAIL },
  { id: 'c2', category: 'contact', severity: 'info', title: 'Mailing address was updated' },
  // Department (one critical alert, so orange badge)
  { id: 'd1', category: 'department', severity: 'critical', title: 'Budget threshold exceeded', description: DETAIL },
  { id: 'd2', category: 'department', severity: 'info', title: 'Headcount change pending approval' }
];
