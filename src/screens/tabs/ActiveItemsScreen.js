import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useContext } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ThemeContext } from '../../contexts/ThemeContext';
import { formatCurrency } from '../../utils/formatters';

const ActiveItemsScreen = ({ items, onEdit, onSettle, onDelete }) => {
  const navigation = useNavigation();
  const { theme } = useContext(ThemeContext);

  const renderItem = ({ item }) => (
    <View style={styles.itemContainer}>
      <View style={{ flex: 1 }}>
        <Text style={styles.description}>{item.description}</Text>
        <Text style={[styles.value, { color: item.type === 'debt' ? '#dc3545' : '#28a745' }]}>
          {formatCurrency(item.value)}
        </Text>
        {item.dueDate && (
          <Text style={styles.dateText}>Prazo: {new Date(item.dueDate).toLocaleDateString()}</Text>
        )}

        {item.attachments?.map((attachment, index) => (
          <TouchableOpacity
            key={index}
            style={{ marginTop: 8 }}
            onPress={() => navigation.navigate('ViewAttachment', {
              uri: attachment.uri,
              title: attachment.name || `Anexo ${index + 1}`,
            })}
          >
            <Text style={{ color: '#007BFF', textDecorationLine: 'underline' }}>
              Ver Anexo {index + 1}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.buttonsContainer}>
        <TouchableOpacity onPress={() => onEdit(item)} style={styles.iconButton}>
          <Feather name="edit" size={22} color="#007BFF" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onSettle(item.id)} style={styles.iconButton}>
          <Feather name="check-circle" size={22} color="#28a745" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onDelete(item.id)} style={styles.iconButton}>
          <Feather name="trash" size={22} color="#dc3545" />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <FlatList
      data={items}
      keyExtractor={item => item.id}
      renderItem={renderItem}
      contentContainerStyle={{ padding: 15, backgroundColor: theme.backgroundColor }}
    />
  );
};

const styles = StyleSheet.create({
  itemContainer: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 12,
    borderRadius: 8,
    elevation: 1,
    alignItems: 'center',
  },
  description: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  value: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  dateText: {
    fontSize: 12,
    color: '#666',
  },
  buttonsContainer: {
    flexDirection: 'row',
    marginLeft: 10,
  },
  iconButton: {
    marginHorizontal: 5,
  },
});

export default ActiveItemsScreen;
