import { useEffect, useRef } from 'react';
import {
  Animated,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { colors, radius } from '../theme';
import type { Homestay } from '../types';
import { getHomestayImage } from '../utils/homestayImages';

interface HomestayCardProps {
  homestay: Homestay;
  isFavorite?: boolean;
  index?: number;
  width?: number;
  onPress?: () => void;
  onLongPress?: () => void;
}

// Định dạng tiền VND theo dấu chấm, ví dụ: 350000 -> "350.000 đ"
export function formatPrice(price: number): string {
  return `${price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')} đ`;
}

export default function HomestayCard({
  homestay,
  isFavorite = false,
  index = 0,
  width,
  onPress,
  onLongPress,
}: HomestayCardProps) {
  const initial = homestay.name.trim().charAt(0).toUpperCase();
  const imageUri = getHomestayImage(homestay.id);

  // Hiệu ứng nhấn thu nhỏ / thả bật lại của thẻ
  const pressScale = useRef(new Animated.Value(1)).current;
  // Hiệu ứng xuất hiện dần (fade-in + trượt nhẹ lên) theo thứ tự index
  const entranceOpacity = useRef(new Animated.Value(0)).current;
  const entranceTranslateY = useRef(new Animated.Value(16)).current;
  // Hiệu ứng nảy nhịp (pulse) cho icon trái tim yêu thích
  const heartScale = useRef(new Animated.Value(1)).current;

  // Chạy hiệu ứng stagger khi thẻ được mount sau khi tải xong dữ liệu
  useEffect(() => {
    const delay = Math.min(index, 10) * 60;
    Animated.parallel([
      Animated.timing(entranceOpacity, {
        toValue: 1,
        duration: 280,
        delay,
        useNativeDriver: true,
      }),
      Animated.timing(entranceTranslateY, {
        toValue: 0,
        duration: 280,
        delay,
        useNativeDriver: true,
      }),
    ]).start();
  }, [index, entranceOpacity, entranceTranslateY]);

  // Khi thẻ được yêu thích (qua onLongPress hoặc đồng bộ từ DetailScreen), chạy nhịp nảy (pulse)
  useEffect(() => {
    if (isFavorite) {
      heartScale.setValue(1);
      Animated.sequence([
        Animated.timing(heartScale, {
          toValue: 1.4,
          duration: 120,
          useNativeDriver: true,
        }),
        Animated.timing(heartScale, {
          toValue: 1,
          duration: 140,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isFavorite, heartScale]);

  function handlePressIn() {
    Animated.spring(pressScale, {
      toValue: 0.96,
      speed: 40,
      bounciness: 4,
      useNativeDriver: true,
    }).start();
  }

  function handlePressOut() {
    Animated.spring(pressScale, {
      toValue: 1,
      speed: 30,
      bounciness: 6,
      useNativeDriver: true,
    }).start();
  }

  return (
    <Animated.View
      style={[
        styles.animatedWrapper,
        width ? { width } : styles.flexItem,
        {
          opacity: entranceOpacity,
          transform: [{ translateY: entranceTranslateY }, { scale: pressScale }],
        },
      ]}
    >
      <Pressable
        onPress={onPress}
        onLongPress={onLongPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        delayLongPress={300}
        style={styles.card}
      >
        {/* Phía trên: ảnh rộng 100%, cao 120px, bo 2 góc trên */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: imageUri }}
            style={styles.image}
            resizeMode="cover"
          />

          {/* Góc trên-trái: ô vuông 26x26 chứa chữ cái đầu */}
          <View style={styles.initialBadge}>
            <Text style={styles.initialText}>{initial}</Text>
          </View>

          {/* Góc trên-phải: trái tim đỏ nền tròn trắng mờ khi yêu thích */}
          {isFavorite ? (
            <Animated.View
              style={[
                styles.heartBadge,
                { transform: [{ scale: heartScale }] },
              ]}
            >
              <Text style={styles.heartIcon}>♥</Text>
            </Animated.View>
          ) : null}
        </View>

        {/* Phía dưới ảnh: tên, khu vực và giá */}
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {homestay.name}
          </Text>
          <Text style={styles.area} numberOfLines={1}>
            {homestay.area}
          </Text>
          <Text style={styles.price}>{formatPrice(homestay.price)}</Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  animatedWrapper: {
    marginBottom: 12,
  },
  flexItem: {
    flex: 1,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 6,
    elevation: 2,
  },
  imageContainer: {
    width: '100%',
    height: 120,
    borderTopLeftRadius: 15,
    borderTopRightRadius: 15,
    overflow: 'hidden',
    backgroundColor: colors.border,
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 120,
  },
  initialBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    width: 26,
    height: 26,
    borderRadius: 6,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initialText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.card,
  },
  heartBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heartIcon: {
    fontSize: 15,
    color: colors.heart,
  },
  info: {
    padding: 10,
    gap: 3,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  area: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  price: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.price,
    marginTop: 2,
  },
});
