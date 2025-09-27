import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useContext, useState } from 'react';
import { ActivityIndicator, Dimensions, StyleSheet, Text, View } from 'react-native';
import { PieChart } from 'react-native-chart-kit';

import { AuthContext } from '../contexts/AuthContext';
import { ThemeContext } from '../contexts/ThemeContext';
import { getTables } from '../services/StorageService';
import { formatCurrency } from '../utils/formatters';

const screenWidth = Dimensions.get('window').width;

const ReportScreen = () => {
  const { user } = useContext(AuthContext);
  const { theme } = useContext(ThemeContext);
  const [chartData, setChartData] = useState([]);
  const [totals, setTotals] = useState({ debts: 0, credits: 0 });
  const [isLoading, setIsLoading] = useState(true);

  const processDataForChart = useCallback(async () => {
    if (!user?.username) return;

    setIsLoading(true);
    const allTables = await getTables(user.username);
    let totalDebts = 0;
    let totalCredits = 0;

    allTables.forEach(table => {
      if (table.items && Array.isArray(table.items)) {
        table.items.forEach(item => {
          if (item.settled) {
            if (item.type === 'debt') {
              totalDebts += item.value;
            } else {
              totalCredits += item.value;
            }
          }
        });
      }
    });

    const data = [];
    if (totalDebts > 0) {
      data.push({ name: 'Dívidas Pagas', population: totalDebts, color: '#dc3545', legendFontColor: '#7F7F7F', legendFontSize: 15 });
    }
    if (totalCredits > 0) {
      data.push({ name: 'Valores Recebidos', population: totalCredits, color: '#28a745', legendFontColor: '#7F7F7F', legendFontSize: 15 });
    }

    setChartData(data);
    setTotals({ debts: totalDebts, credits: totalCredits });
    setIsLoading(false);
  }, [user]);

  useFocusEffect(useCallback(() => { processDataForChart(); }, [processDataForChart]));

  if (isLoading) {
    return <View style={[styles.container, styles.center, { backgroundColor: theme.backgroundColor }]}><ActivityIndicator size="large" color="#007BFF" /></View>;
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.backgroundColor }]}>
      <Text style={styles.title}>Relatório de Itens Quitados</Text>
      
      {chartData.length > 0 ? (
        <>
          <PieChart data={chartData} width={screenWidth} height={220} chartConfig={{ color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})` }} accessor={"population"} backgroundColor={"transparent"} paddingLeft={"15"} absolute />
          <View style={styles.summaryContainer}>
            <View style={styles.summaryBox}>
              <Text style={styles.summaryLabel}>Total de Dívidas Pagas:</Text>
              <Text style={[styles.summaryValue, { color: '#dc3545' }]}>{formatCurrency(totals.debts)}</Text>
            </View>
            <View style={styles.summaryBox}>
              <Text style={styles.summaryLabel}>Total de Valores Recebidos:</Text>
              <Text style={[styles.summaryValue, { color: '#28a745' }]}>{formatCurrency(totals.credits)}</Text>
            </View>
          </View>
        </>
      ) : (
        <View style={styles.center}>
          <Text style={styles.emptyText}>Não há itens quitados para exibir um relatório.</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 20 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: 'bold', textAlign: 'center', marginBottom: 20, color: '#333' },
  summaryContainer: { marginTop: 30, paddingHorizontal: 20 },
  summaryBox: { backgroundColor: '#fff', padding: 15, borderRadius: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, elevation: 2 },
  summaryLabel: { fontSize: 16, color: '#333' },
  summaryValue: { fontSize: 18, fontWeight: 'bold' },
  emptyText: { fontSize: 16, color: '#666', textAlign: 'center' },
});

export default ReportScreen;
