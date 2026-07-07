import type { Metadata } from 'next';
import './style.css';

export const metadata: Metadata = {
  title: 'Simulateur budget bébé',
  description: 'Simulation congé maternité, congé supplémentaire de naissance, CAF et épargne nécessaire.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  );
}
