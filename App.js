// ╔══════════════════════════════════════════════╗
// ║   PERSONA AI v3.0 — MIDNIGHT EDITION ✨      ║
// ║   Design: Aura-inspired · Reanimated 3       ║
// ╚══════════════════════════════════════════════╝

// URL del backend proxy (vedi server.js). Cambialo con l'IP del PC sulla LAN
// quando testi da dispositivo fisico (es. 'http://192.168.1.10:3000').
const API_BASE_URL = 'http://localhost:3000';

import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useState, useRef, useEffect, createContext, useContext } from 'react';
import {
  StyleSheet, Text, View, TouchableOpacity, ScrollView, TextInput,
  Pressable, ActivityIndicator, Switch, Image, Platform, Animated as RNAnimated
} from 'react-native';
import Animated, {
  useSharedValue, useAnimatedStyle, withSpring, withTiming,
  withSequence, withDelay, FadeInDown, FadeInUp, FadeIn, FadeOut,
  ZoomIn, runOnJS, interpolate, Easing
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as Notifications from 'expo-notifications';
import * as Sharing from 'expo-sharing';

const Stack = createNativeStackNavigator();

// ═══ NOTIFICATION CONFIG ═══
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true, shouldPlaySound: true, shouldSetBadge: false,
  }),
});

// ═══ MIDNIGHT SOCIAL TOKENS ═══
const colors = {
  bg: '#0A0A0F',                  // Sfondo nero profondissimo
  bgElevated: '#11111A',          // Surface (card)
  bgGlass: 'rgba(255,255,255,0.03)', // Vetro
  primary: '#7C5CFF',             // Viola primario
  primaryGlow: '#A586FF',         // Viola luminoso
  primarySoft: 'rgba(124,92,255,0.12)', // Viola trasparente
  border: '#26262E',              // Bordo standard
  borderSoft: 'rgba(255,255,255,0.06)', // Bordo sottile
  text: '#FAFAFA',                // Bianco crema
  textMuted: '#A1A1AA',           // Grigio chiaro
  textDim: '#5C5C66',             // Grigio scuro
  like: '#FF4D6D',                // Rosa accento
  success: '#22C55E',             // Verde
  warning: '#F59E0B',             // Ambra
  danger: '#EF4444',              // Rosso
};

// Spring presets dal design system
const springs = {
  spring:  { stiffness: 400, damping: 28, mass: 1 },
  bouncy:  { stiffness: 500, damping: 14, mass: 0.8 },
  smooth:  { duration: 400, easing: Easing.bezier(0.16, 1, 0.3, 1) },
  snap:    { duration: 200, easing: Easing.bezier(0.34, 1.56, 0.64, 1) },
};

// ═══ CONTEXT ═══
const AppContext = createContext();

function AppProvider({ children }) {
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [notifications, setNotifs] = useState(true);
  const [isRegistered, setIsRegistered] = useState(false);
  const [history, setHistory] = useState([]);
  const [posts, setPosts] = useState([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const n = await AsyncStorage.getItem('userName');
        const e = await AsyncStorage.getItem('userEmail');
        const nt = await AsyncStorage.getItem('notifications');
        const r = await AsyncStorage.getItem('isRegistered');
        const h = await AsyncStorage.getItem('history');
        const p = await AsyncStorage.getItem('posts');
        if (n !== null) setUserName(n);
        if (e !== null) setUserEmail(e);
        if (nt !== null) setNotifs(nt === 'true');
        if (r !== null) setIsRegistered(r === 'true');
        if (h !== null) setHistory(JSON.parse(h) || []);
        if (p !== null) setPosts(JSON.parse(p) || []);
      } catch (err) {}
      setLoaded(true);
    })();
  }, []);

  useEffect(() => { if (loaded) AsyncStorage.setItem('userName', userName); }, [userName, loaded]);
  useEffect(() => { if (loaded) AsyncStorage.setItem('userEmail', userEmail); }, [userEmail, loaded]);
  useEffect(() => { if (loaded) AsyncStorage.setItem('notifications', String(notifications)); }, [notifications, loaded]);
  useEffect(() => { if (loaded) AsyncStorage.setItem('isRegistered', String(isRegistered)); }, [isRegistered, loaded]);
  useEffect(() => { if (loaded) AsyncStorage.setItem('history', JSON.stringify(history)); }, [history, loaded]);
  useEffect(() => { if (loaded) AsyncStorage.setItem('posts', JSON.stringify(posts)); }, [posts, loaded]);

  const addToHistory = (item) => {
    const newItem = { ...item, id: Date.now().toString(), createdAt: Date.now() };
    setHistory(prev => [newItem, ...prev]);
    return newItem.id;
  };
  const updateHistoryItem = (id, updates) => {
    setHistory(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
  };
  const deleteFromHistory = (id) => setHistory(prev => prev.filter(item => item.id !== id));
  const addPost = (item) => {
    const newItem = { ...item, id: Date.now().toString(), createdAt: Date.now() };
    setPosts(prev => [newItem, ...prev]);
    return newItem.id;
  };
  const updatePost = (id, updates) => setPosts(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
  const deletePost = (id) => setPosts(prev => prev.filter(item => item.id !== id));
  const resetAll = async () => {
    await AsyncStorage.clear();
    setUserName(''); setUserEmail(''); setNotifs(true);
    setIsRegistered(false); setHistory([]); setPosts([]);
  };

  return (
    <AppContext.Provider value={{
      userName, setUserName, userEmail, setUserEmail,
      notifications, setNotifications: setNotifs,
      isRegistered, setIsRegistered,
      history, addToHistory, updateHistoryItem, deleteFromHistory,
      posts, addPost, updatePost, deletePost,
      resetAll, loaded,
    }}>
      {children}
    </AppContext.Provider>
  );
}
const useApp = () => useContext(AppContext);

// ═══ SOCIALS & GOALS ═══
const SOCIALS = [
  { id: 'instagram', label: 'Instagram', emoji: '📷', accent: '#FF4D6D', maxChars: 2200 },
  { id: 'linkedin',  label: 'LinkedIn',  emoji: '💼', accent: '#7C5CFF', maxChars: 3000 },
  { id: 'tiktok',    label: 'TikTok',    emoji: '🎵', accent: '#A586FF', maxChars: 300 },
  { id: 'facebook',  label: 'Facebook',  emoji: '👥', accent: '#7C5CFF', maxChars: 5000 },
];

const GOALS = [
  { id: 'lavoro', label: 'Trovare lavoro', emoji: '💼', gradient: ['#7C5CFF', '#A586FF'],
    context: 'trovare lavoro e attirare recruiter',
    fields: [
      { key: 'ruolo', label: 'RUOLO DESIDERATO', placeholder: 'Es: sviluppatore backend, marketing manager...' },
      { key: 'competenze', label: 'COMPETENZE PRINCIPALI', placeholder: 'Es: Python, React, gestione team...' },
      { key: 'esperienza', label: 'ANNI DI ESPERIENZA', placeholder: 'Es: 3 anni, neolaureato...' },
      { key: 'info', label: 'ALTRO DA SAPERE', placeholder: 'Progetti, certificazioni, passioni...', multi: true },
    ]
  },
  { id: 'stage', label: 'Stage', emoji: '🎓', gradient: ['#22C55E', '#A586FF'],
    context: 'trovare uno stage o tirocinio',
    fields: [
      { key: 'studi', label: 'COSA STUDI', placeholder: 'Es: Ingegneria informatica, Economia...' },
      { key: 'interesse', label: 'SETTORE DI INTERESSE', placeholder: 'Es: tech, marketing, finanza...' },
      { key: 'competenze', label: 'COMPETENZE ACQUISITE', placeholder: 'Es: Excel, programmazione Python...' },
      { key: 'info', label: 'PROGETTI O ESPERIENZE', placeholder: 'Lavori accademici, volontariato, hobby rilevanti...', multi: true },
    ]
  },
  { id: 'freelance', label: 'Freelance', emoji: '⚡', gradient: ['#F59E0B', '#7C5CFF'],
    context: 'lavorare come freelance e trovare clienti',
    fields: [
      { key: 'servizio', label: 'SERVIZIO OFFERTO', placeholder: 'Es: design grafico, copywriting, sviluppo web...' },
      { key: 'target', label: 'CLIENTI IDEALI', placeholder: 'Es: startup, PMI, e-commerce...' },
      { key: 'esperienza', label: 'ESPERIENZA E PORTFOLIO', placeholder: 'Anni, progetti principali, tool usati...' },
      { key: 'info', label: 'VALORE AGGIUNTO', placeholder: 'Cosa ti rende diverso dagli altri?', multi: true },
    ]
  },
  { id: 'vendere', label: 'Vendere online', emoji: '🛒', gradient: ['#FF4D6D', '#F59E0B'],
    context: 'vendere prodotti o servizi online',
    fields: [
      { key: 'prodotto', label: 'COSA VENDI', placeholder: 'Es: corsi online, abbigliamento, consulenze...' },
      { key: 'target', label: 'A CHI LO VENDI', placeholder: 'Es: mamme 30-40 anni, imprenditori, gamer...' },
      { key: 'valore', label: 'PERCHÉ È UNICO', placeholder: 'Cosa risolve? Che problema elimina?' },
      { key: 'info', label: 'PIATTAFORMA E DETTAGLI', placeholder: 'Instagram, TikTok, sito proprio...', multi: true },
    ]
  },
  { id: 'startup', label: 'Investitori', emoji: '🚀', gradient: ['#7C5CFF', '#FF4D6D'],
    context: 'trovare investitori per una startup',
    fields: [
      { key: 'idea', label: 'IDEA IN UNA FRASE', placeholder: 'Es: App per chef domestici...' },
      { key: 'problema', label: 'PROBLEMA CHE RISOLVI', placeholder: 'Qual è il dolore del cliente?' },
      { key: 'stadio', label: 'STADIO DELLA STARTUP', placeholder: 'Es: idea, prototipo, primi utenti, ricavi...' },
      { key: 'info', label: 'TRAZIONE E TEAM', placeholder: 'Numeri, clienti, fondatori, expertise...', multi: true },
    ]
  },
  { id: 'cofounder', label: 'Co-founder', emoji: '🤝', gradient: ['#FF4D6D', '#A586FF'],
    context: 'trovare un co-founder per una startup',
    fields: [
      { key: 'idea', label: 'LA TUA IDEA', placeholder: 'Breve descrizione del progetto...' },
      { key: 'cerca', label: 'CHI CERCHI', placeholder: 'Es: CTO tecnico, esperto marketing, designer...' },
      { key: 'offri', label: 'COSA OFFRI TU', placeholder: 'Le tue competenze, equity, passione...' },
      { key: 'info', label: 'VISIONE A LUNGO TERMINE', placeholder: 'Dove vuoi arrivare tra 3-5 anni?', multi: true },
    ]
  },
  { id: 'network', label: 'Networking', emoji: '🌐', gradient: ['#7C5CFF', '#22C55E'],
    context: 'fare networking professionale',
    fields: [
      { key: 'ruolo', label: 'CHI SEI PROFESSIONALMENTE', placeholder: 'Es: marketing manager in tech...' },
      { key: 'settore', label: 'SETTORE', placeholder: 'Es: finanza, tech, moda...' },
      { key: 'obiettivo', label: 'CHI VUOI CONOSCERE', placeholder: 'Mentor, pari livello, decision maker...' },
      { key: 'info', label: 'INTERESSI PROFESSIONALI', placeholder: 'Argomenti di cui ami discutere...', multi: true },
    ]
  },
  { id: 'influencer', label: 'Creator', emoji: '⭐', gradient: ['#A586FF', '#FF4D6D'],
    context: 'diventare influencer o content creator',
    fields: [
      { key: 'nicchia', label: 'NICCHIA / TEMA', placeholder: 'Es: fitness vegano, tech per nonni...' },
      { key: 'piattaforma', label: 'PIATTAFORMA PRINCIPALE', placeholder: 'Es: TikTok, Instagram, YouTube...' },
      { key: 'stile', label: 'STILE DEI CONTENUTI', placeholder: 'Es: educativo, divertente, aspirazionale...' },
      { key: 'info', label: 'COSA TI DISTINGUE', placeholder: 'Storia personale, competenze uniche...', multi: true },
    ]
  },
  { id: 'brand', label: 'Personal Brand', emoji: '✨', gradient: ['#F59E0B', '#A586FF'],
    context: 'costruire un personal brand online',
    fields: [
      { key: 'ruolo', label: 'COSA FAI', placeholder: 'Es: consulente marketing, life coach...' },
      { key: 'valori', label: 'VALORI CHIAVE', placeholder: 'Es: autenticità, innovazione, semplicità...' },
      { key: 'pubblico', label: 'A CHI PARLI', placeholder: 'Es: imprenditori under 30, creativi...' },
      { key: 'info', label: 'STORIA E MISSION', placeholder: 'Perché fai quello che fai?', multi: true },
    ]
  },
  { id: 'dating', label: 'Dating', emoji: '❤️', gradient: ['#FF4D6D', '#7C5CFF'],
    context: 'creare un profilo dating autentico',
    fields: [
      { key: 'eta', label: 'ETÀ', placeholder: 'Es: 28' },
      { key: 'interessi', label: 'PASSIONI E HOBBY', placeholder: 'Es: musica indie, trekking, cucina asiatica...' },
      { key: 'cerca', label: 'COSA CERCHI', placeholder: 'Relazione seria, amicizia, conoscere persone...' },
      { key: 'info', label: 'COSA TI RENDE UNICO', placeholder: 'Qualcosa di interessante su di te...', multi: true },
    ]
  },
  { id: 'universita', label: 'Università', emoji: '📚', gradient: ['#22C55E', '#7C5CFF'],
    context: 'candidarsi a un corso universitario o master',
    fields: [
      { key: 'corso', label: 'CORSO / MASTER', placeholder: 'Es: MBA, Master in Data Science...' },
      { key: 'studi', label: 'STUDI PRECEDENTI', placeholder: 'Es: Laurea triennale in Economia, voto 105...' },
      { key: 'motivazione', label: 'PERCHÉ QUESTO CORSO', placeholder: 'Cosa ti spinge a sceglierlo?' },
      { key: 'info', label: 'ESPERIENZE RILEVANTI', placeholder: 'Stage, pubblicazioni, volontariato...', multi: true },
    ]
  },
];

const getGoalById = (id) => GOALS.find(g => g.id === id);
const getSocialById = (id) => SOCIALS.find(s => s.id === id);

function formatDate(timestamp) {
  const d = new Date(timestamp);
  const now = new Date();
  const diff = (now - d) / 1000;
  if (diff < 60) return 'Adesso';
  if (diff < 3600) return `${Math.floor(diff/60)}m fa`;
  if (diff < 86400) return `${Math.floor(diff/3600)}h fa`;
  if (diff < 604800) return `${Math.floor(diff/86400)}g fa`;
  return d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short' });
}
function formatDateTime(timestamp) {
  const d = new Date(timestamp);
  return d.toLocaleDateString('it-IT', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
}
function cleanAIJson(text) {
  let cleaned = text.replace(/```json|```/g, '').trim();
  cleaned = cleaned.replace(/[\u0000-\u001F]+/g, ' ');
  cleaned = cleaned.replace(/\\(?!["\\\/bfnrtu])/g, '\\\\');
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (match) cleaned = match[0];
  return cleaned;
}

// ╔════════════════════════════╗
// ║  COMPONENTI ANIMATI       ║
// ╚════════════════════════════╝

// PressableScale: tap feedback (scale 0.96 con spring) — tutti i bottoni lo usano
function PressableScale({ children, onPress, style, disabled, hapticScale = 0.96 }) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={[animStyle, style]}>
      <Pressable
        onPressIn={() => { scale.value = withSpring(hapticScale, { damping: 28, stiffness: 400 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 14, stiffness: 500 }); }}
        onPress={onPress}
        disabled={disabled}
        style={{ opacity: disabled ? 0.5 : 1 }}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

// PressableRotate: per FAB (scale 0.88 + rotate 90°)
function PressableRotate({ children, onPress, style, disabled }) {
  const scale = useSharedValue(1);
  const rotate = useSharedValue(0);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { rotate: `${rotate.value}deg` }]
  }));
  return (
    <Animated.View style={[animStyle, style]}>
      <Pressable
        onPressIn={() => {
          scale.value = withSpring(0.88, { damping: 28, stiffness: 400 });
          rotate.value = withTiming(90, { duration: 200 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, { damping: 14, stiffness: 500 });
          rotate.value = withTiming(0, { duration: 200 });
        }}
        onPress={onPress}
        disabled={disabled}
        style={{ opacity: disabled ? 0.5 : 1 }}
      >
        {children}
      </Pressable>
    </Animated.View>
  );
}

// Logo wordmark con effetto brillante
function PersonaLogo({ size = 'medium' }) {
  const sizes = {
    small:  { font: 18, dot: 6 },
    medium: { font: 26, dot: 8 },
    large:  { font: 38, dot: 12 },
    huge:   { font: 56, dot: 16 },
  };
  const s = sizes[size] || sizes.medium;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <Text style={{ fontSize: s.font, fontWeight: '500', color: colors.text, letterSpacing: -1 }}>persona</Text>
      <View style={{
        width: s.dot, height: s.dot, borderRadius: s.dot/2,
        backgroundColor: colors.primary,
        shadowColor: colors.primary,
        shadowOpacity: 0.8,
        shadowRadius: 8,
      }} />
    </View>
  );
}

// Avatar con bordo gradient (stile aura)
function GradientAvatar({ emoji, gradient, size = 56, onPress, label }) {
  return (
    <View style={{ alignItems: 'center', gap: 6 }}>
      <PressableScale onPress={onPress}>
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={{
            width: size, height: size, borderRadius: size/2,
            padding: 2.5, alignItems: 'center', justifyContent: 'center',
          }}
        >
          <View style={{
            width: '100%', height: '100%', borderRadius: size/2,
            backgroundColor: colors.bgElevated,
            alignItems: 'center', justifyContent: 'center',
          }}>
            <Text style={{ fontSize: size * 0.4 }}>{emoji}</Text>
          </View>
        </LinearGradient>
      </PressableScale>
      {label && <Text style={{ fontSize: 11, color: colors.textMuted, fontWeight: '500' }}>{label}</Text>}
    </View>
  );
}

// Particle burst (6 dot che si espandono dal centro)
function ParticleBurst({ trigger }) {
  const particles = Array.from({ length: 6 }).map((_, i) => {
    const progress = useSharedValue(0);
    const angle = (i / 6) * Math.PI * 2;
    useEffect(() => {
      if (trigger) {
        progress.value = 0;
        progress.value = withTiming(1, { duration: 700 });
      }
    }, [trigger]);
    const animStyle = useAnimatedStyle(() => ({
      transform: [
        { translateX: progress.value * Math.cos(angle) * 40 },
        { translateY: progress.value * Math.sin(angle) * 40 },
      ],
      opacity: 1 - progress.value,
    }));
    return (
      <Animated.View
        key={i}
        style={[{
          position: 'absolute',
          width: 6, height: 6, borderRadius: 3,
          backgroundColor: colors.primary,
          shadowColor: colors.primary,
          shadowOpacity: 1,
          shadowRadius: 6,
        }, animStyle]}
      />
    );
  });
  return <View style={{ position: 'absolute', alignItems: 'center', justifyContent: 'center' }}>{particles}</View>;
}

// Count flip: numero che scorre quando cambia
function AnimatedCount({ value, style }) {
  const [displayed, setDisplayed] = useState(value);
  const opacity = useSharedValue(1);
  const translateY = useSharedValue(0);

  useEffect(() => {
    if (value !== displayed) {
      opacity.value = withTiming(0, { duration: 120 });
      translateY.value = withTiming(-14, { duration: 120 }, (finished) => {
        if (finished) {
          runOnJS(setDisplayed)(value);
          translateY.value = 14;
          opacity.value = withTiming(1, { duration: 120 });
          translateY.value = withTiming(0, { duration: 120 });
        }
      });
    }
  }, [value]);

  const animStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return <Animated.Text style={[style, animStyle]}>{displayed}</Animated.Text>;
}

// ╔════════════════════════════╗
// ║  SPLASH SCREEN ANIMATO    ║
// ╚════════════════════════════╝
function SplashScreen({ onDone }) {
  const logoScale = useSharedValue(0.5);
  const logoOpacity = useSharedValue(0);
  const titleOpacity = useSharedValue(0);
  const subtitleOpacity = useSharedValue(0);
  const glowPulse = useSharedValue(0.6);

  useEffect(() => {
    logoOpacity.value = withTiming(1, { duration: 600 });
    logoScale.value = withSpring(1, { damping: 14, stiffness: 500 });
    titleOpacity.value = withDelay(400, withTiming(1, { duration: 600 }));
    subtitleOpacity.value = withDelay(800, withTiming(1, { duration: 600 }));

    // Glow continuo che pulsa
    const interval = setInterval(() => {
      glowPulse.value = withTiming(glowPulse.value === 0.6 ? 1 : 0.6, { duration: 1200 });
    }, 1200);

    const timer = setTimeout(() => {
      clearInterval(interval);
      onDone && onDone();
    }, 2400);

    return () => { clearInterval(interval); clearTimeout(timer); };
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ scale: logoScale.value }],
  }));
  const titleStyle = useAnimatedStyle(() => ({ opacity: titleOpacity.value }));
  const subtitleStyle = useAnimatedStyle(() => ({ opacity: subtitleOpacity.value }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: glowPulse.value }));

  return (
    <View style={[styles.splashContainer, { backgroundColor: colors.bg }]}>
      {/* Glow di sfondo */}
      <Animated.View style={[styles.splashGlow, glowStyle]}>
        <LinearGradient
          colors={['rgba(124,92,255,0.25)', 'transparent']}
          style={{ width: 400, height: 400, borderRadius: 200 }}
        />
      </Animated.View>

      <View style={styles.splashContent}>
        <Animated.View style={[logoStyle, { marginBottom: 24 }]}>
          <LinearGradient
            colors={[colors.primary, colors.primaryGlow]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            style={styles.splashLogoBox}
          >
            <Text style={styles.splashLogoEmoji}>✦</Text>
          </LinearGradient>
        </Animated.View>

        <Animated.View style={titleStyle}>
          <Text style={styles.splashTitle}>persona</Text>
        </Animated.View>

        <Animated.View style={subtitleStyle}>
          <Text style={styles.splashSubtitle}>AI BRANDING STUDIO</Text>
        </Animated.View>
      </View>

      <View style={styles.splashDots}>
        <Animated.View entering={FadeIn.delay(200)} style={[styles.splashDot, { width: 24, backgroundColor: colors.primary }]} />
        <Animated.View entering={FadeIn.delay(400)} style={styles.splashDot} />
        <Animated.View entering={FadeIn.delay(600)} style={styles.splashDot} />
      </View>
      <StatusBar style="light" />
    </View>
  );
}

