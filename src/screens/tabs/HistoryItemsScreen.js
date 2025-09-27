import { Feather } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { useContext } from 'react';
import { FlatList, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ThemeContext } from '../../contexts/ThemeContext';
import { formatCurrency } from '../../utils/formatters';

const HistoryItemsScreen = ({ items, onDelete }) => {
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
        {item.settledAt && (
          <Text style={styles.dateText}>Quitado em: {new Date(item.settledAt).toLocaleDateString()}</Text>
        )}

        {item.attachments?.map((attachment, index) => (
          <TouchableOpacity
            key={index}
            style={{ marginTop: 8 }}
            onPress={() =>
              navigation.navigate('ViewAttachment', {
                uri: attachment.uri,
                title: attachment.name || `Anexo ${index + 1}`,
              })
            }
          >
            <Text style={{ color: '#007BFF', textDecorationLine: 'underline' }}>
              Ver Anexo {index + 1}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <TouchableOpacity onPress={() => onDelete(item.id)} style={{ paddingLeft: 15 }}>
        <Feather name="trash" size={22} color="#dc3545" />
      </TouchableOpacity>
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
});

export default HistoryItemsScreen;
