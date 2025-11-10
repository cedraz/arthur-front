// src/pages/FindPersonPage.tsx
import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { getToken } from '../services/auth';
import { useAuth } from '../hooks/useAuth';

interface Person {
  id: number;
  name: string;
  email: string;
}

export default function FindPersonPage(): React.JSX.Element {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Person[]>([]);
  const { loading, setLoading } = useAuth();

  const handleSearch = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!query.trim()) {
      toast.warning('Digite um nome ou e-mail para buscar.');
      return;
    }

    const token = getToken();
    if (!token) {
      toast.error('Usuário não autenticado. Faça login novamente.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/find-person?query=${encodeURIComponent(query)}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Erro ao buscar pessoa.');
      }

      if (!Array.isArray(data) || data.length === 0) {
        toast.info('Nenhum resultado encontrado.');
        setResults([]);
        return;
      }

      setResults(data);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido ao buscar pessoa.';
      console.error('Erro na busca:', errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center bg-gray-100 px-4 py-8">
      <div className="w-full max-w-2xl bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">Buscar Pessoa</h2>

        <form onSubmit={handleSearch} className="flex gap-2 mb-6">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Digite nome ou e-mail..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={loading}
            className={`px-4 py-2 text-white font-semibold rounded-md transition-colors ${
              loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {loading ? 'Buscando...' : 'Buscar'}
          </button>
        </form>

        {results.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full border border-gray-200 text-sm text-gray-700">
              <thead className="bg-gray-100 border-b">
                <tr>
                  <th className="text-left p-2">ID</th>
                  <th className="text-left p-2">Nome</th>
                  <th className="text-left p-2">Email</th>
                </tr>
              </thead>
              <tbody>
                {results.map((person) => (
                  <tr key={person.id} className="border-b hover:bg-gray-50">
                    <td className="p-2">{person.id}</td>
                    <td className="p-2">{person.name}</td>
                    <td className="p-2">{person.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {results.length === 0 && !loading && (
          <p className="text-center text-gray-500">Nenhum resultado exibido ainda.</p>
        )}
      </div>
    </div>
  );
}
