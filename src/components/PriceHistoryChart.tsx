'use client';

import { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { formatPrice } from '@/lib/utils';

interface HistoryData {
  historyByStore: {
    store: string;
    storeId: string;
    currentPrice: number;
    history: { date: string; price: number }[];
  }[];
  minPrice: number;
  maxPrice: number;
  periodDays: number;
}

const COLORS = ['#3b82f6', '#ef4444', '#22c55e', '#f59e0b', '#8b5cf6'];

export default function PriceHistoryChart({ productId }: { productId: string }) {
  const [data, setData] = useState<HistoryData | null>(null);
  const [days, setDays] = useState(90);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/products/${productId}/history?days=${days}`)
      .then((r) => r.json())
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [productId, days]);

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-48 mb-4" />
          <div className="h-64 bg-gray-100 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!data || data.historyByStore.length === 0) {
    return null;
  }

  // Merge all histories into chart-friendly format
  const dateMap = new Map<string, Record<string, number>>();
  data.historyByStore.forEach((storeData) => {
    storeData.history.forEach((h) => {
      const existing = dateMap.get(h.date) || { date: h.date };
      existing[storeData.store] = h.price;
      dateMap.set(h.date, existing);
    });
  });

  const chartData = Array.from(dateMap.values()).sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ color: string; name: string; value: number }>; label?: string }) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-3">
        <p className="text-xs text-gray-500 mb-2">
          {label ? new Date(label + 'T12:00:00').toLocaleDateString('pt-BR') : ''}
        </p>
        {payload.map((entry, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-gray-600">{entry.name}:</span>
            <span className="font-semibold text-gray-900">{formatPrice(entry.value)}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">📈 Histórico de Preços</h3>
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {[30, 90, 180].map((d) => (
            <button
              key={d}
              onClick={() => setDays(d)}
              className={`px-3 py-1 text-sm rounded-md transition-colors ${
                days === d
                  ? 'bg-white text-primary-600 font-semibold shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {d}d
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-6 mb-4 text-sm">
        <div className="flex items-center gap-2">
          <span className="text-green-600">▼</span>
          <span className="text-gray-600">Menor: <strong className="text-green-600">{formatPrice(data.minPrice)}</strong></span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-red-500">▲</span>
          <span className="text-gray-600">Maior: <strong className="text-red-500">{formatPrice(data.maxPrice)}</strong></span>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            tickFormatter={(d: string) => {
              const date = new Date(d + 'T12:00:00');
              return `${date.getDate()}/${date.getMonth() + 1}`;
            }}
            interval="preserveStartEnd"
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#94a3b8' }}
            tickFormatter={(v: number) => `R$${(v / 1000).toFixed(1)}k`}
            domain={['auto', 'auto']}
          />
          <Tooltip content={<CustomTooltip />} />
          <Legend />
          {data.historyByStore.map((storeData, i) => (
            <Line
              key={storeData.storeId}
              type="monotone"
              dataKey={storeData.store}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4 }}
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
