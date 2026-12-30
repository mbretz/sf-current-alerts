import '@lwc/synthetic-shadow';
import '@salesforce-ux/design-system/assets/styles/salesforce-lightning-design-system.min.css';
import './styles/app.css';
import { createElement } from 'lwc';
import App from 'c/app';

const app = createElement('c-app', { is: App });
document.getElementById('app').appendChild(app);
