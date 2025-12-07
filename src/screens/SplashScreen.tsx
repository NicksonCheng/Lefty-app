import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ImageBackground,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';

interface SplashScreenProps {
  onEnter: () => void;
}

const SplashScreen: React.FC<SplashScreenProps> = ({ onEnter }) => {
  const { width, height } = Dimensions.get('window');

  return (
    <SafeAreaView style={styles.container}>
      {/* Gradient background */}
      <LinearGradient
        colors={['#22c55e', '#84cc16', '#f97316']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View style={styles.content}>
          {/* Logo / Icon Section */}
          <View style={styles.logoSection}>
            <View style={styles.logoContainer}>
              <MaterialIcons name="volunteer-activism" size={80} color="#fff" />
            </View>
            <Text style={styles.title}>友善餐盒</Text>
            <Text style={styles.subtitle}>減少浪費·美味共享</Text>
          </View>

          {/* Hero Text */}
          <View style={styles.heroSection}>
            <MaterialIcons name="lightbulb" size={40} color="#fef3c7" />
            <Text style={styles.heroTitle}>拯救美食</Text>
            <Text style={styles.heroSubtitle}>從今天開始</Text>
          </View>

          {/* Description */}
          <View style={styles.descriptionSection}>
            <View style={styles.featureBox}>
              <MaterialIcons name="shopping-basket" size={24} color="#22c55e" />
              <Text style={styles.featureText}>每天都有新鮮美食等待被拯救</Text>
            </View>

            <View style={styles.featureBox}>
              <MaterialIcons name="attach-money" size={24} color="#22c55e" />
              <Text style={styles.featureText}>用更優惠的價格享受美味</Text>
            </View>

            <View style={styles.featureBox}>
              <MaterialIcons name="public" size={24} color="#22c55e" />
              <Text style={styles.featureText}>為地球盡一份心力</Text>
            </View>
          </View>

          {/* Action Button */}
          <TouchableOpacity style={styles.enterButton} onPress={onEnter}>
            <Text style={styles.enterButtonText}>開始使用</Text>
            <MaterialIcons name="arrow-forward" size={24} color="#fff" />
          </TouchableOpacity>

          {/* Bottom badges */}
          <View style={styles.statsSection}>
            <View style={styles.statBadge}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>可購商品</Text>
            </View>
            <View style={styles.statBadge}>
              <Text style={styles.statNumber}>0</Text>
              <Text style={styles.statLabel}>合作店家</Text>
            </View>
            <View style={styles.statBadge}>
              <Text style={styles.statNumber}>0+</Text>
              <Text style={styles.statLabel}>已拯救餐點</Text>
            </View>
          </View>
        </View>
      </LinearGradient>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  gradient: {
    flex: 1,
    justifyContent: 'space-between',
    paddingVertical: 40,
  },
  content: {
    flex: 1,
    justifyContent: 'space-around',
    paddingHorizontal: 20,
  },

  // Logo Section
  logoSection: {
    alignItems: 'center',
    marginTop: 20,
  },
  logoContainer: {
    width: 120,
    height: 120,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '500',
  },

  // Hero Section
  heroSection: {
    alignItems: 'center',
    marginVertical: 20,
  },
  heroTitle: {
    fontSize: 48,
    fontWeight: '800',
    color: '#fff',
    marginTop: 12,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 4,
  },
  heroSubtitle: {
    fontSize: 32,
    fontWeight: '700',
    color: '#fef3c7',
    marginTop: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.2)',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },

  // Description Section
  descriptionSection: {
    marginVertical: 20,
  },
  featureBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  featureText: {
    fontSize: 15,
    color: '#fff',
    marginLeft: 12,
    fontWeight: '500',
    flex: 1,
  },

  // Button
  enterButton: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    marginVertical: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 8,
  },
  enterButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#22c55e',
  },

  // Stats Section
  statsSection: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  statBadge: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    minWidth: 90,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
    fontWeight: '500',
  },
});

export default SplashScreen;
