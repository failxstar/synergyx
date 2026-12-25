import { prerender } from 'react-dom/static';
import { StaticRouter } from 'react-router';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';
export { SITE_CONFIG as site } from './config/site';
export { serviceGuides } from './config/serviceGuides';
export { browserTools as tools } from './config/tools';
export { PORTFOLIO as portfolio } from './config/portfolio';

export async function loadSearch() {
  return (await import('./components/system/CommandPalette')).searchPalette;
}

export async function render(path: string) {
  const { prelude } = await prerender(
    <ThemeProvider>
      <StaticRouter location={path}>
        <App />
      </StaticRouter>
    </ThemeProvider>,
    {
      // Static HTML must include large Suspense boundaries without a JS reveal script.
      progressiveChunkSize: Infinity,
      onError(error) {
        throw error;
      },
    }
  );
  return new Response(prelude).text();
}
