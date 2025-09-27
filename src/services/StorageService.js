import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';

const USERS_KEY = 'app_users';
const SESSION_KEY = 'app_session';
const TABLES_KEY_PREFIX = 'user_tables_';

const getTablesKey = (username) => `${TABLES_KEY_PREFIX}${username}`;

export const getTables = async (username) => {
  if (!username) return [];
  try {
    const key = getTablesKey(username);
    const storedTables = await AsyncStorage.getItem(key);
    return storedTables ? JSON.parse(storedTables) : [];
  } catch (error) { console.error("Erro ao carregar tabelas:", error); return []; }
};

export const updateTables = async (username, updatedTables) => {
  if (!username) return false;
  try {
    const key = getTablesKey(username);
    await AsyncStorage.setItem(key, JSON.stringify(updatedTables));
    return true;
  } catch (error) { console.error("Erro ao atualizar tabelas:", error); return false; }
};

export const addTable = async (username, newTable) => {
  if (!username) return false;
  try {
    const tables = await getTables(username);
    const nameExists = tables.some(table => table.name.toLowerCase() === newTable.name.toLowerCase());
    if (nameExists) { Alert.alert("Erro", "Já existe uma tabela com este nome."); return false; }
    tables.push(newTable);
    await updateTables(username, tables);
    return true;
  } catch (error) { console.error("Erro ao adicionar tabela:", error); return false; }
};

export const renameTable = async (username, tableId, newName) => {
  if (!username || !newName.trim()) return false;
  try {
    const tables = await getTables(username);
    const nameExists = tables.some(table => table.id !== tableId && table.name.toLowerCase() === newName.toLowerCase());
    if (nameExists) { Alert.alert("Erro", "Já existe uma tabela com este nome."); return false; }
    const tableIndex = tables.findIndex(table => table.id === tableId);
    if (tableIndex > -1) {
      tables[tableIndex].name = newName.trim();
      await updateTables(username, tables);
      return true;
    }
    return false;
  } catch (error) { console.error("Erro ao renomear tabela:", error); return false; }
};

export const deleteTable = async (username, tableId) => {
  if (!username) return false;
  try {
    const tables = await getTables(username);
    const updatedTables = tables.filter(table => table.id !== tableId);
    await updateTables(username, updatedTables);
    return true;
  } catch (error) { console.error("Erro ao apagar tabela:", error); return false; }
};

export const updateTableIcon = async (username, tableId, iconUri) => {
  if (!username) return false;
  try {
    const tables = await getTables(username);
    const tableIndex = tables.findIndex(table => table.id === tableId);
    if (tableIndex > -1) {
      tables[tableIndex].icon = iconUri;
      await updateTables(username, tables);
      return true;
    }
    return false;
  } catch (error) { console.error("Erro ao atualizar ícone da tabela:", error); return false; }
};

export const saveUser = async (newUser) => { try { const storedUsers = await AsyncStorage.getItem(USERS_KEY); const users = storedUsers ? JSON.parse(storedUsers) : []; const userExists = users.some(user => user.username === newUser.username); if (userExists) { return false; } users.push(newUser); await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users)); return true; } catch (error) { console.error("Erro ao salvar usuário:", error); return false; } };
export const verifyUser = async (username, password) => { try { const storedUsers = await AsyncStorage.getItem(USERS_KEY); if (!storedUsers) return null; const users = JSON.parse(storedUsers); const foundUser = users.find(user => user.username === username && user.password === password); return foundUser || null; } catch (error) { console.error("Erro ao verificar usuário:", error); return null; } };
export const saveSession = async (user) => { try { await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(user)); } catch (error) { console.error("Erro ao salvar sessão:", error); } };
export const loadSession = async () => { try { const sessionData = await AsyncStorage.getItem(SESSION_KEY); return sessionData ? JSON.parse(sessionData) : null; } catch (error) { console.error("Erro ao carregar sessão:", error); return null; } };
export const clearSession = async () => { try { await AsyncStorage.removeItem(SESSION_KEY); } catch (error) { console.error("Erro ao limpar sessão:", error); } };
