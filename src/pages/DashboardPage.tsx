// src/pages/DashboardPage.tsx
import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../hooks/useAuth';
import { getToken } from '../services/auth';
import { Item } from '../types';

const API_URL = import.meta.env.VITE_API_URL;

// Função genérica para chamada autenticada
async function authenticatedFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const token = getToken();
    if (!token) {
        throw new Error("Token não encontrado. Faça login novamente.");
    }

    const defaultOptions: RequestInit = {
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
        },
        ...options,
    };

    // Mesclando headers corretamente
    defaultOptions.headers = {
        ...defaultOptions.headers,
        ...options.headers,
    } as HeadersInit;


    const response = await fetch(`${API_URL}${endpoint}`, defaultOptions);

    if (response.status === 401 || response.status === 403) {
        throw new Error("Sessão expirada. Faça login novamente.");
    }

    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.message || 'Erro na requisição.');
    }
    return data as T;
}


export default function DashboardPage(): JSX.Element {
    const { handleLogout } = useAuth();
    const [items, setItems] = useState<Item[]>([]); // Tipado como Item[]
    const [loading, setLoading] = useState<boolean>(true);

    const fetchItems = async () => {
        try {
            setLoading(true);
            // Tipamos a resposta da função genérica para ser um Item[]
            const data = await authenticatedFetch<Item[]>('/user/items', { method: 'GET' }); 
            setItems(data);
            toast.success("Items carregados com sucesso!");
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Erro desconhecido.';
            console.error('Erro ao buscar items:', errorMessage);
            toast.error(errorMessage);
            
            if (errorMessage.includes("expirada") || errorMessage.includes("Token")) {
                handleLogout(); // Redireciona para o login
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchItems();
    }, []);

    const handleLogoutClick = () => {
        handleLogout();
        toast.info("Você foi desconectado.");
    };

    return (
        <div className="dashboard-container">
            <h2>Área Logada (Dashboard)</h2>
            <p>Bem-vindo! Você está autenticado.</p>

            <button onClick={handleLogoutClick}>Sair (Logout)</button>

            <h3>Seus Items</h3>
            {loading ? <p>Carregando items...</p> : (
                <ul>
                    {items.length === 0 ? <p>Nenhum item encontrado.</p> :
                        items.map(item => (
                            // Utilize a tipagem de Item para acessar as propriedades
                            <li key={item.id}>{item.title} - {item.description}</li> 
                        ))
                    }
                </ul>
            )}
            {/* Implemente aqui os formulários e funções para o CRUD completo (POST, PUT, DELETE) */}
        </div>
    );
}