// ╔════════════════════════════╗
// ║  HEADER                    ║
// ╚════════════════════════════╝
function AppHeader({ showProfile = false, navigation, showBack, onBack }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerRow}>
        {showBack ? (
          <PressableScale onPress={onBack || (() => navigation && navigation.goBack())}>
            <View style={styles.backBtn}>
              <Text style={styles.backBtnText}>←</Text>
            </View>
          </PressableScale>
        ) : (
          <PersonaLogo size="medium" />
        )}
        {showProfile && navigation && (
          <PressableScale onPress={() => navigation.navigate('Profile')}>
            <View style={styles.profileBtn}>
              <Text style={styles.profileBtnText}>👤</Text>
            </View>
          </PressableScale>
        )}
      </View>
    </View>
  );
}

// ╔════════════════════════════╗
// ║  ONBOARDING               ║
// ╚════════════════════════════╝
function OnboardingScreen({ navigation }) {
  const { setUserName, setUserEmail, setIsRegistered } = useApp();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [step, setStep] = useState(1);

  const handleRegister = () => {
    if (!name.trim()) { alert('Inserisci il tuo nome per continuare!'); return; }
    setUserName(name);
    setUserEmail(email);
    setIsRegistered(true);
    navigation.replace('Welcome');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Animated.View entering={FadeInDown.duration(400)}>
          <View style={{ marginTop: 24, marginBottom: 32 }}>
            <PersonaLogo size="medium" />
          </View>
        </Animated.View>

        {step === 1 ? (
          <View>
            <Animated.View entering={FadeInDown.delay(100).duration(400)}>
              <Text style={styles.heroEyebrow}>BENVENUTO ✨</Text>
              <Text style={styles.heroTitle}>L'AI per il tuo</Text>
              <LinearGradient
                colors={[colors.primary, colors.primaryGlow]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={{ alignSelf: 'flex-start', borderRadius: 8 }}
              >
                <Text style={[styles.heroTitle, { backgroundColor: 'transparent', color: colors.bg, paddingHorizontal: 8 }]}>personal brand</Text>
              </LinearGradient>
              <Text style={[styles.heroSubtitle, { marginTop: 16 }]}>
                Crea profili, contenuti e strategie social con l'intelligenza artificiale.
              </Text>
            </Animated.View>

            {[
              { emoji: '🎯', title: '11 obiettivi diversi', desc: 'Lavoro, dating, startup, freelance...' },
              { emoji: '💬', title: 'Chat con l\'AI', desc: 'Modifica il profilo conversando' },
              { emoji: '🎨', title: 'Studio Contenuti', desc: 'Crea e programma post social' },
            ].map((f, i) => (
              <Animated.View
                key={i}
                entering={FadeInDown.delay(200 + i * 80).duration(400)}
                style={styles.featureCard}
              >
                <Text style={styles.featureEmoji}>{f.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.featureTitle}>{f.title}</Text>
                  <Text style={styles.featureDesc}>{f.desc}</Text>
                </View>
              </Animated.View>
            ))}

            <Animated.View entering={FadeInDown.delay(500).duration(400)}>
              <PressableScale onPress={() => setStep(2)} style={{ marginTop: 24 }}>
                <LinearGradient
                  colors={[colors.primary, colors.primaryGlow]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.btnGradient}
                >
                  <Text style={styles.btnGradientText}>Inizia ora →</Text>
                </LinearGradient>
              </PressableScale>
            </Animated.View>
          </View>
        ) : (
          <View>
            <PressableScale onPress={() => setStep(1)}>
              <Text style={styles.backLink}>← Indietro</Text>
            </PressableScale>

            <Animated.View entering={FadeInDown.duration(400)}>
              <Text style={styles.heroEyebrow}>STEP 2</Text>
              <Text style={styles.heroTitle}>Crea il tuo</Text>
              <Text style={[styles.heroTitle, { color: colors.primary }]}>account</Text>
              <Text style={[styles.heroSubtitle, { marginTop: 12, marginBottom: 32 }]}>
                I tuoi dati restano sul dispositivo. Niente password, niente server.
              </Text>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(100).duration(400)}>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>NOME</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Es: Mirko"
                  placeholderTextColor={colors.textDim}
                  value={name}
                  onChangeText={setName}
                  autoFocus
                />
              </View>
              <View style={styles.field}>
                <Text style={styles.fieldLabel}>EMAIL (OPZIONALE)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="nome@email.com"
                  placeholderTextColor={colors.textDim}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>
            </Animated.View>

            <Animated.View entering={FadeInDown.delay(200).duration(400)}>
              <PressableScale onPress={handleRegister} style={{ marginTop: 16 }}>
                <LinearGradient
                  colors={[colors.primary, colors.primaryGlow]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.btnGradient}
                >
                  <Text style={styles.btnGradientText}>Crea account →</Text>
                </LinearGradient>
              </PressableScale>
              <Text style={styles.tinyNote}>
                Cliccando "Crea account" accetti di usare l'app per generare profili personalizzati.
              </Text>
            </Animated.View>
          </View>
        )}
      </ScrollView>
      <StatusBar style="light" />
    </View>
  );
}

