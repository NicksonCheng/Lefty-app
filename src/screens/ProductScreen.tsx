import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const ProductScreen: React.FC<{ selectedProductId?: string | null }> = ({
  selectedProductId = null,
}) => {
  if (selectedProductId) {
    // Minimal product detail UI for when navigated from map
    return (
      <View style={styles.container}>
        <Text style={styles.title}>商品詳情</Text>
        <Text style={styles.subtitle}>顯示商品 ID: {selectedProductId}</Text>
        {/* TODO: fetch and render real product details */}
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>商品</Text>
      <Text style={styles.subtitle}>在此顯示可購買的優惠商品</Text>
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

export default ProductScreen;
