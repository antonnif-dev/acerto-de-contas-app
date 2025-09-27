import { Feather } from '@expo/vector-icons';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { useFocusEffect } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import * as DocumentPicker from 'expo-document-picker';
import { useCallback, useContext, useLayoutEffect, useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Switch, Text, TextInput, TouchableOpacity, View } from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';
import { AuthContext } from '../contexts/AuthContext';
import { ThemeContext } from '../contexts/ThemeContext';
import { getTables, updateTables } from '../services/StorageService';
import { formatCurrency } from '../utils/formatters';
import ActiveItemsScreen from './tabs/ActiveItemsScreen';
import HistoryItemsScreen from './tabs/HistoryItemsScreen';

const Tab = createMaterialTopTabNavigator();

const TableDetailScreen = ({ route, navigation }) => {
  const { theme } = useContext(ThemeContext);
  const { tableName, tableId } = route.params;
  const { user } = useContext(AuthContext);
  const [allItems, setAllItems] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [description, setDescription] = useState('');
  const [value, setValue] = useState('');
  const [isDebt, setIsDebt] = useState(true);
  const [attachments, setAttachments] = useState([]);
  const [dueDate, setDueDate] = useState(null);
  const [isDatePickerVisible, setDatePickerVisibility] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({ title: tableName });
  }, [navigation, tableName]);

  const loadItems = useCallback(async () => {
    if (user?.username && tableId) {
      const allTables = await getTables(user.username);
      const currentTable = allTables.find(t => t.id === tableId);
      setAllItems(currentTable ? currentTable.items : []);
    }
  }, [user, tableId]);

  useFocusEffect(useCallback(() => { loadItems(); }, [loadItems]));

  const handleUpdateAndSave = async (updatedItems) => {
    const allTables = await getTables(user.username);
    const tableIndex = allTables.findIndex(t => t.id === tableId);
    if (tableIndex > -1) {
      allTables[tableIndex].items = updatedItems;
      await updateTables(user.username, allTables);
      setAllItems(updatedItems);
    }
  };

  const handleSettleItem = (itemId) => {
    Alert.alert("Quitar Item", "Tem certeza de que deseja mover este item para o histórico?", [
      { text: "Cancelar" },
      {
        text: "Quitar", onPress: () => {
          const updatedItems = allItems.map(item =>
            item.id === itemId ? { ...item, settled: true, settledAt: new Date().toISOString() } : item
          );
          handleUpdateAndSave(updatedItems);
        }
      },
    ]);
  };

  const handleDeleteItem = (itemId) => {
    Alert.alert("Apagar Item", "Esta ação é permanente. Deseja mesmo apagar este item?", [
      { text: "Cancelar" },
      {
        text: "Apagar", style: "destructive", onPress: () => {
          const updatedItems = allItems.filter(item => item.id !== itemId);
          handleUpdateAndSave(updatedItems);
        }
      },
    ]);
  };

  const openModalToAdd = () => {
    setEditingItem(null);
    setDescription('');
    setValue('');
    setIsDebt(true);
    setAttachments([]);
    setDueDate(null);
    setModalVisible(true);
  };

  const openModalToEdit = (item) => {
    setEditingItem(item);
    setDescription(item.description);
    setValue(item.value.toString().replace('.', ','));
    setIsDebt(item.type === 'debt');
    setAttachments(item.attachments || []);
    setDueDate(item.dueDate || null);
    setModalVisible(true);
  };

  const closeModal = () => {
    setModalVisible(false);
    setEditingItem(null);
  };

  const pickAttachment = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['image/*', 'application/pdf'],
        multiple: true,
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets?.length > 0) {
        const selected = result.assets.map(file => ({
          uri: file.uri,
          name: file.name,
          mimeType: file.mimeType,
        }));
        setAttachments(selected);
      }
    } catch {
      Alert.alert('Erro', 'Não foi possível selecionar o(s) arquivo(s).');
    }
  };

  const showDatePicker = () => setDatePickerVisibility(true);
  const hideDatePicker = () => setDatePickerVisibility(false);
  const handleConfirmDate = (date) => {
    setDueDate(date.toISOString());
    hideDatePicker();
  };

  const handleSaveItem = async () => {
    if (!description.trim() || !value.trim()) {
      Alert.alert("Erro", "Descrição e Valor são obrigatórios.");
      return;
    }

    const numericValue = parseFloat(value.replace(',', '.'));
    if (isNaN(numericValue) || numericValue <= 0) {
      Alert.alert("Erro", "Valor inválido.");
      return;
    }

    let updatedItems;

    if (editingItem) {
      updatedItems = allItems.map(item =>
        item.id === editingItem.id
          ? {
              ...item,
              description,
              value: numericValue,
              type: isDebt ? 'debt' : 'credit',
              attachments,
              dueDate,
            }
          : item
      );
    } else {
      const newItem = {
        id: Date.now().toString(),
        description,
        value: numericValue,
        type: isDebt ? 'debt' : 'credit',
        createdAt: new Date().toISOString(),
        settled: false,
        attachments,
        dueDate,
      };
      updatedItems = [...allItems, newItem];
    }

    await handleUpdateAndSave(updatedItems);
    closeModal();
  };

  const { activeItems, historyItems, total } = useMemo(() => {
    const active = allItems.filter(item => !item.settled);
    const history = allItems.filter(item => item.settled).sort((a, b) => new Date(b.settledAt) - new Date(a.settledAt));
    const currentTotal = active.reduce((sum, item) => (item.type === 'debt' ? sum - item.value : sum + item.value), 0);
    return { activeItems: active, historyItems: history, total: currentTotal };
  }, [allItems]);

  return (
    <View style={{ flex: 1, backgroundColor: theme.backgroundColor }}>
      <Tab.Navigator
        screenOptions={{
          tabBarActiveTintColor: '#007BFF',
          tabBarInactiveTintColor: 'gray',
          tabBarIndicatorStyle: { backgroundColor: '#007BFF' },
          tabBarLabelStyle: { fontWeight: 'bold' },
        }}
      >
        <Tab.Screen name="Ativos">
          {() => <ActiveItemsScreen items={activeItems} onEdit={openModalToEdit} onSettle={handleSettleItem} onDelete={handleDeleteItem} />}
        </Tab.Screen>
        <Tab.Screen name="Histórico">
          {() => <HistoryItemsScreen items={historyItems} onDelete={handleDeleteItem} />}
        </Tab.Screen>
      </Tab.Navigator>

      <BlurView intensity={90} tint="light" style={styles.totalContainer}>
        <Text style={styles.totalLabel}>Balanço Atual:</Text>
        <Text style={[styles.totalValue, { color: total >= 0 ? '#28a745' : '#dc3545' }]}>
          {formatCurrency(total)}
        </Text>
      </BlurView>

      <TouchableOpacity style={styles.fab} onPress={openModalToAdd}>
        <Feather name="plus" size={30} color="#fff" />
      </TouchableOpacity>

      <Modal animationType="slide" transparent={true} visible={modalVisible} onRequestClose={closeModal}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={styles.modalContainer}>
          <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>{editingItem ? 'Editar Item' : 'Adicionar Item'}</Text>

              <TextInput style={styles.input} placeholder="Descrição" value={description} onChangeText={setDescription} />
              <TextInput style={styles.input} placeholder="Valor" keyboardType="numeric" value={value} onChangeText={setValue} />

              <View style={styles.switchContainer}>
                <Text style={[styles.switchLabel, !isDebt && styles.activeSwitch]}>Cobrança</Text>
                <Switch
                  trackColor={{ false: "#d9534f", true: "#5cb85c" }}
                  thumbColor={"#f4f3f4"}
                  onValueChange={() => setIsDebt(p => !p)}
                  value={!isDebt}
                />
                <Text style={[styles.switchLabel, isDebt && styles.activeSwitch]}>Dívida</Text>
              </View>

              <TouchableOpacity style={styles.attachmentButton} onPress={pickAttachment}>
                <Feather name="paperclip" size={18} color="#007BFF" />
                <Text style={styles.attachmentText}>
                  {attachments?.length > 0 ? `${attachments.length} arquivo(s)` : 'Anexar imagem ou PDF'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.attachmentButton} onPress={showDatePicker}>
                <Feather name="calendar" size={18} color="#007BFF" />
                <Text style={styles.attachmentText}>
                  {dueDate ? new Date(dueDate).toLocaleDateString() : 'Definir prazo'}
                </Text>
              </TouchableOpacity>

              <DateTimePickerModal
                isVisible={isDatePickerVisible}
                mode="date"
                onConfirm={handleConfirmDate}
                onCancel={hideDatePicker}
              />

              <View style={styles.modalButtonContainer}>
                <TouchableOpacity style={[styles.modalButton, { backgroundColor: '#6c757d' }]} onPress={closeModal}>
                  <Text style={styles.buttonText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.modalButton, { backgroundColor: '#007BFF' }]} onPress={handleSaveItem}>
                  <Text style={styles.buttonText}>{editingItem ? 'Salvar' : 'Adicionar'}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  totalContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 15,
    paddingBottom: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(0,0,0,0.1)',
  },
  totalLabel: { fontSize: 16, fontWeight: '600', color: '#333' },
  totalValue: { fontSize: 20, fontWeight: 'bold' },
  fab: {
    position: 'absolute',
    right: 30,
    bottom: 90,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007BFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalView: {
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    elevation: 5,
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20 },
  input: {
    width: '100%',
    height: 50,
    backgroundColor: '#f1f1f1',
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  switchLabel: { fontSize: 16, marginHorizontal: 10, color: '#aaa' },
  activeSwitch: { color: '#000', fontWeight: 'bold' },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 5,
  },
  buttonText: { color: 'white', fontWeight: 'bold' },
  attachmentButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E8F0FE',
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 15,
    width: '100%',
    marginBottom: 15,
  },
  attachmentText: {
    fontSize: 16,
    marginLeft: 10,
    color: '#007BFF',
  },
});

export default TableDetailScreen;