// ╔════════════════════════════╗
// ║  HOME (WELCOME)           ║
// ╚════════════════════════════╝
function WelcomeScreen({ navigation }) {
  const { userName, history, posts } = useApp();

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <AppHeader showProfile navigation={navigation} />
      <ScrollView contentContainerStyle={styles.scrollContent}>

        {/* HERO */}
        <Animated.View entering={FadeInDown.duration(400)}>
          <Text style={styles.heroEyebrow}>CIAO {userName ? userName.toUpperCase() : 'A TE'} ✨</Text>
          <Text style={styles.heroTitle}>Pronto a creare</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
            <Text style={styles.heroTitle}>qualcosa di </Text>
            <Text style={[styles.heroTitle, { color: colors.primary }]}>magico?</Text>
          </View>
        </Animated.View>

        {/* STATS PILLS */}
        <Animated.View entering={FadeInDown.delay(100).duration(400)} style={styles.statsRow}>
          <View style={styles.statPill}>
            <AnimatedCount value={history.length} style={styles.statNum} />
            <Text style={styles.statLabel}>PROFILI</Text>
          </View>
          <View style={styles.statPill}>
            <AnimatedCount value={posts.length} style={styles.statNum} />
            <Text style={styles.statLabel}>POST</Text>
          </View>
          <View style={styles.statPill}>
            <Text style={styles.statNum}>11</Text>
            <Text style={styles.statLabel}>OBIETTIVI</Text>
          </View>
        </Animated.View>

        {/* GOALS HORIZONTAL SCROLL — stile aura avatar */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <Text style={styles.sectionLabel}>I TUOI OBIETTIVI</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingRight: 24 }}>
            {GOALS.slice(0, 6).map((g, i) => (
              <Animated.View key={g.id} entering={FadeInDown.delay(250 + i * 60).duration(400)}>
                <GradientAvatar
                  emoji={g.emoji}
                  gradient={g.gradient}
                  label={g.label}
                  onPress={() => navigation.navigate('Details', { goal: g })}
                />
              </Animated.View>
            ))}
            <Animated.View entering={FadeInDown.delay(610).duration(400)}>
              <View style={{ alignItems: 'center', gap: 6 }}>
                <PressableScale onPress={() => navigation.navigate('Goals')}>
                  <View style={styles.moreAvatar}>
                    <Text style={{ color: colors.textMuted, fontSize: 22, fontWeight: '300' }}>+</Text>
                  </View>
                </PressableScale>
                <Text style={{ fontSize: 11, color: colors.textMuted, fontWeight: '500' }}>Tutti</Text>
              </View>
            </Animated.View>
          </ScrollView>
        </Animated.View>

        {/* CTA PRINCIPALE */}
        <Animated.View entering={FadeInDown.delay(300).duration(400)} style={{ marginTop: 24 }}>
          <PressableScale onPress={() => navigation.navigate('Goals')}>
            <LinearGradient
              colors={[colors.primary, colors.primaryGlow]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.ctaCard}
            >
              <View style={styles.ctaIcon}>
                <Text style={{ fontSize: 22, color: colors.text }}>✦</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.ctaTitle}>Nuovo profilo AI</Text>
                <Text style={styles.ctaSub}>Genera in 10 secondi</Text>
              </View>
              <Text style={styles.ctaArrow}>→</Text>
            </LinearGradient>
          </PressableScale>
        </Animated.View>

        {/* SECONDARY ACTIONS */}
        <Animated.View entering={FadeInDown.delay(360).duration(400)} style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          <PressableScale style={{ flex: 1 }} onPress={() => navigation.navigate('ContentStudio')}>
            <View style={styles.secondaryCard}>
              <Text style={styles.secondaryEmoji}>🎨</Text>
              <Text style={styles.secondaryTitle}>Studio</Text>
              <Text style={styles.secondarySub}>{posts.length} post</Text>
            </View>
          </PressableScale>
          <PressableScale style={{ flex: 1 }} onPress={() => navigation.navigate('History')}>
            <View style={styles.secondaryCard}>
              <Text style={styles.secondaryEmoji}>📚</Text>
              <Text style={styles.secondaryTitle}>Cronologia</Text>
              <Text style={styles.secondarySub}>{history.length} profili</Text>
            </View>
          </PressableScale>
        </Animated.View>

      </ScrollView>
      <StatusBar style="light" />
    </View>
  );
}

// ╔════════════════════════════╗
// ║  GOALS SCREEN             ║
// ╚════════════════════════════╝
function GoalsScreen({ navigation }) {
  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <AppHeader showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Animated.View entering={FadeInDown.duration(400)}>
          <Text style={styles.heroEyebrow}>STEP 1 DI 3</Text>
          <Text style={styles.heroTitle}>Cosa vuoi</Text>
          <Text style={[styles.heroTitle, { color: colors.primary }]}>ottenere?</Text>
          <Text style={[styles.heroSubtitle, { marginTop: 12, marginBottom: 24 }]}>
            Tocca l'obiettivo che ti interessa di più.
          </Text>
        </Animated.View>

        <View style={styles.goalsGrid}>
          {GOALS.map((g, i) => (
            <Animated.View
              key={g.id}
              entering={FadeInDown.delay(100 + i * 50).duration(400)}
              style={styles.goalCardWrap}
            >
              <PressableScale onPress={() => navigation.navigate('Details', { goal: g })}>
                <View style={styles.goalCard}>
                  <LinearGradient
                    colors={g.gradient}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                    style={styles.goalIcon}
                  >
                    <Text style={{ fontSize: 22 }}>{g.emoji}</Text>
                  </LinearGradient>
                  <Text style={styles.goalLabel}>{g.label}</Text>
                </View>
              </PressableScale>
            </Animated.View>
          ))}
        </View>
      </ScrollView>
      <StatusBar style="light" />
    </View>
  );
}

// ╔════════════════════════════╗
// ║  DETAILS SCREEN           ║
// ╚════════════════════════════╝
function DetailsScreen({ route, navigation }) {
  const { goal } = route.params;
  const { userName } = useApp();
  const [nome, setNome] = useState(userName || '');
  const [fieldValues, setFieldValues] = useState(
    goal.fields.reduce((acc, f) => ({ ...acc, [f.key]: '' }), {})
  );
  const updateField = (key, value) => setFieldValues(prev => ({ ...prev, [key]: value }));
  const handleContinue = () => {
    if (!nome.trim()) { alert('Scrivi almeno il tuo nome!'); return; }
    navigation.navigate('Results', { goal, data: { nome, ...fieldValues } });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <AppHeader showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">

        {/* GOAL BANNER */}
        <Animated.View entering={FadeInDown.duration(400)}>
          <View style={styles.goalBanner}>
            <LinearGradient
              colors={goal.gradient}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.goalBannerIcon}
            >
              <Text style={{ fontSize: 22 }}>{goal.emoji}</Text>
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerLabel}>OBIETTIVO</Text>
              <Text style={styles.bannerText}>{goal.label}</Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(400)}>
          <Text style={styles.heroEyebrow}>STEP 2 DI 3</Text>
          <Text style={styles.heroTitle}>Parlami</Text>
          <Text style={[styles.heroTitle, { color: colors.primary }]}>di te</Text>
          <Text style={[styles.heroSubtitle, { marginTop: 12, marginBottom: 24 }]}>
            Più dettagli dai, migliore sarà il profilo.
          </Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(140).duration(400)}>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>NOME</Text>
            <TextInput
              style={styles.input}
              placeholder="Es: Marco Rossi"
              placeholderTextColor={colors.textDim}
              value={nome}
              onChangeText={setNome}
            />
          </View>
        </Animated.View>

        {goal.fields.map((f, i) => (
          <Animated.View key={f.key} entering={FadeInDown.delay(180 + i * 60).duration(400)}>
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>{f.label}</Text>
              <TextInput
                style={[styles.input, f.multi && styles.inputMulti]}
                placeholder={f.placeholder}
                placeholderTextColor={colors.textDim}
                value={fieldValues[f.key]}
                onChangeText={(v) => updateField(f.key, v)}
                multiline={!!f.multi}
              />
            </View>
          </Animated.View>
        ))}

        <Animated.View entering={FadeInDown.delay(500).duration(400)}>
          <PressableScale onPress={handleContinue} style={{ marginTop: 12 }}>
            <LinearGradient
              colors={[colors.primary, colors.primaryGlow]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.btnGradient}
            >
              <Text style={styles.btnGradientText}>Genera con AI ✨</Text>
            </LinearGradient>
          </PressableScale>
        </Animated.View>

      </ScrollView>
      <StatusBar style="light" />
    </View>
  );
}

