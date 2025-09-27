/**
 * Formata um número para o padrão de moeda brasileiro (R$).
 * @param {number} value - O valor numérico a ser formatado.
 * @returns {string} - O valor formatado como string.
 */
export const formatCurrency = (value) => {
  const numberValue = Number(value) || 0;
  
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(numberValue);
};
