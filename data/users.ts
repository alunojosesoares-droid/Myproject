import type { UserRecord } from '../types';

const defaultUsers: UserRecord[] = [
  {
    id: 'mock-user-123',
    firstName: 'Usuário',
    lastName: 'Teste',
    email: 'test@test.com',
    password: 'Password1',
    institution: 'Universidade de São Paulo (USP)',
    primaryRole: 'Doutorando em IA',
    isVerified: true,
    isAnonymous: false,
    photoUrl: undefined,
  }
];

const SESSION_STORAGE_KEY = 'meorienta-mock-users';

// Função para obter usuários, inicializando a partir dos padrões se necessário
const getUsersFromStorage = (): UserRecord[] => {
    try {
        const storedUsers = sessionStorage.getItem(SESSION_STORAGE_KEY);
        if (storedUsers) {
            return JSON.parse(storedUsers);
        }
        // Se não encontrado, inicializa o armazenamento com os padrões
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(defaultUsers));
        return defaultUsers;
    } catch (e) {
        console.error("Falha ao acessar o sessionStorage para usuários de exemplo:", e);
        return defaultUsers; // Retorna os padrões como fallback
    }
};

// Função para salvar usuários no armazenamento
const saveUsersToStorage = (users: UserRecord[]) => {
    try {
        sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(users));
    } catch (e) {
        console.error("Falha ao salvar usuários de exemplo no sessionStorage:", e);
    }
};

// Funções de gerenciamento exportadas
export const getMockUsers = (): UserRecord[] => {
    return getUsersFromStorage();
};

export const addMockUser = (user: UserRecord): void => {
    const users = getUsersFromStorage();
    users.push(user);
    saveUsersToStorage(users);
};

export const updateMockUser = (updatedUser: UserRecord): void => {
    const users = getUsersFromStorage();
    const index = users.findIndex(u => u.id === updatedUser.id);
    if (index !== -1) {
        users[index] = updatedUser;
        saveUsersToStorage(users);
    }
};