// ╔════════════════════════════╗
// ║  RESULTS + CHAT           ║
// ╚════════════════════════════╝
function ResultsScreen({ route, navigation }) {
  const params = route.params;
  const { addToHistory, updateHistoryItem } = useApp();

  const fromHistory = !!params.historyItem;
  const goal = fromHistory ? getGoalById(params.historyItem.goalId) : params.goal;
  const data = fromHistory ? params.historyItem.data : params.data;
  const savedResult = fromHistory ? params.historyItem.result : null;
  const savedTone = fromHistory ? params.historyItem.tone : 'professionale';
  const historyId = fromHistory ? params.historyItem.id : null;
  const savedChat = fromHistory ? (params.historyItem.chatMessages || []) : [];

  const [tone, setTone] = useState(savedTone);
  const [loading, setLoading] = useState(!fromHistory);
  const [result, setResult] = useState(savedResult);
  const [error, setError] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [currentHistoryId, setCurrentHistoryId] = useState(historyId);
  const [chatMessages, setChatMessages] = useState(savedChat);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [showBurst, setShowBurst] = useState(false);
  const hasSaved = useRef(false);

  const tones = [
    { id: 'professionale', label: 'Pro', emoji: '💼' },
    { id: 'divertente',    label: 'Fun', emoji: '😄' },
    { id: 'ispirazionale', label: 'Inspire', emoji: '✨' },
    { id: 'diretto',       label: 'Direct', emoji: '⚡' },
  ];

  const suggestions = [
    'Più corta',
    'Più personalità',
    'Tono divertente',
    'Titolo più d\'impatto',
  ];

  const generate = async () => {
    setLoading(true); setError(''); setResult(null);
    try {
      const details = goal.fields.map(f => `- ${f.label}: ${data[f.key] || 'non specificato'}`).join('\n');
      const prompt = `Sei un esperto di personal branding. L'utente vuole ${goal.context}.
Tono richiesto: ${tone}
Dati utente:
- Nome: ${data.nome}
${details}

Crea un profilo ottimizzato con il tono "${tone}". Rispondi SOLO con JSON valido:
{"titolo":"headline","bio":"bio di 3-4 paragrafi","consiglio1":"primo","consiglio2":"secondo","consiglio3":"terzo"}`;

      const res = await fetch(API_BASE_URL + '/api/groq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          max_tokens: 1200,
          messages: [{ role: 'user', content: prompt }]
        })
      });
      if (!res.ok) throw new Error('Errore API: ' + res.status);
      const json = await res.json();
      const text = cleanAIJson(json.choices[0].message.content);
      const parsedResult = JSON.parse(text);
      setResult(parsedResult);

      // Particle burst quando completato!
      setShowBurst(prev => !prev);

      if (!hasSaved.current && !fromHistory) {
        const newId = addToHistory({
          goalId: goal.id, goalLabel: goal.label, goalEmoji: goal.emoji,
          data, tone, result: parsedResult,
        });
        setCurrentHistoryId(newId);
        hasSaved.current = true;
      }
    } catch (e) { setError(e.message); }
    setLoading(false);
  };

  const sendChatMessage = async (customMessage) => {
    const message = (customMessage || chatInput).trim();
    if (!message || chatLoading || !result) return;

    const userMsg = { role: 'user', content: message, timestamp: Date.now() };
    const newMessages = [...chatMessages, userMsg];
    setChatMessages(newMessages);
    setChatInput('');
    setChatLoading(true);

    try {
      const details = goal.fields.map(f => `- ${f.label}: ${data[f.key] || 'non specificato'}`).join('\n');
      const currentProfile = JSON.stringify(result);
      const systemPrompt = `Sei un esperto di personal branding che aiuta l'utente a perfezionare il suo profilo.
Obiettivo: ${goal.context}
Dati utente:
- Nome: ${data.nome}
${details}

Profilo ATTUALE:
${currentProfile}

Rispondi SEMPRE con JSON:
{"risposta":"breve messaggio, max 2 righe","titolo":"...","bio":"...","consiglio1":"...","consiglio2":"...","consiglio3":"..."}`;

      const apiMessages = [
        { role: 'system', content: systemPrompt },
        ...newMessages.map(m => ({ role: m.role, content: m.content }))
      ];

      const res = await fetch(API_BASE_URL + '/api/groq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'llama-3.3-70b-versatile', max_tokens: 1500, messages: apiMessages })
      });
      if (!res.ok) throw new Error('Errore API: ' + res.status);
      const json = await res.json();
      const text = cleanAIJson(json.choices[0].message.content);
      const parsed = JSON.parse(text);

      const aiMsg = { role: 'assistant', content: parsed.risposta || 'Fatto!', timestamp: Date.now() };
      const finalMessages = [...newMessages, aiMsg];
      setChatMessages(finalMessages);

      const newResult = {
        titolo: parsed.titolo || result.titolo,
        bio: parsed.bio || result.bio,
        consiglio1: parsed.consiglio1 || result.consiglio1,
        consiglio2: parsed.consiglio2 || result.consiglio2,
        consiglio3: parsed.consiglio3 || result.consiglio3,
      };
      setResult(newResult);
      setShowBurst(prev => !prev);

      if (currentHistoryId) {
        updateHistoryItem(currentHistoryId, { result: newResult, chatMessages: finalMessages });
      }
    } catch (e) {
      const errorMsg = { role: 'assistant', content: '⚠️ ' + e.message, timestamp: Date.now(), isError: true };
      setChatMessages([...newMessages, errorMsg]);
    }
    setChatLoading(false);
  };

  const clearChat = () => {
    if (confirm('Cancellare la conversazione?')) {
      setChatMessages([]);
      if (currentHistoryId) updateHistoryItem(currentHistoryId, { chatMessages: [] });
    }
  };

  const copyText = async (key, text) => {
    try {
      if (navigator?.clipboard) await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(''), 2000);
    } catch (e) { alert('Copia non supportata'); }
  };

  useEffect(() => { if (!fromHistory) generate(); }, []);

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <AppHeader showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">

        {/* PROGRESS */}
        <Animated.View entering={FadeIn.duration(300)} style={styles.progress}>
          <View style={[styles.progressBar, { backgroundColor: colors.primary }]} />
          <View style={[styles.progressBar, { backgroundColor: colors.primary }]} />
          <LinearGradient
            colors={[colors.primary, colors.primaryGlow]}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
            style={[styles.progressBar, { flex: 1 }]}
          />
        </Animated.View>

        {/* GOAL BANNER */}
        <Animated.View entering={FadeInDown.delay(80).duration(400)}>
          <View style={styles.goalBanner}>
            <LinearGradient
              colors={goal.gradient}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.goalBannerIcon}
            >
              <Text style={{ fontSize: 22 }}>{goal.emoji}</Text>
            </LinearGradient>
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerLabel}>PROFILO PER</Text>
              <Text style={styles.bannerText}>{goal.label}</Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(120).duration(400)}>
          <Text style={styles.heroEyebrow}>RISULTATI ✨</Text>
          <Text style={styles.heroTitle}>Ciao {data.nome}!</Text>
          <Text style={[styles.heroSubtitle, { marginTop: 8, marginBottom: 20 }]}>
            Cambia tono o chatta con l'AI per perfezionare.
          </Text>
        </Animated.View>

        {/* TONI */}
        <Animated.View entering={FadeInDown.delay(160).duration(400)} style={styles.toneRow}>
          {tones.map(t => (
            <PressableScale key={t.id} onPress={() => setTone(t.id)} style={{ flex: 1 }}>
              <View style={[styles.toneBtn, tone === t.id && styles.toneBtnActive]}>
                <Text style={styles.toneEmoji}>{t.emoji}</Text>
                <Text style={[styles.toneLabel, tone === t.id && styles.toneLabelActive]}>{t.label}</Text>
              </View>
            </PressableScale>
          ))}
        </Animated.View>

        {/* LOADING */}
        {loading && (
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>L'AI sta scrivendo...</Text>
          </View>
        )}

        {error !== '' && (
          <View style={styles.errorBox}><Text style={styles.errorText}>⚠️ {error}</Text></View>
        )}

        {/* RISULTATI */}
        {result && (
          <View style={{ position: 'relative' }}>
            <View style={{ position: 'absolute', top: 80, left: '50%', zIndex: 10, pointerEvents: 'none' }}>
              <ParticleBurst trigger={showBurst} />
            </View>

            {[
              { key: 'titolo', label: '✨ HEADLINE', text: result.titolo, special: true },
              { key: 'bio',    label: 'BIO COMPLETA', text: result.bio },
              { key: 'tips',   label: '3 CONSIGLI PRATICI', text: `1. ${result.consiglio1}\n\n2. ${result.consiglio2}\n\n3. ${result.consiglio3}` },
            ].map((r, i) => (
              <Animated.View key={r.key} entering={FadeInDown.delay(i * 100).duration(400)}>
                <View style={[styles.resultCard, r.special && styles.resultCardSpecial]}>
                  <View style={styles.resultHead}>
                    <Text style={styles.resultLabel}>{r.label}</Text>
                    <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
                      <View style={styles.aiBadge}>
                        <Text style={styles.aiBadgeText}>AI</Text>
                      </View>
                      <PressableScale onPress={() => copyText(r.key, r.text)}>
                        <View style={[styles.copyBtn, copiedKey === r.key && styles.copyBtnOk]}>
                          <Text style={[styles.copyBtnText, copiedKey === r.key && styles.copyBtnTextOk]}>
                            {copiedKey === r.key ? '✓' : 'Copia'}
                          </Text>
                        </View>
                      </PressableScale>
                    </View>
                  </View>
                  <Text style={[styles.resultText, r.special && styles.resultTextSpecial]}>{r.text}</Text>
                </View>
              </Animated.View>
            ))}

            {/* CHAT SECTION */}
            <Animated.View entering={FadeInDown.delay(400).duration(400)}>
              <View style={styles.chatSection}>
                <View style={styles.chatHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.chatTitle}>💬 Chat con l'AI</Text>
                    <Text style={styles.chatSub}>Modifica conversando</Text>
                  </View>
                  {chatMessages.length > 0 && (
                    <PressableScale onPress={clearChat}>
                      <Text style={styles.chatClear}>🗑️</Text>
                    </PressableScale>
                  )}
                </View>

                {chatMessages.length === 0 && (
                  <View style={styles.suggestionsRow}>
                    {suggestions.map((s, i) => (
                      <Animated.View key={s} entering={FadeInDown.delay(i * 60).duration(300)}>
                        <PressableScale onPress={() => sendChatMessage(s)}>
                          <View style={styles.suggestionChip}>
                            <Text style={styles.suggestionText}>{s}</Text>
                          </View>
                        </PressableScale>
                      </Animated.View>
                    ))}
                  </View>
                )}

                {chatMessages.length > 0 && (
                  <View style={styles.chatMessages}>
                    {chatMessages.map((msg, idx) => (
                      <Animated.View key={idx} entering={FadeInDown.duration(300)}>
                        {msg.role === 'user' ? (
                          <LinearGradient
                            colors={[colors.primary, colors.primaryGlow]}
                            start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                            style={[styles.chatBubble, styles.chatBubbleUser]}
                          >
                            <Text style={styles.chatTextUser}>{msg.content}</Text>
                          </LinearGradient>
                        ) : (
                          <View style={[styles.chatBubble, styles.chatBubbleAI]}>
                            <Text style={[styles.chatTextAI, msg.isError && { color: colors.danger }]}>{msg.content}</Text>
                          </View>
                        )}
                      </Animated.View>
                    ))}
                    {chatLoading && (
                      <View style={[styles.chatBubble, styles.chatBubbleAI]}>
                        <ActivityIndicator size="small" color={colors.primary} />
                      </View>
                    )}
                  </View>
                )}

                <View style={styles.chatInputRow}>
                  <TextInput
                    style={styles.chatInput}
                    placeholder="Messaggio..."
                    placeholderTextColor={colors.textDim}
                    value={chatInput}
                    onChangeText={setChatInput}
                    onSubmitEditing={() => sendChatMessage()}
                    editable={!chatLoading}
                    returnKeyType="send"
                  />
                  <PressableScale onPress={() => sendChatMessage()} disabled={!chatInput.trim() || chatLoading}>
                    <LinearGradient
                      colors={chatInput.trim() && !chatLoading ? [colors.primary, colors.primaryGlow] : [colors.border, colors.border]}
                      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                      style={styles.chatSendBtn}
                    >
                      <Text style={styles.chatSendText}>↑</Text>
                    </LinearGradient>
                  </PressableScale>
                </View>
              </View>
            </Animated.View>

            {/* SOCIAL STRATEGY CTA */}
            <Animated.View entering={FadeInDown.delay(500).duration(400)}>
              <PressableScale onPress={() => navigation.navigate('SocialStrategy', { goal, data, historyId: currentHistoryId })}>
                <LinearGradient
                  colors={[colors.primary, colors.primaryGlow]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                  style={styles.ctaCard}
                >
                  <View style={styles.ctaIcon}>
                    <Text style={{ fontSize: 22 }}>📱</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.ctaTitle}>Strategia Social</Text>
                    <Text style={styles.ctaSub}>Foto, timing, contenuti, crescita</Text>
                  </View>
                  <Text style={styles.ctaArrow}>→</Text>
                </LinearGradient>
              </PressableScale>
            </Animated.View>
          </View>
        )}

        {/* AZIONE FINALE */}
        {!fromHistory && result && (
          <Animated.View entering={FadeInDown.delay(600).duration(400)}>
            <PressableScale onPress={generate} disabled={loading} style={{ marginTop: 16 }}>
              <View style={styles.btnSecondary}>
                <Text style={styles.btnSecondaryText}>{loading ? 'Attendere...' : '↻ Rigenera'}</Text>
              </View>
            </PressableScale>
          </Animated.View>
        )}

      </ScrollView>
      <StatusBar style="light" />
    </View>
  );
}

// ╔════════════════════════════╗
// ║  SOCIAL STRATEGY          ║
// ╚════════════════════════════╝
function SocialStrategyScreen({ route, navigation }) {
  const { goal, data, historyId } = route.params;
  const { history, updateHistoryItem } = useApp();
  const savedItem = history.find(h => h.id === historyId);
  const savedStrategy = savedItem?.socialStrategy || {};

  const [selectedSocial, setSelectedSocial] = useState(null);
  const [loading, setLoading] = useState(false);
  const [strategy, setStrategy] = useState(null);
  const [error, setError] = useState('');
  const [expandedKey, setExpandedKey] = useState(null);

  const generateStrategy = async (social) => {
    setSelectedSocial(social);
    setError('');
    setStrategy(null);
    if (savedStrategy[social.id]) {
      setStrategy(savedStrategy[social.id]);
      return;
    }
    setLoading(true);
    try {
      const details = goal.fields.map(f => `- ${f.label}: ${data[f.key] || 'non specificato'}`).join('\n');
      const prompt = `Sei un esperto di social media marketing.
Crea una strategia ${social.label} completa per ${goal.context}.

Dati utente:
- Nome: ${data.nome}
${details}

Rispondi SOLO con JSON valido:
{
"foto": {"breve":"consiglio 2 righe","dettaglio":"spiegazione 4-6 righe con esempi"},
"timing": {"breve":"...","dettaglio":"..."},
"contenuti": {"breve":"...","dettaglio":"..."},
"crescita": {"breve":"...","dettaglio":"..."},
"monetizzazione": {"breve":"...","dettaglio":"..."}
}`;
      const res = await fetch(API_BASE_URL + '/api/groq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'llama-3.3-70b-versatile', max_tokens: 2500, messages: [{ role: 'user', content: prompt }] })
      });
      if (!res.ok) throw new Error('Errore API: ' + res.status);
      const json = await res.json();
      const text = cleanAIJson(json.choices[0].message.content);
      const parsed = JSON.parse(text);
      setStrategy(parsed);
      if (historyId) {
        const updated = { ...savedStrategy, [social.id]: parsed };
        updateHistoryItem(historyId, { socialStrategy: updated });
      }
    } catch (e) { setError(e.message); }
    setLoading(false);
  };

  const sections = [
    { key: 'foto',           emoji: '📸', label: 'Foto & Immagini' },
    { key: 'timing',         emoji: '⏰', label: 'Timing & Frequenza' },
    { key: 'contenuti',      emoji: '🎯', label: 'Contenuti & Tono' },
    { key: 'crescita',       emoji: '🚀', label: 'Crescita & Visibilità' },
    { key: 'monetizzazione', emoji: '💰', label: 'Monetizzazione' },
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <AppHeader showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContent}>

        <Animated.View entering={FadeInDown.duration(400)}>
          <Text style={styles.heroEyebrow}>STRATEGIA SOCIAL 📱</Text>
          <Text style={styles.heroTitle}>Crea la tua</Text>
          <Text style={[styles.heroTitle, { color: colors.primary }]}>presenza</Text>
          <Text style={[styles.heroSubtitle, { marginTop: 12, marginBottom: 24 }]}>
            Scegli un social per una strategia su misura.
          </Text>
        </Animated.View>

        <View style={styles.socialGrid}>
          {SOCIALS.map((s, i) => (
            <Animated.View key={s.id} entering={FadeInDown.delay(80 + i * 60).duration(400)} style={{ width: '48%' }}>
              <PressableScale onPress={() => generateStrategy(s)}>
                <View style={[
                  styles.socialCard,
                  selectedSocial?.id === s.id && { borderColor: colors.primary, borderWidth: 2 }
                ]}>
                  <Text style={styles.socialCardEmoji}>{s.emoji}</Text>
                  <Text style={styles.socialCardLabel}>{s.label}</Text>
                  {savedStrategy[s.id] && (
                    <View style={styles.savedBadge}>
                      <Text style={styles.savedBadgeText}>✓</Text>
                    </View>
                  )}
                </View>
              </PressableScale>
            </Animated.View>
          ))}
        </View>

        {loading && (
          <View style={[styles.loadingBox, { marginTop: 20 }]}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>Creo la strategia {selectedSocial?.label}...</Text>
          </View>
        )}

        {error !== '' && (
          <View style={[styles.errorBox, { marginTop: 20 }]}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        )}

        {strategy && !loading && selectedSocial && (
          <View style={{ marginTop: 20 }}>
            {sections.map((s, i) => {
              const item = strategy[s.key];
              if (!item) return null;
              const isOpen = expandedKey === s.key;
              return (
                <Animated.View key={s.key} entering={FadeInDown.delay(i * 80).duration(400)}>
                  <PressableScale onPress={() => setExpandedKey(isOpen ? null : s.key)}>
                    <View style={styles.strategyCard}>
                      <View style={styles.strategyHeader}>
                        <Text style={styles.strategyEmoji}>{s.emoji}</Text>
                        <Text style={styles.strategyLabel}>{s.label}</Text>
                        <Text style={styles.strategyChevron}>{isOpen ? '▲' : '▼'}</Text>
                      </View>
                      <Text style={styles.strategyBrief}>{item.breve}</Text>
                      {isOpen && item.dettaglio && (
                        <Animated.View entering={FadeInDown.duration(300)} style={styles.strategyDetail}>
                          <Text style={styles.strategyDetailLabel}>DETTAGLI</Text>
                          <Text style={styles.strategyDetailText}>{item.dettaglio}</Text>
                        </Animated.View>
                      )}
                    </View>
                  </PressableScale>
                </Animated.View>
              );
            })}

            <PressableScale onPress={() => generateStrategy(selectedSocial)} style={{ marginTop: 12 }}>
              <View style={styles.btnSecondary}>
                <Text style={styles.btnSecondaryText}>↻ Rigenera</Text>
              </View>
            </PressableScale>
          </View>
        )}

      </ScrollView>
      <StatusBar style="light" />
    </View>
  );
}

