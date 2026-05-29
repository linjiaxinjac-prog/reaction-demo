import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'reaction_counter_v1';

function getLocalDayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function App() {
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [actionText, setActionText] = useState('点下面按钮和我互动吧');

  const bodyScale = useRef(new Animated.Value(1)).current;
  const bodyTranslateY = useRef(new Animated.Value(0)).current;
  const handRotate = useRef(new Animated.Value(0)).current;
  const kissOpacity = useRef(new Animated.Value(0)).current;
  const kissTranslateY = useRef(new Animated.Value(0)).current;
  const kissScale = useRef(new Animated.Value(0.7)).current;
  const cheerGlowOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const today = getLocalDayKey();

        if (!raw) {
          const initial = { day: today, count: 0 };
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(initial));
          if (mounted) setCount(0);
          return;
        }

        const parsed = JSON.parse(raw);
        if (parsed?.day === today) {
          if (mounted) setCount(Number(parsed.count) || 0);
        } else {
          const reset = { day: today, count: 0 };
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(reset));
          if (mounted) setCount(0);
        }
      } catch (e) {
        if (mounted) setCount(0);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    bootstrap();

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        const today = getLocalDayKey();
        const parsed = raw ? JSON.parse(raw) : null;

        if (!parsed || parsed.day !== today) {
          const reset = { day: today, count: 0 };
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(reset));
          setCount(0);
        }
      } catch (e) {
        // no-op
      }
    }, 60 * 1000);

    return () => clearInterval(timer);
  }, []);

  const handRotateInterpolate = handRotate.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '25deg'],
  });

  const cheerShadow = cheerGlowOpacity.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(255,170,0,0.05)', 'rgba(255,170,0,0.3)'],
  });

  const avatarStyle = useMemo(
    () => ({
      transform: [{ scale: bodyScale }, { translateY: bodyTranslateY }],
      shadowColor: '#FFB13D',
      shadowOpacity: 0.35,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 6 },
      elevation: 8,
      backgroundColor: cheerShadow,
    }),
    [bodyScale, bodyTranslateY, cheerShadow]
  );

  async function increaseCount() {
    const today = getLocalDayKey();
    let current = 0;

    try {
      const raw = await AsyncStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (parsed?.day === today) {
        current = Number(parsed.count) || 0;
      }
    } catch (e) {
      current = 0;
    }

    const next = current + 1;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify({ day: today, count: next }));
    setCount(next);
  }

  async function onGreet() {
    setActionText('你好呀，今天也请多关照');
    await increaseCount();
    handRotate.setValue(0);

    Animated.sequence([
      Animated.timing(handRotate, {
        toValue: 1,
        duration: 180,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      Animated.timing(handRotate, {
        toValue: 0,
        duration: 180,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      Animated.timing(handRotate, {
        toValue: 1,
        duration: 180,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
      Animated.timing(handRotate, {
        toValue: 0,
        duration: 180,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    ]).start();

  }

  async function onKiss() {
    setActionText('啵~ 给你一个飞吻');
    await increaseCount();
    kissOpacity.setValue(0);
    kissTranslateY.setValue(16);
    kissScale.setValue(0.7);

    Animated.parallel([
      Animated.timing(kissOpacity, {
        toValue: 1,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.timing(kissTranslateY, {
        toValue: -46,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.sequence([
        Animated.timing(kissScale, {
          toValue: 1.15,
          duration: 260,
          easing: Easing.out(Easing.back(1.5)),
          useNativeDriver: true,
        }),
        Animated.timing(kissOpacity, {
          toValue: 0,
          duration: 200,
          delay: 160,
          useNativeDriver: true,
        }),
      ]),
    ]).start();

  }

  async function onCheer() {
    setActionText('冲呀! 你今天超棒');
    await increaseCount();
    cheerGlowOpacity.setValue(0);

    Animated.parallel([
      Animated.sequence([
        Animated.spring(bodyScale, {
          toValue: 1.1,
          friction: 4,
          tension: 120,
          useNativeDriver: true,
        }),
        Animated.spring(bodyScale, {
          toValue: 1,
          friction: 5,
          tension: 100,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(bodyTranslateY, {
          toValue: -8,
          duration: 160,
          useNativeDriver: true,
        }),
        Animated.timing(bodyTranslateY, {
          toValue: 0,
          duration: 160,
          useNativeDriver: true,
        }),
      ]),
      Animated.sequence([
        Animated.timing(cheerGlowOpacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: false,
        }),
        Animated.timing(cheerGlowOpacity, {
          toValue: 0,
          duration: 320,
          useNativeDriver: false,
        }),
      ]),
    ]).start();

  }

  if (loading) {
    return (
      <SafeAreaView style={[styles.page, styles.center]}>
        <Text style={styles.loading}>加载中...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.topBar}>
        <Text style={styles.topText}>今日已给 {count} 次反应</Text>
      </View>

      <View style={styles.contentWrap}>
        <View style={styles.card}>
          <Text style={styles.name}>喵朵</Text>

          <Animated.View style={[styles.avatarWrap, avatarStyle]}>
            <Image source={require('./assets/avatar.jpg')} style={styles.avatarImage} />

            <Animated.Text
              style={[
                styles.hand,
                {
                  transform: [{ rotate: handRotateInterpolate }],
                },
              ]}
            >
              ﾉ
            </Animated.Text>

            <Animated.Text
              style={[
                styles.kiss,
                {
                  opacity: kissOpacity,
                  transform: [{ translateY: kissTranslateY }, { scale: kissScale }],
                },
              ]}
            >
              ❤
            </Animated.Text>
          </Animated.View>

          <Text style={styles.actionText}>{actionText}</Text>
        </View>

        <View style={styles.btnRow}>
          <ActionButton label="打招呼" onPress={onGreet} />
          <ActionButton label="飞吻" onPress={onKiss} />
          <ActionButton label="加油" onPress={onCheer} />
        </View>
      </View>
    </SafeAreaView>
  );
}

function ActionButton({ label, onPress }) {
  return (
    <TouchableOpacity activeOpacity={0.85} style={styles.btn} onPress={onPress}>
      <Text style={styles.btnText}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#FFF7EA',
    paddingBottom: 28,
  },
  contentWrap: {
    paddingHorizontal: 24,
  },
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBar: {
    paddingTop: 12,
    paddingBottom: 14,
    alignItems: 'center',
  },
  topText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#6A4B2C',
  },
  card: {
    marginTop: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingVertical: 24,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#F2DEC2',
  },
  name: {
    fontSize: 22,
    color: '#3E2A17',
    fontWeight: '800',
    marginBottom: 12,
  },
  avatarWrap: {
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 3,
    borderColor: '#FFD18A',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF9EE',
    position: 'relative',
  },
  avatar: {
    fontSize: 44,
    color: '#5F4023',
    fontWeight: '800',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 92,
  },
  hand: {
    position: 'absolute',
    right: 36,
    top: 52,
    fontSize: 32,
    color: '#5F4023',
  },
  kiss: {
    position: 'absolute',
    top: 66,
    fontSize: 36,
    color: '#F3558E',
  },
  actionText: {
    marginTop: 18,
    color: '#7E6248',
    fontSize: 16,
    fontWeight: '600',
  },
  btnRow: {
    marginTop: 24,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  btn: {
    flex: 1,
    backgroundColor: '#FFB54B',
    borderRadius: 14,
    paddingVertical: 13,
    alignItems: 'center',
    shadowColor: '#C77B0A',
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  btnText: {
    color: '#4D2F0C',
    fontWeight: '800',
    fontSize: 16,
  },
  loading: {
    fontSize: 18,
    color: '#7B644A',
    fontWeight: '600',
  },
});
