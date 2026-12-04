import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import TopLoader, { LoaderProvider, useLoader } from '@shavaizali/routebar/react';
import '@shavaizali/routebar/styles.css';
import { wait } from './helpers';

function Task() {
  const { startLoader, stopLoader } = useLoader();
  return h('button', { onClick: async () => {
    startLoader();
    try {
      await wait(300);
    } finally {
      stopLoader();
    }
  } }, 'Run React task');
}

createRoot(document.querySelector('#fixture')!).render(
  h(LoaderProvider, { children: [h(TopLoader, { key: 'bar' }), h(Task, { key: 'task' })] }),
);
