import { render } from 'preact';
import { App } from './app';
import { widgetStyles } from './styles';

const containerId = 'ragchat-widget-container';
if (!document.getElementById(containerId)) {
  const div = document.createElement('div');
  div.id = containerId;
  // Position the container fixed in bottom right
  div.style.position = 'fixed';
  div.style.bottom = '0';
  div.style.right = '0';
  div.style.zIndex = '99999';
  div.style.pointerEvents = 'none';
  document.body.appendChild(div);
  
  const shadow = div.attachShadow({ mode: 'open' });
  
  // Inject styles into shadow DOM
  const style = document.createElement('style');
  style.textContent = widgetStyles;
  shadow.appendChild(style);
  
  const mountPoint = document.createElement('div');
  mountPoint.style.pointerEvents = 'auto';
  shadow.appendChild(mountPoint);
  
  render(<App />, mountPoint);
}
