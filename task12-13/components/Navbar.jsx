'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Navbar() {
    const pathname = usePathname();

    return (
        <nav className="nav">
            <Link href="/" className={pathname === '/' ? 'active' : ''}>
                Список
            </Link>
            <Link href="/add" className={pathname === '/add' ? 'active' : ''}>
                Добавить
            </Link>
            <Link href="/categories" className={pathname === '/categories' ? 'active' : ''}>
                Категории
            </Link>
        </nav>
    );
}