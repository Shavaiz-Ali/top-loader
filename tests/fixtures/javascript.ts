import { createRoutebar } from '@shavaizali/routebar';
import '@shavaizali/routebar/styles.css';
import { button, wait } from './helpers';

const bar = createRoutebar({ color: '#b076ff' });

button('Track work', () => { void bar.track(() => wait(300)); });
button('Destroy loader', () => bar.destroy());
