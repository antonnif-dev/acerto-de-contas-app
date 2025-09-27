import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { formatCurrency } from '../utils/formatters';

const ItemCard = ({ item, onEdit, onSettle, onDelete }) => {
  const isDebt = item.type === 'debt';
  const valueColor = isDebt ? '#d9534f' : '#5cb85c';

  return (
    <View style={styles.card}>
      <View style={styles.itemHeader}>
        <Text style={styles.description}>{item.description}</Text>
        <Text style={[styles.value, { color: valueColor }]}>
          {formatCurrency(isDebt ? -item.value : item.value)}
        </Text>
      </View>
      <View style={styles.itemDetails}>
        <Text style={styles.date}>Criado em: {new Date(item.createdAt).toLocaleDateString('pt-BR')}</Text>
        {item.dueDate && (
          <Text style={styles.date}>Vencimento: {new Date(item.dueDate).toLocaleDateString('pt-BR')}</Text>
        )}
      </View>
      <View style={styles.buttonContainer}>
        <TouchableOpacity onPress={onEdit} style={styles.actionButton}>
          <Feather name="edit" size={20} color="#007BFF" />
        </TouchableOpacity>
        <TouchableOpacity onPress={onSettle} style={styles.actionButton}>
          <Feather name="check-circle" size={20} color="#5cb85c" />
        </TouchableOpacity>
        <TouchableOpacity onPress={onDelete} style={styles.actionButton}>
          <Feather name="trash-2" size={20} color="#d9534f" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { backgroundColor: '#fff', borderRadius: 10, padding: 15, marginBottom: 10, elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 1 },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  description: { fontSize: 16, fontWeight: 'bold', flex: 1 },
  value: { fontSize: 16, fontWeight: 'bold' },
  itemDetails: { marginBottom: 10 },
  date: { fontSize: 12, color: '#666' },
  buttonContainer: { flexDirection: 'row', justifyContent: 'flex-end', borderTopWidth: 1, borderTopColor: '#eee', paddingTop: 10, marginTop: 5 },
  actionButton: { marginLeft: 25 },
});

export default ItemCard;
