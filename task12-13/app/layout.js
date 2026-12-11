import Navbar from '../components/Navbar';
import './globals.css';

export const metadata = {
    title: 'Zen-Money',
    description: 'Учёт финансов на Next.js',
};

const FLOATING_EMOJIS = ['₿', '🚀', '💰', '📈', '💳', '💎', '🪐', '💸'];

export default function RootLayout({ children }) {
    return (
        <html lang="ru">
            <body>
                <div className="floating-bg">
                    {FLOATING_EMOJIS.map((emoji, i) => (
                        <span key={i} className="floating-icon">{emoji}</span>
                    ))}
                </div>

                <div className="app">
                    <header className="header">
                        <h1>Zen-Money 💾</h1>
                        <Navbar /> {/* <--- Используем наш компонент */}
                    </header>
                    <main className="main-content">
                        {children}
                    </main>
                </div>
            </body>
        </html>
    );
}