// ╔════════════════════════════╗
// ║  CONTENT STUDIO           ║
// ╚════════════════════════════╝
function ContentStudioScreen({ navigation }) {
  const { posts, deletePost } = useApp();
  const [activeSocial, setActiveSocial] = useState('instagram');
  const indicatorPos = useSharedValue(0);

  const filteredPosts = posts.filter(p => p.socialId === activeSocial);
  const countBySocial = (id) => posts.filter(p => p.socialId === id).length;

  useEffect(() => {
    const idx = SOCIALS.findIndex(s => s.id === activeSocial);
    indicatorPos.value = withSpring(idx, { damping: 28, stiffness: 400 });
  }, [activeSocial]);

  const handleDelete = (id, e) => {
    e.stopPropagation?.();
    if (confirm('Eliminare questo post?')) deletePost(id);
  };

  const getStatusBadge = (post) => {
    if (post.status === 'published') return { label: '✓ Pubblicato', color: colors.success };
    if (post.status === 'scheduled' && post.scheduledAt) return { label: `⏰ ${formatDateTime(post.scheduledAt)}`, color: colors.primary };
    return { label: '📝 Bozza', color: colors.textMuted };
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <AppHeader showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContent}>

        <Animated.View entering={FadeInDown.duration(400)}>
          <Text style={styles.heroEyebrow}>STUDIO CONTENUTI 🎨</Text>
          <Text style={styles.heroTitle}>I tuoi</Text>
          <Text style={[styles.heroTitle, { color: colors.primary }]}>post social</Text>
          <Text style={[styles.heroSubtitle, { marginTop: 12, marginBottom: 24 }]}>
            Crea, modifica e programma i tuoi contenuti.
          </Text>
        </Animated.View>

        {/* TAB SOCIAL con indicatore animato */}
        <Animated.View entering={FadeInDown.delay(80).duration(400)}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabsRow}>
            {SOCIALS.map((s, i) => {
              const count = countBySocial(s.id);
              const active = activeSocial === s.id;
              return (
                <PressableScale key={s.id} onPress={() => setActiveSocial(s.id)}>
                  <View style={[styles.tabBtn, active && styles.tabBtnActive]}>
                    <Text style={styles.tabEmoji}>{s.emoji}</Text>
                    <Text style={[styles.tabLabel, active && styles.tabLabelActive]}>{s.label}</Text>
                    {count > 0 && (
                      <View style={[styles.tabBadge, active && { backgroundColor: colors.bg }]}>
                        <Text style={[styles.tabBadgeText, active && { color: colors.primary }]}>{count}</Text>
                      </View>
                    )}
                  </View>
                </PressableScale>
              );
            })}
          </ScrollView>
        </Animated.View>

        {/* NEW POST BUTTON con FAB rotation */}
        <Animated.View entering={FadeInDown.delay(160).duration(400)} style={{ marginTop: 16 }}>
          <PressableRotate onPress={() => navigation.navigate('PostEditor', { socialId: activeSocial })}>
            <LinearGradient
              colors={[colors.primary, colors.primaryGlow]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.newPostBtn}
            >
              <Text style={styles.newPostEmoji}>+</Text>
              <Text style={styles.newPostText}>Nuovo post {getSocialById(activeSocial).label}</Text>
            </LinearGradient>
          </PressableRotate>
        </Animated.View>

        {/* LISTA POST con stagger */}
        {filteredPosts.length === 0 ? (
          <Animated.View entering={FadeInDown.delay(240).duration(400)}>
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>📭</Text>
              <Text style={styles.emptyTitle}>Nessun post ancora</Text>
              <Text style={styles.emptyDesc}>Crea il tuo primo post {getSocialById(activeSocial).label}.</Text>
            </View>
          </Animated.View>
        ) : (
          <View style={{ marginTop: 16, gap: 10 }}>
            {filteredPosts.map((post, i) => {
              const badge = getStatusBadge(post);
              return (
                <Animated.View key={post.id} entering={FadeInDown.delay(i * 60).duration(400)}>
                  <PressableScale onPress={() => navigation.navigate('PostEditor', { postId: post.id })}>
                    <View style={styles.postCard}>
                      {post.imageUri ? (
                        <Image source={{ uri: post.imageUri }} style={styles.postThumb} />
                      ) : (
                        <View style={[styles.postThumb, { alignItems: 'center', justifyContent: 'center' }]}>
                          <Text style={{ fontSize: 24 }}>📝</Text>
                        </View>
                      )}
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.postStatus, { color: badge.color }]}>{badge.label}</Text>
                        <Text style={styles.postPreview} numberOfLines={2}>
                          {post.caption || '(Senza testo)'}
                        </Text>
                        <Text style={styles.postDate}>Creato {formatDate(post.createdAt)}</Text>
                      </View>
                      <PressableScale onPress={(e) => handleDelete(post.id, e)}>
                        <Text style={styles.deleteBtnText}>🗑️</Text>
                      </PressableScale>
                    </View>
                  </PressableScale>
                </Animated.View>
              );
            })}
          </View>
        )}

      </ScrollView>
      <StatusBar style="light" />
    </View>
  );
}

// ╔════════════════════════════╗
// ║  POST EDITOR              ║
// ╚════════════════════════════╝
function PostEditorScreen({ route, navigation }) {
  const { socialId, postId } = route.params || {};
  const { posts, addPost, updatePost, notifications: notifEnabled } = useApp();

  const existingPost = postId ? posts.find(p => p.id === postId) : null;
  const social = getSocialById(existingPost?.socialId || socialId || 'instagram');

  const [caption, setCaption] = useState(existingPost?.caption || '');
  const [hashtags, setHashtags] = useState(existingPost?.hashtags || '');
  const [imageUri, setImageUri] = useState(existingPost?.imageUri || null);
  const [idea, setIdea] = useState(existingPost?.idea || '');
  const [scheduledAt, setScheduledAt] = useState(existingPost?.scheduledAt || null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [currentId, setCurrentId] = useState(postId || null);

  const pickImage = async () => {
    try {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') { alert('Permesso galleria necessario'); return; }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false, quality: 0.8,
      });
      if (!result.canceled && result.assets && result.assets[0]) {
        navigation.navigate('PhotoEditor', {
          imageUri: result.assets[0].uri,
          socialId: social.id,
          onDone: (editedUri) => setImageUri(editedUri),
        });
      }
    } catch (e) { alert('Errore: ' + e.message); }
  };

  const editCurrentImage = () => {
    if (!imageUri) return;
    navigation.navigate('PhotoEditor', {
      imageUri, socialId: social.id,
      onDone: (editedUri) => setImageUri(editedUri),
    });
  };

  const generateFromIdea = async () => {
    if (!idea.trim()) { alert('Scrivi una tua idea!'); return; }
    setGenerating(true); setError('');
    try {
      const prompt = `Sei un social media manager esperto di ${social.label}.
Crea un post basato su: "${idea}"
Caption max ${social.maxChars} caratteri. 5-10 hashtag.
Rispondi SOLO con JSON: {"caption":"testo","hashtags":"#tag1 #tag2 ..."}`;
      const res = await fetch(API_BASE_URL + '/api/groq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: 'llama-3.3-70b-versatile', max_tokens: 1200, messages: [{ role: 'user', content: prompt }] })
      });
      if (!res.ok) throw new Error('Errore API: ' + res.status);
      const json = await res.json();
      const text = cleanAIJson(json.choices[0].message.content);
      const parsed = JSON.parse(text);
      setCaption(parsed.caption || '');
      setHashtags(parsed.hashtags || '');
    } catch (e) { setError(e.message); }
    setGenerating(false);
  };

  const generateFromImage = async () => {
    if (!imageUri) { alert('Carica prima una foto!'); return; }
    setGenerating(true); setError('');
    try {
      let base64Image = imageUri;
      if (!imageUri.startsWith('data:')) {
        const response = await fetch(imageUri);
        const blob = await response.blob();
        base64Image = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      }
      const prompt = `Analizza questa immagine e crea un post ${social.label}${idea ? `. Contesto: "${idea}"` : ''}.
Caption max ${social.maxChars} caratteri. 5-10 hashtag.
Rispondi SOLO con JSON: {"caption":"testo","hashtags":"#tag1 #tag2 ..."}`;
      const res = await fetch(API_BASE_URL + '/api/groq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'meta-llama/llama-4-scout-17b-16e-instruct',
          max_tokens: 1200,
          messages: [{
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              { type: 'image_url', image_url: { url: base64Image } }
            ]
          }]
        })
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(`Analisi foto non disponibile (${res.status}). Prova "Genera da idea". ${errText.substring(0, 100)}`);
      }
      const json = await res.json();
      const text = cleanAIJson(json.choices[0].message.content);
      const parsed = JSON.parse(text);
      setCaption(parsed.caption || '');
      setHashtags(parsed.hashtags || '');
    } catch (e) { setError(e.message); }
    setGenerating(false);
  };

  const scheduleNotification = async (dateMs) => {
    try {
      if (!notifEnabled) return;
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') return;
      const triggerDate = new Date(dateMs - 10 * 60 * 1000);
      if (triggerDate <= new Date()) return;
      await Notifications.scheduleNotificationAsync({
        content: {
          title: `📱 È ora di postare su ${social.label}!`,
          body: caption.substring(0, 80) + (caption.length > 80 ? '...' : ''),
        },
        trigger: triggerDate,
      });
    } catch (e) { console.log('Notification error:', e); }
  };

  const savePost = (status = 'draft') => {
    const postData = { socialId: social.id, caption, hashtags, imageUri, idea, scheduledAt, status };
    if (currentId) updatePost(currentId, postData);
    else { const newId = addPost(postData); setCurrentId(newId); }
    return true;
  };

  const handleSaveDraft = () => { savePost('draft'); alert('Bozza salvata! ✅'); navigation.goBack(); };
  const handleSchedule = async () => {
    if (!scheduledAt) { alert('Imposta prima una data!'); return; }
    if (scheduledAt <= Date.now()) { alert('Scegli una data futura!'); return; }
    savePost('scheduled');
    await scheduleNotification(scheduledAt);
    alert(`Programmato per ${formatDateTime(scheduledAt)} ✅`);
    navigation.goBack();
  };

  const handleShare = async () => {
    try {
      const fullText = caption + (hashtags ? '\n\n' + hashtags : '');
      if (navigator?.clipboard) {
        await navigator.clipboard.writeText(fullText);
        alert('📋 Testo copiato! Incollalo su ' + social.label);
      } else {
        const isAvailable = await Sharing.isAvailableAsync();
        if (isAvailable && imageUri) {
          await Sharing.shareAsync(imageUri, { dialogTitle: `Condividi su ${social.label}` });
        } else {
          alert('Copia il testo: ' + fullText);
        }
      }
      savePost('published');
    } catch (e) { alert('Errore: ' + e.message); }
  };

  const [scheduleInput, setScheduleInput] = useState(
    scheduledAt ? new Date(scheduledAt).toISOString().slice(0, 16) : ''
  );
  const updateSchedule = (value) => {
    setScheduleInput(value);
    if (value) {
      const date = new Date(value);
      if (!isNaN(date.getTime())) setScheduledAt(date.getTime());
    } else setScheduledAt(null);
  };

  const charsUsed = caption.length;
  const overLimit = charsUsed > social.maxChars;

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <AppHeader showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">

        {/* SOCIAL BANNER */}
        <Animated.View entering={FadeInDown.duration(400)}>
          <View style={styles.goalBanner}>
            <View style={[styles.goalBannerIcon, { backgroundColor: colors.bgElevated }]}>
              <Text style={{ fontSize: 22 }}>{social.emoji}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.bannerLabel}>POST PER</Text>
              <Text style={styles.bannerText}>{social.label}</Text>
            </View>
          </View>
        </Animated.View>

        {/* FOTO */}
        <Animated.View entering={FadeInDown.delay(80).duration(400)}>
          <Text style={styles.sectionTitle}>📸 Foto (opzionale)</Text>
          {imageUri ? (
            <View style={styles.imagePreviewBox}>
              <Image source={{ uri: imageUri }} style={styles.imagePreview} />
              <View style={styles.imageActionsRow}>
                <PressableScale onPress={editCurrentImage} style={{ flex: 1 }}>
                  <View style={styles.imageActionBtn}>
                    <Text style={styles.imageActionText}>✏️ Modifica</Text>
                  </View>
                </PressableScale>
                <PressableScale onPress={() => setImageUri(null)} style={{ flex: 1 }}>
                  <View style={[styles.imageActionBtn, { borderLeftColor: colors.border, borderLeftWidth: 0.5 }]}>
                    <Text style={styles.imageActionText}>🗑️ Rimuovi</Text>
                  </View>
                </PressableScale>
              </View>
            </View>
          ) : (
            <PressableScale onPress={pickImage}>
              <View style={styles.imagePickerBtn}>
                <Text style={styles.imagePickerEmoji}>📷</Text>
                <Text style={styles.imagePickerText}>Aggiungi foto</Text>
                <Text style={styles.imagePickerSub}>Tocca per scegliere</Text>
              </View>
            </PressableScale>
          )}
        </Animated.View>

        {/* IDEA */}
        <Animated.View entering={FadeInDown.delay(140).duration(400)}>
          <Text style={[styles.sectionTitle, { marginTop: 20 }]}>💭 La tua idea</Text>
          <TextInput
            style={[styles.input, styles.inputMulti]}
            placeholder="Es: Oggi ho lanciato un nuovo progetto..."
            placeholderTextColor={colors.textDim}
            value={idea}
            onChangeText={setIdea}
            multiline
          />

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
            <PressableScale onPress={generateFromIdea} disabled={generating} style={{ flex: 1 }}>
              <LinearGradient
                colors={[colors.primary, colors.primaryGlow]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.aiBtn}
              >
                <Text style={styles.aiBtnText}>🤖 Genera da idea</Text>
              </LinearGradient>
            </PressableScale>
            <PressableScale onPress={generateFromImage} disabled={generating || !imageUri} style={{ flex: 1 }}>
              <View style={[styles.aiBtnAlt, !imageUri && { opacity: 0.4 }]}>
                <Text style={styles.aiBtnAltText}>📸 Analizza foto</Text>
              </View>
            </PressableScale>
          </View>
        </Animated.View>

        {generating && (
          <View style={[styles.loadingBox, { marginTop: 16 }]}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={styles.loadingText}>L'AI sta creando...</Text>
          </View>
        )}

        {error !== '' && (
          <View style={[styles.errorBox, { marginTop: 16 }]}>
            <Text style={styles.errorText}>⚠️ {error}</Text>
          </View>
        )}

        {/* CAPTION */}
        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 20, marginBottom: 8 }}>
            <Text style={[styles.sectionTitle, { marginTop: 0, marginBottom: 0 }]}>✏️ Caption</Text>
            <Text style={[styles.charCount, { color: overLimit ? colors.danger : colors.textMuted }]}>
              {charsUsed} / {social.maxChars}
            </Text>
          </View>
          <TextInput
            style={[styles.input, styles.inputMultiBig, overLimit && { borderColor: colors.danger }]}
            placeholder="Scrivi qui il tuo post..."
            placeholderTextColor={colors.textDim}
            value={caption}
            onChangeText={setCaption}
            multiline
          />
        </Animated.View>

        {/* HASHTAG */}
        <Animated.View entering={FadeInDown.delay(260).duration(400)}>
          <Text style={[styles.sectionTitle, { marginTop: 16 }]}>🏷️ Hashtag</Text>
          <TextInput
            style={styles.input}
            placeholder="#hashtag1 #hashtag2 ..."
            placeholderTextColor={colors.textDim}
            value={hashtags}
            onChangeText={setHashtags}
          />
        </Animated.View>

        {/* PROGRAMMAZIONE */}
        <Animated.View entering={FadeInDown.delay(320).duration(400)}>
          <Text style={[styles.sectionTitle, { marginTop: 20 }]}>📅 Programmazione</Text>
          <Text style={[styles.heroSubtitle, { marginBottom: 10, fontSize: 13 }]}>
            Riceverai una notifica 10 minuti prima.
          </Text>
          {Platform.OS === 'web' ? (
            <input
              type="datetime-local"
              value={scheduleInput}
              onChange={(e) => updateSchedule(e.target.value)}
              style={{
                backgroundColor: colors.bgElevated,
                border: `0.5px solid ${colors.border}`,
                color: colors.text,
                borderRadius: 12,
                padding: 12,
                fontSize: 15,
                fontFamily: 'inherit',
                width: '100%',
                boxSizing: 'border-box',
                colorScheme: 'dark',
              }}
            />
          ) : (
            <TextInput
              style={styles.input}
              placeholder="YYYY-MM-DD HH:MM"
              placeholderTextColor={colors.textDim}
              value={scheduleInput}
              onChangeText={updateSchedule}
            />
          )}
          {scheduledAt && (
            <Text style={{ color: colors.primary, fontSize: 13, marginTop: 8, fontWeight: '500' }}>
              ⏰ {formatDateTime(scheduledAt)}
            </Text>
          )}
        </Animated.View>

        {/* AZIONI */}
        <Animated.View entering={FadeInDown.delay(380).duration(400)} style={{ gap: 10, marginTop: 24 }}>
          <PressableScale onPress={handleShare}>
            <LinearGradient
              colors={[colors.primary, colors.primaryGlow]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.btnGradient}
            >
              <Text style={styles.btnGradientText}>📤 Condividi ora</Text>
            </LinearGradient>
          </PressableScale>
          {scheduledAt && (
            <PressableScale onPress={handleSchedule}>
              <View style={styles.btnSecondary}>
                <Text style={styles.btnSecondaryText}>📅 Programma post</Text>
              </View>
            </PressableScale>
          )}
          <PressableScale onPress={handleSaveDraft}>
            <View style={styles.btnGhost}>
              <Text style={styles.btnGhostText}>💾 Salva bozza</Text>
            </View>
          </PressableScale>
        </Animated.View>

      </ScrollView>
      <StatusBar style="light" />
    </View>
  );
}

