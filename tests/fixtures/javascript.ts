import { createLoadline } from '@shavaizali/top-loader';
import '@shavaizali/top-loader/styles.css';
import { button, wait } from './helpers';

const bar = createLoadline({ color: '#b076ff', className: 'fixture-bar', spinnerClassName: 'fixture-spinner' });

button('Track work', () => { void bar.track(() => wait(300)); });
button('Destroy loader', () => bar.destroy());
