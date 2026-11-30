import Link from 'next/link';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-lg border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl">💰</span>
            <span className="text-xl font-bold bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
              ComparaPreço
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-6">
            <Link href="/busca" className="text-sm text-gray-600 hover:text-primary-600 transition-colors">
              Buscar
            </Link>
            <Link href="/busca?category=Smartphones" className="text-sm text-gray-600 hover:text-primary-600 transition-colors">
              Smartphones
            </Link>
            <Link href="/busca?category=Notebooks" className="text-sm text-gray-600 hover:text-primary-600 transition-colors">
              Notebooks
            </Link>
            <Link href="/busca?category=TVs" className="text-sm text-gray-600 hover:text-primary-600 transition-colors">
              TVs
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