// ╔════════════════════════════╗
// ║  PHOTO EDITOR             ║
// ╚════════════════════════════╝
function PhotoEditorScreen({ route, navigation }) {
  const { imageUri: originalUri, socialId, onDone } = route.params;
  const [modifications, setModifications] = useState([]);
  const [currentUri, setCurrentUri] = useState(originalUri);
  const [imageWidth, setImageWidth] = useState(0);
  const [imageHeight, setImageHeight] = useState(0);
  const [processing, setProcessing] = useState(false);
  const [freeCropMode, setFreeCropMode] = useState(false);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [aspect, setAspect] = useState(undefined);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
  const [Cropper, setCropper] = useState(null);

  useEffect(() => {
    if (Platform.OS === 'web') {
      import('react-easy-crop').then(mod => setCropper(() => mod.default))
        .catch(err => console.log('Cropper non disponibile:', err));
    }
  }, []);

  const aspectRatios = [
    { id: 'square',    label: '1:1',  desc: 'Instagram',       ratio: 1 },
    { id: 'portrait',  label: '4:5',  desc: 'Insta verticale', ratio: 4/5 },
    { id: 'story',     label: '9:16', desc: 'TikTok / Reel',   ratio: 9/16 },
    { id: 'landscape', label: '16:9', desc: 'LinkedIn / FB',   ratio: 16/9 },
  ];

  useEffect(() => {
    Image.getSize(originalUri, (w, h) => { setImageWidth(w); setImageHeight(h); }, (err) => console.log(err));
  }, [originalUri]);

  const rebuildFromOriginal = async (newModList) => {
    setProcessing(true);
    try {
      const origDims = await new Promise((resolve, reject) => {
        Image.getSize(originalUri, (w, h) => resolve({ w, h }), reject);
      });
      let curW = origDims.w, curH = origDims.h;
      const actions = [];
      for (const mod of newModList) {
        if (mod.type === 'crop' && mod.ratio) {
          const currentRatio = curW / curH;
          let cropW, cropH, ox, oy;
          if (currentRatio > mod.ratio) { cropH = curH; cropW = curH * mod.ratio; ox = (curW - cropW) / 2; oy = 0; }
          else { cropW = curW; cropH = curW / mod.ratio; ox = 0; oy = (curH - cropH) / 2; }
          actions.push({ crop: { originX: Math.floor(ox), originY: Math.floor(oy), width: Math.floor(cropW), height: Math.floor(cropH) } });
          curW = Math.floor(cropW); curH = Math.floor(cropH);
        } else if (mod.type === 'freeCrop' && mod.area) {
          const a = mod.area;
          actions.push({ crop: { originX: Math.floor(a.x), originY: Math.floor(a.y), width: Math.floor(a.width), height: Math.floor(a.height) } });
          curW = Math.floor(a.width); curH = Math.floor(a.height);
        } else if (mod.type === 'rotate') {
          actions.push({ rotate: mod.deg });
          if (Math.abs(mod.deg) % 180 === 90) { const tmp = curW; curW = curH; curH = tmp; }
        } else if (mod.type === 'flip') {
          actions.push({ flip: mod.dir === 'horizontal' ? ImageManipulator.FlipType.Horizontal : ImageManipulator.FlipType.Vertical });
        }
      }
      let resultUri = originalUri;
      if (actions.length > 0) {
        const result = await ImageManipulator.manipulateAsync(originalUri, actions, { compress: 0.85, format: ImageManipulator.SaveFormat.JPEG });
        resultUri = result.uri;
      }
      setCurrentUri(resultUri);
      Image.getSize(resultUri, (w, h) => { setImageWidth(w); setImageHeight(h); });
    } catch (e) { alert('Errore: ' + e.message); }
    setProcessing(false);
  };

  const addModification = async (mod) => {
    let newList;
    if (mod.type === 'crop' || mod.type === 'freeCrop') {
      newList = [...modifications.filter(m => m.type !== 'crop' && m.type !== 'freeCrop'), mod];
    } else newList = [...modifications, mod];
    setModifications(newList);
    await rebuildFromOriginal(newList);
  };

  const applyCropRatio = (ratio) => addModification({ type: 'crop', ratio });
  const rotate = (deg) => addModification({ type: 'rotate', deg });
  const flip = (dir) => addModification({ type: 'flip', dir });

  const reset = () => {
    if (confirm('Annullare tutte le modifiche?')) {
      setModifications([]); setCurrentUri(originalUri);
      Image.getSize(originalUri, (w, h) => { setImageWidth(w); setImageHeight(h); });
    }
  };

  const onCropComplete = (croppedArea, croppedAreaPx) => setCroppedAreaPixels(croppedAreaPx);

  const applyFreeCrop = async () => {
    if (!croppedAreaPixels) { alert('Sposta o ridimensiona la cornice!'); return; }
    await addModification({ type: 'freeCrop', area: croppedAreaPixels });
    setFreeCropMode(false); setCrop({ x: 0, y: 0 }); setZoom(1);
  };

  const cancelFreeCrop = () => {
    setFreeCropMode(false); setCrop({ x: 0, y: 0 }); setZoom(1); setCroppedAreaPixels(null);
  };

  const saveAndExit = () => { if (onDone) onDone(currentUri); navigation.goBack(); };

  if (freeCropMode && Platform.OS === 'web' && Cropper) {
    return (
      <View style={[styles.container, { backgroundColor: colors.bg }]}>
        <AppHeader showBack onBack={cancelFreeCrop} />
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={styles.heroEyebrow}>RITAGLIO LIBERO ✂️</Text>
          <Text style={styles.heroTitle}>Trascina e</Text>
          <Text style={[styles.heroTitle, { color: colors.primary }]}>ridimensiona</Text>

          <Text style={[styles.sectionLabel, { marginTop: 20 }]}>PROPORZIONI</Text>
          <View style={styles.aspectGrid}>
            <PressableScale onPress={() => setAspect(undefined)} style={{ width: '48%' }}>
              <View style={[styles.aspectBtn, aspect === undefined && { borderColor: colors.primary, borderWidth: 2 }]}>
                <Text style={styles.aspectLabel}>Libero</Text>
                <Text style={styles.aspectDesc}>Senza vincoli</Text>
              </View>
            </PressableScale>
            {aspectRatios.map(a => (
              <PressableScale key={a.id} onPress={() => setAspect(a.ratio)} style={{ width: '48%' }}>
                <View style={[styles.aspectBtn, aspect === a.ratio && { borderColor: colors.primary, borderWidth: 2 }]}>
                  <Text style={styles.aspectLabel}>{a.label}</Text>
                  <Text style={styles.aspectDesc}>{a.desc}</Text>
                </View>
              </PressableScale>
            ))}
          </View>

          <View style={styles.cropperBox}>
            <div style={{ position: 'relative', width: '100%', height: '100%' }}>
              <Cropper
                image={currentUri} crop={crop} zoom={zoom} aspect={aspect}
                onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={onCropComplete} showGrid={true}
              />
            </div>
          </View>

          <Text style={[styles.sectionLabel, { marginTop: 16 }]}>🔍 ZOOM ({zoom.toFixed(1)}x)</Text>
          <View style={[styles.sliderBox]}>
            <input type="range" min={1} max={3} step={0.1} value={zoom}
              onChange={(e) => setZoom(parseFloat(e.target.value))}
              style={{ width: '100%', accentColor: colors.primary }} />
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginTop: 24 }}>
            <PressableScale onPress={cancelFreeCrop} style={{ flex: 1 }}>
              <View style={styles.btnGhost}><Text style={styles.btnGhostText}>← Annulla</Text></View>
            </PressableScale>
            <PressableScale onPress={applyFreeCrop} style={{ flex: 1 }}>
              <LinearGradient
                colors={[colors.primary, colors.primaryGlow]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={styles.btnGradient}
              >
                <Text style={styles.btnGradientText}>✅ Applica</Text>
              </LinearGradient>
            </PressableScale>
          </View>
        </ScrollView>
        <StatusBar style="light" />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <AppHeader showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Animated.View entering={FadeInDown.duration(400)}>
          <Text style={styles.heroEyebrow}>EDITOR FOTO ✏️</Text>
          <Text style={styles.heroTitle}>Ritaglia e</Text>
          <Text style={[styles.heroTitle, { color: colors.primary }]}>perfeziona</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(400)}>
          <View style={styles.editorPreview}>
            {processing && (
              <View style={styles.editorOverlay}><ActivityIndicator size="large" color={colors.primary} /></View>
            )}
            <Image source={{ uri: currentUri }} style={styles.editorImage} resizeMode="contain" />
            {imageWidth > 0 && (
              <Text style={styles.editorDims}>{imageWidth} × {imageHeight}</Text>
            )}
          </View>
        </Animated.View>

        {Platform.OS === 'web' && Cropper && (
          <Animated.View entering={FadeInDown.delay(140).duration(400)}>
            <PressableScale onPress={() => setFreeCropMode(true)} disabled={processing} style={{ marginTop: 4 }}>
              <LinearGradient
                colors={[colors.primary, colors.primaryGlow]}
                start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                style={styles.ctaCard}
              >
                <View style={styles.ctaIcon}>
                  <Text style={{ fontSize: 22 }}>✂️</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.ctaTitle}>Ritaglio libero</Text>
                  <Text style={styles.ctaSub}>Sposta e ridimensiona</Text>
                </View>
                <Text style={styles.ctaArrow}>→</Text>
              </LinearGradient>
            </PressableScale>
          </Animated.View>
        )}

        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <Text style={[styles.sectionLabel, { marginTop: 20 }]}>📐 RITAGLIO RAPIDO</Text>
          <View style={styles.aspectGrid}>
            {aspectRatios.map((a, i) => (
              <PressableScale key={a.id} onPress={() => applyCropRatio(a.ratio)} disabled={processing} style={{ width: '48%' }}>
                <View style={styles.aspectBtn}>
                  <Text style={styles.aspectLabel}>{a.label}</Text>
                  <Text style={styles.aspectDesc}>{a.desc}</Text>
                </View>
              </PressableScale>
            ))}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(260).duration(400)}>
          <Text style={[styles.sectionLabel, { marginTop: 16 }]}>🔄 ROTAZIONE & FLIP</Text>
          <View style={styles.aspectGrid}>
            <PressableScale onPress={() => rotate(-90)} disabled={processing} style={{ width: '48%' }}>
              <View style={styles.editorBtn}><Text style={styles.editorBtnText}>↺ -90°</Text></View>
            </PressableScale>
            <PressableScale onPress={() => rotate(90)} disabled={processing} style={{ width: '48%' }}>
              <View style={styles.editorBtn}><Text style={styles.editorBtnText}>↻ +90°</Text></View>
            </PressableScale>
            <PressableScale onPress={() => flip('horizontal')} disabled={processing} style={{ width: '48%' }}>
              <View style={styles.editorBtn}><Text style={styles.editorBtnText}>↔️ Flip</Text></View>
            </PressableScale>
            <PressableScale onPress={() => flip('vertical')} disabled={processing} style={{ width: '48%' }}>
              <View style={styles.editorBtn}><Text style={styles.editorBtnText}>↕️ Flip</Text></View>
            </PressableScale>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(340).duration(400)} style={{ flexDirection: 'row', gap: 10, marginTop: 24 }}>
          <PressableScale onPress={reset} style={{ flex: 1 }}>
            <View style={styles.btnGhost}><Text style={styles.btnGhostText}>↩️ Reset</Text></View>
          </PressableScale>
          <PressableScale onPress={saveAndExit} disabled={processing} style={{ flex: 1 }}>
            <LinearGradient
              colors={[colors.primary, colors.primaryGlow]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.btnGradient}
            >
              <Text style={styles.btnGradientText}>✅ Applica</Text>
            </LinearGradient>
          </PressableScale>
        </Animated.View>
      </ScrollView>
      <StatusBar style="light" />
    </View>
  );
}

