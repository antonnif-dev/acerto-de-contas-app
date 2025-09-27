import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useIsFocused } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { useCallback, useContext, useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import TableCard from '../components/TableCard';
import { AuthContext } from '../contexts/AuthContext';
import { ThemeContext } from '../contexts/ThemeContext';
import {
  addTable,
  deleteTable,
  getTables,
  renameTable,
  updateTableIcon
} from '../services/StorageService';

const THEME_COLORS = [
  { name: 'Padrão', color: '#ADD8E6' },
  { name: 'Verde', color: '#90EE90' },
  { name: 'Salmão', color: '#FA8072' },
  { name: 'Lavanda', color: '#E6E6FA' },
  { name: 'Cinza', color: '#D3D3D3' }
];

const DashboardScreen = ({ navigation }) => {
  const { theme, changeTheme } = useContext(ThemeContext);
  const { user, logout } = useContext(AuthContext);
  const [tables, setTables] = useState([]);
  const isFocused = useIsFocused();
  const [addModalVisible, setAddModalVisible] = useState(false);
  const [tableNameToAdd, setTableNameToAdd] = useState('');
  const [renameModalVisible, setRenameModalVisible] = useState(false);
  const [tableToRename, setTableToRename] = useState(null);
  const [newTableName, setNewTableName] = useState('');
  const [themeModalVisible, setThemeModalVisible] = useState(false);

  const loadUserTables = useCallback(async () => {
    if (user?.username) {
      const userTables = await getTables(user.username);
      setTables(userTables);
    }
  }, [user]);

  useEffect(() => {
    if (isFocused) {
      loadUserTables();
    }
  }, [isFocused, loadUserTables]);

  const handleAddTable = async () => {
    if (tableNameToAdd.trim() === '') {
      Alert.alert('Erro', 'O nome da tabela não pode ser vazio.');
      return;
    }
    const newTable = {
      id: Date.now().toString(),
      name: tableNameToAdd,
      icon: null,
      items: []
    };
    const success = await addTable(user.username, newTable);
    if (success) {
      setTableNameToAdd('');
      setAddModalVisible(false);
      loadUserTables();
    }
  };

  const openRenameModal = (table) => {
    setTableToRename(table);
    setNewTableName(table.name);
    setRenameModalVisible(true);
  };

  const handleRenameTable = async () => {
    if (!tableToRename || !newTableName.trim()) {
      Alert.alert('Erro', 'O nome não pode ser vazio.');
      return;
    }
    const success = await renameTable(user.username, tableToRename.id, newTableName);
    if (success) {
      setRenameModalVisible(false);
      loadUserTables();
    }
  };

  const handleDeleteTable = (table) => {
    Alert.alert(
      `Apagar "${table.name}"`,
      "Deseja mesmo apagar esta tabela permanentemente?",
      [
        { text: "Cancelar" },
        {
          text: "Apagar",
          style: "destructive",
          onPress: async () => {
            const success = await deleteTable(user.username, table.id);
            if (success) {
              loadUserTables();
            }
          }
        }
      ]
    );
  };

  const handleThemeChange = (color) => {
    changeTheme(color);
    setThemeModalVisible(false);
  };

  const handleIconChange = async (tableId) => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permissão necessária', 'Precisamos de acesso à sua galeria para escolher um ícone.');
      return;
    }

    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5
    });

    if (!result.canceled) {
      const success = await updateTableIcon(user.username, tableId, result.assets[0].uri);
      if (success) {
        loadUserTables();
      } else {
        Alert.alert('Erro', 'Não foi possível salvar o novo ícone.');
      }
    }
  };

  return (
    <>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <SafeAreaView style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={logout}>
            <Feather name="log-out" size={24} color="#333" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Minhas Dívidas</Text>
          <View style={styles.headerIcons}>
            <TouchableOpacity onPress={() => navigation.navigate('MonthlyReport')} style={{ marginRight: 20 }}>
              <Feather name="bar-chart-2" size={24} color="#333" />
            </TouchableOpacity>
            {/*<TouchableOpacity onPress={() => navigation.navigate('Report')} style={{ marginRight: 20 }}>
              <Feather name="pie-chart" size={24} color="#333" />
            </TouchableOpacity>*/}
            <TouchableOpacity onPress={() => setThemeModalVisible(true)}>
              <MaterialCommunityIcons name="palette" size={24} color="#333" />
            </TouchableOpacity>
          </View>
        </View>

        <FlatList
          data={tables}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TableCard
              table={item}
              onAccess={() => navigation.navigate('TableDetail', { tableId: item.id, tableName: item.name })}
              onLongPress={() => handleDeleteTable(item)}
              onRename={() => openRenameModal(item)}
              onChangeIcon={() => handleIconChange(item.id)}
            />
          )}
          contentContainerStyle={styles.listContainer}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Nenhuma tabela encontrada.</Text>
            </View>
          }
        />

        <TouchableOpacity style={styles.fab} onPress={() => setAddModalVisible(true)}>
          <Feather name="plus" size={30} color="#fff" />
        </TouchableOpacity>

        <Modal animationType="slide" transparent={true} visible={addModalVisible} onRequestClose={() => setAddModalVisible(false)}>
          <View style={styles.modalContainer}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Nova Tabela</Text>
              <TextInput
                style={styles.input}
                placeholder="Nome da Tabela"
                value={tableNameToAdd}
                onChangeText={setTableNameToAdd}
              />
              <View style={styles.modalButtonContainer}>
                <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setAddModalVisible(false)}>
                  <Text style={styles.buttonText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.modalButton, styles.actionButton]} onPress={handleAddTable}>
                  <Text style={styles.buttonText}>Adicionar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal animationType="slide" transparent={true} visible={renameModalVisible} onRequestClose={() => setRenameModalVisible(false)}>
          <View style={styles.modalContainer}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Renomear Tabela</Text>
              <TextInput
                style={styles.input}
                placeholder="Novo nome da tabela"
                value={newTableName}
                onChangeText={setNewTableName}
              />
              <View style={styles.modalButtonContainer}>
                <TouchableOpacity style={[styles.modalButton, styles.cancelButton]} onPress={() => setRenameModalVisible(false)}>
                  <Text style={styles.buttonText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={[styles.modalButton, styles.actionButton]} onPress={handleRenameTable}>
                  <Text style={styles.buttonText}>Salvar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        <Modal animationType="fade" transparent={true} visible={themeModalVisible} onRequestClose={() => setThemeModalVisible(false)}>
          <TouchableOpacity style={styles.modalContainer} activeOpacity={1} onPressOut={() => setThemeModalVisible(false)}>
            <View style={styles.modalView}>
              <Text style={styles.modalTitle}>Escolha um Tema</Text>
              <View style={styles.themeContainer}>
                {THEME_COLORS.map((themeOption) => (
                  <View key={themeOption.name} style={styles.themeOption}>
                    <TouchableOpacity
                      style={[styles.themeCircle, { backgroundColor: themeOption.color }]}
                      onPress={() => handleThemeChange(themeOption.color)}
                    />
                    <Text style={styles.themeLabel}>{themeOption.name}</Text>
                  </View>
                ))}
              </View>
            </View>
          </TouchableOpacity>
        </Modal>
      </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: 30
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 15,
    paddingTop: Platform.OS === 'android' ? 45 : 15,
    backgroundColor: '#f1f1f1',
    borderBottomWidth: 1,
    borderBottomColor: '#ddd'
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold'
  },
  headerIcons: {
    flexDirection: 'row'
  },
  listContainer: {
    padding: 20
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 100
  },
  emptyText: {
    fontSize: 18,
    color: '#666'
  },
  fab: {
    position: 'absolute',
    right: 30,
    bottom: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#007BFF',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)'
  },
  modalView: {
    width: '90%',
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 25,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20
  },
  input: {
    width: '100%',
    height: 50,
    backgroundColor: '#f1f1f1',
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 20,
    fontSize: 16
  },
  modalButtonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%'
  },
  modalButton: {
    flex: 1,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center'
  },
  cancelButton: {
    backgroundColor: '#6c757d',
    marginRight: 10
  },
  actionButton: {
    backgroundColor: '#007BFF',
    marginLeft: 10
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold'
  },
  themeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center'
  },
  themeOption: {
    alignItems: 'center',
    margin: 15
  },
  themeCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#ddd'
  },
  themeLabel: {
    marginTop: 5,
    fontSize: 12
  }
});

export default DashboardScreen;
