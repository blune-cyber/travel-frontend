import { mockEnabled } from '@/services/config';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './styles/global.css';
import { App } from './App';

const client = new QueryClient({ defaultOptions: { queries: { staleTime: 60000, retry: 1 } } });
const container = document.getElementById('root');
if (!container) throw new Error('Missing application root');
const root = createRoot(container);
async function start() {
  if (mockEnabled) {
    const { worker } = await import('./mocks/browser');
    await worker.start({ onUnhandledRequest: 'bypass', quiet: true });
  }
  root.render(
    <StrictMode>
      <QueryClientProvider client={client}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </QueryClientProvider>
    </StrictMode>,
  );
}
void start().catch(() =>
  root.render(
    <main role="alert">
      Couldn’t start Waylune. Check that service workers are enabled.{' '}
      <button onClick={() => location.reload()}>Retry</button>
    </main>,
  ),
);