// ╔════════════════════════════╗
// ║  HISTORY                  ║
// ╚════════════════════════════╝
function HistoryScreen({ navigation }) {
  const { history, deleteFromHistory } = useApp();
  const handleDelete = (id) => { if (confirm('Eliminare?')) deleteFromHistory(id); };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <AppHeader showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Animated.View entering={FadeInDown.duration(400)}>
          <Text style={styles.heroEyebrow}>CRONOLOGIA 📚</Text>
          <Text style={styles.heroTitle}>I tuoi</Text>
          <Text style={[styles.heroTitle, { color: colors.primary }]}>profili AI</Text>
          <Text style={[styles.heroSubtitle, { marginTop: 12, marginBottom: 24 }]}>
            {history.length === 0 ? 'Nessun profilo ancora.' : `${history.length} profil${history.length === 1 ? 'o' : 'i'} generati.`}
          </Text>
        </Animated.View>

        {history.length === 0 ? (
          <Animated.View entering={FadeInDown.delay(100).duration(400)}>
            <View style={styles.emptyBox}>
              <Text style={styles.emptyEmoji}>📭</Text>
              <Text style={styles.emptyTitle}>Nessun profilo ancora</Text>
              <Text style={styles.emptyDesc}>Genera il tuo primo profilo.</Text>
              <PressableScale onPress={() => navigation.navigate('Goals')} style={{ marginTop: 16 }}>
                <LinearGradient
                  colors={[colors.primary, colors.primaryGlow]}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.btnGradient}
                >
                  <Text style={styles.btnGradientText}>Crea ora →</Text>
                </LinearGradient>
              </PressableScale>
            </View>
          </Animated.View>
        ) : (
          history.map((item, i) => {
            const goal = getGoalById(item.goalId) || GOALS[0];
            return (
              <Animated.View key={item.id} entering={FadeInDown.delay(i * 60).duration(400)}>
                <PressableScale onPress={() => navigation.navigate('Results', { historyItem: item })}>
                  <View style={styles.historyCard}>
                    <LinearGradient
                      colors={goal.gradient}
                      start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                      style={styles.historyEmojiBox}
                    >
                      <Text style={{ fontSize: 22 }}>{item.goalEmoji}</Text>
                    </LinearGradient>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.historyLabel}>{item.goalLabel.toUpperCase()}</Text>
                      <Text style={styles.historyTitle} numberOfLines={1}>
                        {item.result?.titolo || 'Profilo'}
                      </Text>
                      <Text style={styles.historyDate}>
                        {formatDate(item.createdAt)}
                        {item.chatMessages?.length > 0 && ' · 💬'}
                        {item.socialStrategy && Object.keys(item.socialStrategy).length > 0 && ' · 📱'}
                      </Text>
                    </View>
                    <PressableScale onPress={() => handleDelete(item.id)}>
                      <Text style={styles.deleteBtnText}>🗑️</Text>
                    </PressableScale>
                  </View>
                </PressableScale>
              </Animated.View>
            );
          })
        )}
      </ScrollView>
      <StatusBar style="light" />
    </View>
  );
}

// ╔════════════════════════════╗
// ║  PROFILE                  ║
// ╚════════════════════════════╝
function ProfileScreen({ navigation }) {
  const { userName, setUserName, userEmail, setUserEmail, history, posts } = useApp();
  const [editingName, setEditingName] = useState(userName);
  const [editingEmail, setEditingEmail] = useState(userEmail);

  const save = () => {
    setUserName(editingName); setUserEmail(editingEmail);
    alert('Salvato! ✅');
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <AppHeader showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContent}>

        <Animated.View entering={FadeInDown.duration(400)}>
          <View style={styles.avatarBox}>
            <LinearGradient
              colors={[colors.primary, colors.primaryGlow]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
              style={styles.avatarBig}
            >
              <Text style={styles.avatarEmoji}>{userName ? userName.charAt(0).toUpperCase() : '👤'}</Text>
            </LinearGradient>
            <Text style={styles.avatarName}>{userName || 'Utente Persona'}</Text>
            {userEmail !== '' && <Text style={styles.avatarEmail}>{userEmail}</Text>}
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(400)} style={styles.statsRow}>
          <View style={styles.statPill}>
            <Text style={styles.statNum}>{history.length}</Text>
            <Text style={styles.statLabel}>PROFILI</Text>
          </View>
          <View style={styles.statPill}>
            <Text style={styles.statNum}>{posts.length}</Text>
            <Text style={styles.statLabel}>POST</Text>
          </View>
          <View style={styles.statPill}>
            <Text style={styles.statNum}>11</Text>
            <Text style={styles.statLabel}>OBIETTIVI</Text>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(140).duration(400)}>
          <PressableScale onPress={() => navigation.navigate('ContentStudio')}>
            <View style={styles.listItem}>
              <Text style={styles.listItemEmoji}>🎨</Text>
              <Text style={styles.listItemText}>Studio Contenuti</Text>
              <Text style={styles.listItemArrow}>›</Text>
            </View>
          </PressableScale>
          <PressableScale onPress={() => navigation.navigate('History')}>
            <View style={styles.listItem}>
              <Text style={styles.listItemEmoji}>📚</Text>
              <Text style={styles.listItemText}>Cronologia profili</Text>
              <Text style={styles.listItemArrow}>›</Text>
            </View>
          </PressableScale>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <Text style={[styles.sectionLabel, { marginTop: 24 }]}>IL TUO PROFILO</Text>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>NOME</Text>
            <TextInput style={styles.input} placeholder="Es: Mirko" placeholderTextColor={colors.textDim} value={editingName} onChangeText={setEditingName} />
          </View>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>EMAIL</Text>
            <TextInput style={styles.input} placeholder="nome@email.com" placeholderTextColor={colors.textDim} value={editingEmail} onChangeText={setEditingEmail} keyboardType="email-address" autoCapitalize="none" />
          </View>
          <PressableScale onPress={save}>
            <LinearGradient
              colors={[colors.primary, colors.primaryGlow]}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
              style={styles.btnGradient}
            >
              <Text style={styles.btnGradientText}>💾 Salva modifiche</Text>
            </LinearGradient>
          </PressableScale>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(260).duration(400)}>
          <PressableScale onPress={() => navigation.navigate('Settings')} style={{ marginTop: 16 }}>
            <View style={styles.listItem}>
              <Text style={styles.listItemEmoji}>⚙️</Text>
              <Text style={styles.listItemText}>Impostazioni</Text>
              <Text style={styles.listItemArrow}>›</Text>
            </View>
          </PressableScale>
        </Animated.View>

      </ScrollView>
      <StatusBar style="light" />
    </View>
  );
}

// ╔════════════════════════════╗
// ║  SETTINGS                 ║
// ╚════════════════════════════╝
function SettingsScreen({ navigation }) {
  const { notifications, setNotifications, resetAll } = useApp();
  const handleReset = () => { if (confirm('Cancellare tutti i dati?')) resetAll(); };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <AppHeader showBack onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.scrollContent}>

        <Animated.View entering={FadeInDown.duration(400)}>
          <Text style={styles.heroEyebrow}>IMPOSTAZIONI ⚙️</Text>
          <Text style={styles.heroTitle}>Personalizza</Text>
          <Text style={[styles.heroTitle, { color: colors.primary }]}>Persona</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(80).duration(400)} style={{ marginTop: 24 }}>
          <View style={styles.settingRow}>
            <Text style={styles.settingEmoji}>🔔</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingTitle}>Notifiche</Text>
              <Text style={styles.settingDesc}>Promemoria per post programmati</Text>
            </View>
            <Switch value={notifications} onValueChange={setNotifications} trackColor={{ true: colors.primary, false: colors.border }} thumbColor={colors.text} />
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(140).duration(400)}>
          <Text style={[styles.sectionLabel, { marginTop: 24 }]}>INFORMAZIONI</Text>
          <View style={styles.settingRow}>
            <Text style={styles.settingEmoji}>ℹ️</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingTitle}>Persona AI</Text>
              <Text style={styles.settingDesc}>Versione 3.0.0 — Midnight Edition ✨</Text>
            </View>
          </View>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(200).duration(400)}>
          <PressableScale onPress={handleReset} style={{ marginTop: 24 }}>
            <View style={styles.dangerBtn}>
              <Text style={styles.dangerBtnText}>🗑️ Esci e cancella account</Text>
            </View>
          </PressableScale>
        </Animated.View>

      </ScrollView>
      <StatusBar style="light" />
    </View>
  );
}

// ╔════════════════════════════╗
// ║  NAVIGATION + APP         ║
// ╚════════════════════════════╝
function Navigation() {
  const { isRegistered, loaded } = useApp();
  const [splashDone, setSplashDone] = useState(false);

  const theme = {
    ...DarkTheme,
    colors: { ...DarkTheme.colors, background: colors.bg, card: colors.bg }
  };

  if (!loaded || !splashDone) {
    return <SplashScreen onDone={() => setSplashDone(true)} />;
  }

  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: 'fade',
          contentStyle: { backgroundColor: colors.bg },
        }}
        initialRouteName={isRegistered ? 'Welcome' : 'Onboarding'}
      >
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Welcome" component={WelcomeScreen} />
        <Stack.Screen name="Goals" component={GoalsScreen} />
        <Stack.Screen name="Details" component={DetailsScreen} />
        <Stack.Screen name="Results" component={ResultsScreen} />
        <Stack.Screen name="SocialStrategy" component={SocialStrategyScreen} />
        <Stack.Screen name="ContentStudio" component={ContentStudioScreen} />
        <Stack.Screen name="PostEditor" component={PostEditorScreen} />
        <Stack.Screen name="PhotoEditor" component={PhotoEditorScreen} />
        <Stack.Screen name="History" component={HistoryScreen} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Navigation />
    </AppProvider>
  );
}

