import '@fontsource-variable/bricolage-grotesque';
import './globals.css';

export const metadata = {
  title: 'Caixinha',
  description: 'Finanças do casal',
  appleWebApp: { capable: true, title: 'Caixinha', statusBarStyle: 'black' },
  icons: { icon: '/icon-192.png', apple: '/apple-touch-icon.png' },
};
export const viewport = { themeColor: '#0b0a0f', width: 'device-width', initialScale: 1, viewportFit: 'cover' };

export default function RootLayout({ children }) {
  return (<html lang="pt-BR"><body>{children}</body></html>);
}
