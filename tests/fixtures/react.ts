import { createElement as h } from 'react';
import { createRoot } from 'react-dom/client';
import TopLoader, { LoaderProvider, useLoader } from '@shavaizali/top-loader/react';
import '@shavaizali/top-loader/styles.css';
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
  h(LoaderProvider, { children: [h(TopLoader, { key: 'bar', className: 'fixture-bar', spinnerClassName: 'fixture-spinner' }), h(Task, { key: 'task' })] }),
);
