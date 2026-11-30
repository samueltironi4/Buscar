export default function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-100 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">💰</span>
            <span className="font-bold text-gray-900">ComparaPreço</span>
          </div>
          <p className="text-sm text-gray-500">
            Compare preços e encontre as melhores ofertas online.
          </p>
          <p className="text-xs text-gray-400">
            © {new Date().getFullYear()} ComparaPreço. Todos os direitos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
