import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const OrderScreen: React.FC = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>訂單</Text>
      <Text style={styles.subtitle}>在此顯示您的訂單歷史和狀態</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
  },
});

export default OrderScreen;
