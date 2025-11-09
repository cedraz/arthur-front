import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { useAuth } from '../hooks/useAuth';
import { getToken } from '../services/auth';
// Importe o serviço de CRUD (Criação, Leitura, Atualização, Deleção)
// import * as crudService from '../services/crudService'; // Crie este arquivo

const API_URL = import.meta.env.VITE_API_URL;

// Função genérica para chamada autenticada
async function authenticatedFetch(endpoint, options = {}) {
    const token = getToken();
    if (!token) {
        throw new Error("Token não encontrado. Faça login novamente.");
    }

    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`, // Seu backend LoginJWT espera 'Bearer <token>'
        },
        ...options,
    };

    const response = await fetch(`${API_URL}${endpoint}`, defaultOptions);

    if (response.status === 401 || response.status === 403) {
        // Token inválido/expirado/não autorizado
        throw new Error("Sessão expirada. Faça login novamente.");
    }

    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.message || 'Erro na requisição.');
    }
    return data;
}


export default function DashboardPage() {
    const { handleLogout } = useAuth();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    // --- Exemplo de Busca (GET) com Token ---
    const fetchItems = async () => {
        try {
            setLoading(true);
            // Substitua '/items' pelo endpoint de busca da sua API (ex: GET /user/items)
            const data = await authenticatedFetch('/user/items', { method: 'GET' });
            setItems(data);
            toast.success("Items carregados com sucesso!");
        } catch (error) {
            console.error('Erro ao buscar items:', error);
            toast.error(error.message);
            if (error.message.includes("expirada") || error.message.includes("Token")) {
                // Se o erro for de autenticação, força o logout
                handleLogout();
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchItems();
    }, []);

    // --- Função de Logout ---
    const handleLogoutClick = () => {
        handleLogout();
        toast.info("Você foi desconectado.");
    };

    // Implementar aqui: Criação (POST), Edição (PUT), Deleção (DELETE) com `authenticatedFetch`
    // ...

    return (
        <div className="dashboard-container">
            <h2>Área Logada (Dashboard)</h2>
            <p>Bem-vindo! Você está autenticado com sucesso.</p>

            <button onClick={handleLogoutClick}>Sair (Logout)</button>

            <h3>Seus Items</h3>
            {loading ? <p>Carregando items...</p> : (
                <ul>
                    {items.map(item => (
                        <li key={item.id}>{item.name}</li> // Adapte para os campos do seu item
                    ))}
                </ul>
            )}

            {/* Adicione aqui os formulários e botões para Criar, Editar e Deletar Items */}
        </div>
    );
}