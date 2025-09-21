import type { Metadata } from 'next';
import './globals.css';
import Providers from './providers';

export const metadata: Metadata = {
  title: 'Samastock V2',
  description: 'Gestion de stock & production – Samalife',
  manifest: '/manifest.json'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <header style={{padding:'10px', borderBottom:'1px solid #eee', display:'flex', gap:12, alignItems:'center'}}>
          <strong>Samastock V2</strong>
          <nav style={{display:'flex', gap:12}}>
            <a href="/products">Produits</a>
            <a href="/recipes">Recettes</a>
            <a href="/stock">Stock</a>
            <a href="/receptions">Réceptions</a>
                      <a href="/issues">Bons de sortie</a>
          </nav>
          <span style={{marginLeft:'auto'}} id="onlineBadge"></span>
        </header>
        <main style={{padding:'16px'}}><Providers>{children}</Providers></main>
        <script dangerouslySetInnerHTML={{__html:`
          if ('serviceWorker' in navigator) {
            navigator.serviceWorker.register('/sw.js').catch(()=>{});
          }
          const badge = document.getElementById('onlineBadge');
          function update(){ badge.textContent = navigator.onLine ? 'En ligne' : 'Hors ligne'; }
          window.addEventListener('online', update);
          window.addEventListener('offline', update);
          update();
        `}}/>
      </body>
    </html>
  );
}