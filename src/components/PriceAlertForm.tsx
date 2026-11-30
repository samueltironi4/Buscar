'use client';

import { useState } from 'react';

export default function PriceAlertForm({ productId, currentPrice }: { productId: string; currentPrice: number }) {
  const [email, setEmail] = useState('');
  const [targetPrice, setTargetPrice] = useState(Math.floor(currentPrice * 0.9).toString());
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');

    try {
      const res = await fetch('/api/alerts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId, userEmail: email, targetPrice: parseFloat(targetPrice) }),
      });

      const data = await res.json();

      if (res.ok) {
        setStatus('success');
        setMessage(data.message || 'Alerta criado com sucesso!');
        setEmail('');
      } else {
        setStatus('error');
        setMessage(data.error || 'Erro ao criar alerta');
      }
    } catch {
      setStatus('error');
      setMessage('Erro de conexão. Tente novamente.');
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-1">🔔 Alerta de Preço</h3>
      <p className="text-sm text-gray-500 mb-4">
        Receba uma notificação quando o preço cair para o valor desejado.
      </p>

      {status === 'success' ? (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
          <p className="text-green-700 font-medium">✅ {message}</p>
          <button
            onClick={() => setStatus('idle')}
            className="mt-2 text-sm text-green-600 hover:text-green-700 underline"
          >
            Criar outro alerta
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Seu e-mail</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 focus:ring-1 focus:ring-primary-200"
            />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Preço desejado (R$)</label>
            <input
              type="number"
              required
              step="0.01"
              min="1"
              value={targetPrice}
              onChange={(e) => setTargetPrice(e.target.value)}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 focus:ring-1 focus:ring-primary-200"
            />
          </div>

          {status === 'error' && (
            <p className="text-sm text-red-500">{message}</p>
          )}

          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white font-semibold py-2.5 rounded-xl transition-colors"
          >
            {status === 'loading' ? 'Criando...' : 'Criar Alerta de Preço'}
          </button>
        </form>
      )}
    </div>
  );
}