// ╔════════════════════════════╗
// ║  STYLES                   ║
// ╚════════════════════════════╝
const styles = StyleSheet.create({
  container: { flex: 1 },

  // Splash
  splashContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  splashGlow: { position: 'absolute', top: '30%' },
  splashContent: { alignItems: 'center', zIndex: 2 },
  splashLogoBox: {
    width: 96, height: 96, borderRadius: 28,
    alignItems: 'center', justifyContent: 'center',
    shadowColor: colors.primary, shadowOpacity: 0.6, shadowRadius: 30, shadowOffset: { width: 0, height: 0 },
    elevation: 20,
  },
  splashLogoEmoji: { fontSize: 48, color: '#fff' },
  splashTitle: { fontSize: 42, fontWeight: '500', color: colors.text, letterSpacing: -1.5, marginBottom: 8 },
  splashSubtitle: { fontSize: 11, color: colors.textMuted, letterSpacing: 4, fontWeight: '500' },
  splashDots: { position: 'absolute', bottom: 60, flexDirection: 'row', gap: 6 },
  splashDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.border },

  // Header
  header: { paddingHorizontal: 20, paddingTop: 50, paddingBottom: 12 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  backBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  backBtnText: { color: colors.text, fontSize: 18, fontWeight: '500' },
  profileBtn: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  profileBtnText: { fontSize: 18 },

  // Scroll
  scrollContent: { padding: 20, paddingBottom: 60, maxWidth: 680, width: '100%', alignSelf: 'center' },

  // Hero typography
  heroEyebrow: {
    fontSize: 11, fontWeight: '500', letterSpacing: 2,
    color: colors.primary, marginBottom: 12,
  },
  heroTitle: {
    fontSize: 32, fontWeight: '500', letterSpacing: -1,
    color: colors.text, lineHeight: 38,
  },
  heroSubtitle: {
    fontSize: 15, lineHeight: 22, color: colors.textMuted,
  },

  // Stats pills
  statsRow: { flexDirection: 'row', gap: 8, marginTop: 20, marginBottom: 20 },
  statPill: {
    flex: 1, padding: 12,
    backgroundColor: colors.bgElevated,
    borderRadius: 14,
    borderWidth: 0.5, borderColor: colors.border,
    alignItems: 'center',
  },
  statNum: { fontSize: 22, fontWeight: '500', color: colors.text, marginBottom: 2 },
  statLabel: { fontSize: 9, fontWeight: '500', letterSpacing: 1.2, color: colors.textMuted },

  // Section
  sectionLabel: {
    fontSize: 10, fontWeight: '500', letterSpacing: 1.5,
    color: colors.textMuted, marginBottom: 12, marginTop: 8,
  },
  sectionTitle: {
    fontSize: 14, fontWeight: '500', color: colors.text,
    marginBottom: 10, marginTop: 8,
  },

  // Avatar (gradient)
  moreAvatar: {
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
    alignItems: 'center', justifyContent: 'center',
  },

  // CTA Card (gradient with glow)
  ctaCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, borderRadius: 18,
    shadowColor: colors.primary,
    shadowOpacity: 0.4, shadowRadius: 20, shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  ctaIcon: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  ctaTitle: { color: '#fff', fontSize: 15, fontWeight: '500' },
  ctaSub: { color: 'rgba(255,255,255,0.85)', fontSize: 12, marginTop: 2 },
  ctaArrow: { color: '#fff', fontSize: 20, fontWeight: '500' },

  // Secondary cards
  secondaryCard: {
    padding: 14, borderRadius: 14,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  secondaryEmoji: { fontSize: 22, marginBottom: 8 },
  secondaryTitle: { fontSize: 13, fontWeight: '500', color: colors.text },
  secondarySub: { fontSize: 11, color: colors.textMuted, marginTop: 2 },

  // Goals grid
  goalsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  goalCardWrap: { width: '31.5%' },
  goalCard: {
    aspectRatio: 1,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
    borderRadius: 18,
    alignItems: 'center', justifyContent: 'center',
    padding: 8,
  },
  goalIcon: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 8,
  },
  goalLabel: { fontSize: 11, fontWeight: '500', color: colors.text, textAlign: 'center' },

  // Goal banner
  goalBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, borderRadius: 16, marginBottom: 20,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  goalBannerIcon: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  bannerLabel: { fontSize: 9, fontWeight: '500', letterSpacing: 1.5, color: colors.textMuted, marginBottom: 2 },
  bannerText: { fontSize: 15, fontWeight: '500', color: colors.text },

  // Form
  field: { marginBottom: 16 },
  fieldLabel: { fontSize: 10, fontWeight: '500', letterSpacing: 1.5, color: colors.textMuted, marginBottom: 8 },
  input: {
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12,
    fontSize: 15, color: colors.text,
  },
  inputMulti: { minHeight: 80, textAlignVertical: 'top', paddingTop: 12 },
  inputMultiBig: { minHeight: 140, textAlignVertical: 'top', paddingTop: 12 },

  // Buttons
  btnGradient: {
    paddingVertical: 14, paddingHorizontal: 20,
    borderRadius: 14, alignItems: 'center',
    shadowColor: colors.primary, shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  btnGradientText: { color: '#fff', fontSize: 15, fontWeight: '500' },
  btnSecondary: {
    paddingVertical: 14, paddingHorizontal: 20,
    borderRadius: 14, alignItems: 'center',
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  btnSecondaryText: { color: colors.text, fontSize: 14, fontWeight: '500' },
  btnGhost: {
    paddingVertical: 14, paddingHorizontal: 20,
    borderRadius: 14, alignItems: 'center',
    borderWidth: 0.5, borderColor: colors.border,
  },
  btnGhostText: { color: colors.textMuted, fontSize: 14, fontWeight: '500' },

  // Tone row
  toneRow: { flexDirection: 'row', gap: 6, marginBottom: 20 },
  toneBtn: {
    paddingVertical: 10, paddingHorizontal: 8,
    borderRadius: 12, alignItems: 'center',
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  toneBtnActive: { backgroundColor: colors.primarySoft, borderColor: colors.primary, borderWidth: 1 },
  toneEmoji: { fontSize: 16 },
  toneLabel: { fontSize: 11, color: colors.textMuted, fontWeight: '500', marginTop: 2 },
  toneLabelActive: { color: colors.primaryGlow },

  // Loading
  loadingBox: {
    alignItems: 'center', padding: 32,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
    borderRadius: 16, marginBottom: 12,
  },
  loadingText: { marginTop: 12, fontSize: 13, color: colors.textMuted },

  // Error
  errorBox: {
    padding: 14, borderRadius: 12, marginBottom: 12,
    backgroundColor: 'rgba(239,68,68,0.1)',
    borderWidth: 0.5, borderColor: colors.danger,
  },
  errorText: { fontSize: 13, color: colors.danger, fontWeight: '500' },

  // Progress
  progress: { flexDirection: 'row', gap: 4, marginBottom: 16 },
  progressBar: { flex: 1, height: 3, borderRadius: 99, backgroundColor: colors.border },

  // Result cards
  resultCard: {
    padding: 14, borderRadius: 16, marginBottom: 10,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
    position: 'relative', overflow: 'hidden',
  },
  resultCardSpecial: { borderColor: colors.primarySoft, borderWidth: 1 },
  resultHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  resultLabel: { fontSize: 10, fontWeight: '500', letterSpacing: 1.5, color: colors.textMuted },
  resultText: { fontSize: 14, lineHeight: 22, color: colors.text },
  resultTextSpecial: { fontSize: 16, fontWeight: '500', lineHeight: 24 },
  aiBadge: {
    paddingVertical: 2, paddingHorizontal: 8, borderRadius: 99,
    backgroundColor: colors.primarySoft,
    borderWidth: 0.5, borderColor: colors.primary,
  },
  aiBadgeText: { fontSize: 9, fontWeight: '500', color: colors.primaryGlow, letterSpacing: 1 },
  copyBtn: {
    paddingVertical: 4, paddingHorizontal: 10, borderRadius: 8,
    borderWidth: 0.5, borderColor: colors.border,
    backgroundColor: colors.bg,
  },
  copyBtnOk: { backgroundColor: 'rgba(34,197,94,0.1)', borderColor: colors.success },
  copyBtnText: { fontSize: 11, fontWeight: '500', color: colors.textMuted },
  copyBtnTextOk: { color: colors.success },

  // Chat
  chatSection: {
    marginTop: 16, padding: 14, borderRadius: 16,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  chatHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  chatTitle: { fontSize: 14, fontWeight: '500', color: colors.text },
  chatSub: { fontSize: 11, color: colors.textMuted, marginTop: 2 },
  chatClear: { fontSize: 16, padding: 4 },
  suggestionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  suggestionChip: {
    paddingVertical: 7, paddingHorizontal: 12, borderRadius: 99,
    backgroundColor: colors.bg,
    borderWidth: 0.5, borderColor: colors.border,
  },
  suggestionText: { fontSize: 11, color: colors.text, fontWeight: '500' },
  chatMessages: { gap: 6, marginBottom: 12 },
  chatBubble: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: 16, maxWidth: '85%' },
  chatBubbleUser: { alignSelf: 'flex-end', borderBottomRightRadius: 4 },
  chatBubbleAI: {
    alignSelf: 'flex-start', borderBottomLeftRadius: 4,
    backgroundColor: colors.bg,
    borderWidth: 0.5, borderColor: colors.border,
  },
  chatTextUser: { fontSize: 13, color: '#fff', fontWeight: '500' },
  chatTextAI: { fontSize: 13, color: colors.text },
  chatInputRow: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: colors.bg,
    borderRadius: 99, borderWidth: 0.5, borderColor: colors.border,
    padding: 4,
  },
  chatInput: { flex: 1, paddingHorizontal: 12, paddingVertical: 8, fontSize: 13, color: colors.text },
  chatSendBtn: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  chatSendText: { color: '#fff', fontSize: 14, fontWeight: '500' },

  // Tab social
  tabsRow: { flexDirection: 'row', gap: 8, paddingRight: 20 },
  tabBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingVertical: 8, paddingHorizontal: 14, borderRadius: 99,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  tabBtnActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabEmoji: { fontSize: 14 },
  tabLabel: { fontSize: 12, fontWeight: '500', color: colors.text },
  tabLabelActive: { color: '#fff' },
  tabBadge: {
    minWidth: 18, height: 18, borderRadius: 9, paddingHorizontal: 4,
    backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center',
  },
  tabBadgeText: { fontSize: 10, color: '#fff', fontWeight: '500' },

  // New post button
  newPostBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, paddingVertical: 14, borderRadius: 14,
    shadowColor: colors.primary, shadowOpacity: 0.4, shadowRadius: 16, shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  newPostEmoji: { color: '#fff', fontSize: 20, fontWeight: '500' },
  newPostText: { color: '#fff', fontSize: 14, fontWeight: '500' },

  // Post card
  postCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, borderRadius: 14,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  postThumb: { width: 56, height: 56, borderRadius: 10, backgroundColor: colors.bg },
  postStatus: { fontSize: 10, fontWeight: '500', letterSpacing: 0.5, marginBottom: 4 },
  postPreview: { fontSize: 12, lineHeight: 17, color: colors.text, marginBottom: 4 },
  postDate: { fontSize: 10, color: colors.textMuted },

  // Empty
  emptyBox: {
    alignItems: 'center', padding: 32, borderRadius: 18, marginTop: 20,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  emptyEmoji: { fontSize: 40, marginBottom: 10 },
  emptyTitle: { fontSize: 16, fontWeight: '500', color: colors.text, marginBottom: 6 },
  emptyDesc: { fontSize: 13, color: colors.textMuted, textAlign: 'center' },

  // History
  historyCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, borderRadius: 14, marginBottom: 8,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  historyEmojiBox: {
    width: 44, height: 44, borderRadius: 14,
    alignItems: 'center', justifyContent: 'center',
  },
  historyLabel: { fontSize: 9, fontWeight: '500', letterSpacing: 1.2, color: colors.textMuted, marginBottom: 2 },
  historyTitle: { fontSize: 13, fontWeight: '500', color: colors.text, marginBottom: 3 },
  historyDate: { fontSize: 10, color: colors.textMuted },
  deleteBtnText: { fontSize: 16, padding: 4 },

  // Avatar (profile)
  avatarBox: { alignItems: 'center', padding: 24, marginBottom: 16 },
  avatarBig: {
    width: 96, height: 96, borderRadius: 32,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 14,
    shadowColor: colors.primary, shadowOpacity: 0.5, shadowRadius: 24, shadowOffset: { width: 0, height: 8 },
  },
  avatarEmoji: { fontSize: 42, color: '#fff', fontWeight: '500' },
  avatarName: { fontSize: 22, fontWeight: '500', color: colors.text, marginBottom: 4, letterSpacing: -0.5 },
  avatarEmail: { fontSize: 13, color: colors.textMuted },

  // List items
  listItem: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, borderRadius: 14, marginTop: 8,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  listItemEmoji: { fontSize: 18 },
  listItemText: { flex: 1, fontSize: 14, fontWeight: '500', color: colors.text },
  listItemArrow: { fontSize: 18, color: colors.textMuted },

  // Settings
  settingRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 14, borderRadius: 14, marginBottom: 8,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  settingEmoji: { fontSize: 20 },
  settingTitle: { fontSize: 14, fontWeight: '500', color: colors.text, marginBottom: 2 },
  settingDesc: { fontSize: 12, color: colors.textMuted },
  dangerBtn: {
    paddingVertical: 14, alignItems: 'center', borderRadius: 14,
    borderWidth: 0.5, borderColor: colors.danger,
  },
  dangerBtnText: { fontSize: 14, color: colors.danger, fontWeight: '500' },

  // Tiny note
  tinyNote: { fontSize: 11, color: colors.textMuted, textAlign: 'center', marginTop: 16, lineHeight: 16 },
  backLink: { fontSize: 14, color: colors.textMuted, marginBottom: 16 },

  // Social grid (strategy)
  socialGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  socialCard: {
    padding: 18, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
    minHeight: 100, position: 'relative',
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  socialCardEmoji: { fontSize: 32, marginBottom: 6 },
  socialCardLabel: { fontSize: 12, fontWeight: '500', color: colors.text },
  savedBadge: {
    position: 'absolute', top: 8, right: 8,
    width: 20, height: 20, borderRadius: 10,
    backgroundColor: colors.success,
    alignItems: 'center', justifyContent: 'center',
  },
  savedBadgeText: { color: '#fff', fontSize: 10, fontWeight: '500' },

  // Strategy cards
  strategyCard: {
    padding: 14, borderRadius: 14, marginBottom: 8,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  strategyHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  strategyEmoji: { fontSize: 20 },
  strategyLabel: { flex: 1, fontSize: 13, fontWeight: '500', color: colors.text },
  strategyChevron: { fontSize: 11, color: colors.textMuted },
  strategyBrief: { fontSize: 12, lineHeight: 18, color: colors.text },
  strategyDetail: { marginTop: 12, paddingTop: 12, borderTopWidth: 0.5, borderTopColor: colors.border },
  strategyDetailLabel: { fontSize: 9, fontWeight: '500', letterSpacing: 1.2, color: colors.textMuted, marginBottom: 6 },
  strategyDetailText: { fontSize: 12, lineHeight: 18, color: colors.text },

  // Feature card
  featureCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: 12, borderRadius: 14, marginBottom: 8,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  featureEmoji: { fontSize: 24 },
  featureTitle: { fontSize: 13, fontWeight: '500', color: colors.text, marginBottom: 2 },
  featureDesc: { fontSize: 11, color: colors.textMuted },

  // Image picker
  imagePickerBtn: {
    padding: 24, borderRadius: 16, alignItems: 'center',
    backgroundColor: colors.bgElevated,
    borderWidth: 1, borderColor: colors.border, borderStyle: 'dashed',
  },
  imagePickerEmoji: { fontSize: 32, marginBottom: 6 },
  imagePickerText: { fontSize: 14, fontWeight: '500', color: colors.text, marginBottom: 2 },
  imagePickerSub: { fontSize: 11, color: colors.textMuted },
  imagePreviewBox: {
    borderRadius: 16, overflow: 'hidden',
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  imagePreview: { width: '100%', height: 220, resizeMode: 'cover' },
  imageActionsRow: { flexDirection: 'row', borderTopWidth: 0.5, borderTopColor: colors.border },
  imageActionBtn: { padding: 10, alignItems: 'center' },
  imageActionText: { fontSize: 12, fontWeight: '500', color: colors.text },

  // AI Buttons
  aiBtn: {
    paddingVertical: 12, alignItems: 'center', borderRadius: 12,
    shadowColor: colors.primary, shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 4 },
  },
  aiBtnText: { color: '#fff', fontSize: 12, fontWeight: '500' },
  aiBtnAlt: {
    paddingVertical: 12, alignItems: 'center', borderRadius: 12,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  aiBtnAltText: { color: colors.text, fontSize: 12, fontWeight: '500' },

  charCount: { fontSize: 11, fontWeight: '500' },

  // Editor
  editorPreview: {
    borderRadius: 16, marginBottom: 16, overflow: 'hidden',
    alignItems: 'center', justifyContent: 'center',
    minHeight: 280, position: 'relative',
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  editorImage: { width: '100%', height: 280 },
  editorOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center', justifyContent: 'center', zIndex: 10,
  },
  editorDims: {
    position: 'absolute', bottom: 8, right: 8,
    fontSize: 10, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99,
    color: colors.textMuted, backgroundColor: colors.bg, fontWeight: '500',
  },
  aspectGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  aspectBtn: {
    padding: 14, borderRadius: 12, alignItems: 'center',
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  aspectLabel: { fontSize: 14, fontWeight: '500', color: colors.text, marginBottom: 2 },
  aspectDesc: { fontSize: 10, color: colors.textMuted },
  editorBtn: {
    padding: 10, borderRadius: 12, alignItems: 'center',
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
  editorBtnText: { fontSize: 12, fontWeight: '500', color: colors.text },

  cropperBox: {
    position: 'relative', width: '100%', height: 380,
    borderRadius: 16, overflow: 'hidden', marginTop: 12,
    backgroundColor: '#000',
    borderWidth: 0.5, borderColor: colors.border,
  },
  sliderBox: {
    padding: 12, borderRadius: 12,
    backgroundColor: colors.bgElevated,
    borderWidth: 0.5, borderColor: colors.border,
  },
});
