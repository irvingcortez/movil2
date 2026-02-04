import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Keyboard,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StatusBar,
  Modal,
  Pressable,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { supabase } from "../supabase/supabaseClient";
import { COLORS } from "../styles/theme";

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  // ✅ Alert glass (solo UI)
  const [gaVisible, setGaVisible] = useState(false);
  const [gaTitle, setGaTitle] = useState("");
  const [gaMsg, setGaMsg] = useState("");

  // Animaciones
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(0.95)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
      Animated.spring(slideAnim, { toValue: 0, friction: 7, tension: 40, useNativeDriver: true }),
    ]).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 2800, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.95, duration: 2800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const showAlert = (title: string, message: string) => {
    setGaTitle(title);
    setGaMsg(message);
    setGaVisible(true);
  };

  const handleLogin = async () => {
    if (!email || !password) {
      showAlert("Campos incompletos", "Completa tu correo y tu contraseña para continuar.");
      return;
    }

    Keyboard.dismiss();
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });

      if (error) {
        console.log("❌ Error al iniciar sesión:", error.message);
        showAlert("Error al iniciar sesión", error.message);
        return;
      }

      const user = data?.user;
      if (!user) {
        showAlert("Error", "No se pudo obtener el usuario autenticado.");
        return;
      }

      const { data: perfil, error: perfilError } = await supabase
        .from("perfiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (perfilError) {
        console.log("⚠️ Error cargando perfil:", perfilError.message);
      }

      const perfilFinal = perfil || {
        id: user.id,
        nombre: user.email.split("@")[0],
        rol: "Mesero",
      };

      const userData = { id: user.id, ...perfilFinal };

      if (userData.rol === "Mesero") {
        navigation.navigate("HomeScreen", { user: userData });
      } else if (userData.rol === "Cocina") {
        navigation.navigate("CocinaScreen", { user: userData });
      } else {
        showAlert("Error", "Rol no válido o no definido");
      }
    } catch (err: any) {
      console.log("❌ Error inesperado:", err.message);
      showAlert("Error inesperado", err.message);
    } finally {
      setLoading(false);
    }
  };

  const animateButton = () => {
    Animated.sequence([
      Animated.timing(scaleAnim, { toValue: 0.94, duration: 100, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, friction: 4, useNativeDriver: true }),
    ]).start();
  };

  return (
    <LinearGradient colors={[COLORS.accent, COLORS.primary]} style={styles.bg}>
      <StatusBar barStyle="light-content" />

      {/* ✅ GLASS ALERT */}
      <GlassAlert
        visible={gaVisible}
        title={gaTitle}
        message={gaMsg}
        onClose={() => setGaVisible(false)}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1, width: "100%" }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContainer}
        >
          {/* Background decorativo */}
          <Animated.View style={[styles.bgCircle1, { transform: [{ scale: pulseAnim }] }]} />
          <View style={styles.bgCircle2} />
          <View style={styles.bgCircle3} />

          {/* Tarjeta glass */}
          <Animated.View
            style={[styles.card, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}
          >
            <Text style={styles.icon}></Text>
            <Text style={styles.title}>Acceso de Meseros</Text>
            <Text style={styles.subtitle}>Gestiona pedidos con tu cuenta</Text>

            {/* Email */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Correo electrónico</Text>
              <View style={[styles.inputWrapper, focusedInput === "email" && styles.inputWrapperFocused]}>
                <Text style={styles.inputIcon}></Text>
                <TextInput
                  style={styles.input}
                  placeholder="ejemplo@correo.com"
                  placeholderTextColor="#9CA3AF"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
                  onFocus={() => setFocusedInput("email")}
                  onBlur={() => setFocusedInput(null)}
                  autoCapitalize="none"
                  returnKeyType="next"
                />
              </View>
            </View>

            {/* Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Contraseña</Text>
              <View style={[styles.inputWrapper, focusedInput === "password" && styles.inputWrapperFocused]}>
                <Text style={styles.inputIcon}></Text>
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  placeholderTextColor="#9CA3AF"
                  secureTextEntry={!showPassword}
                  value={password}
                  onChangeText={setPassword}
                  onFocus={() => setFocusedInput("password")}
                  onBlur={() => setFocusedInput(null)}
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
                />
                <TouchableOpacity
                  onPress={() => setShowPassword((v) => !v)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  activeOpacity={0.7}
                >
                  <Text style={styles.eye}>{showPassword ? "" : ""}</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Botón */}
            <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
              <TouchableOpacity
                style={[styles.btnTouchable, loading && styles.btnDisabled]}
                onPress={() => {
                  animateButton();
                  handleLogin();
                }}
                disabled={loading}
                activeOpacity={0.9}
              >
                <LinearGradient
                  colors={[COLORS.primary, COLORS.accent]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.btnGrad}
                >
                  {loading ? (
                    <View style={styles.btnContent}>
                      <ActivityIndicator color={COLORS.white} size="small" />
                      <Text style={styles.btnText}>Cargando...</Text>
                    </View>
                  ) : (
                    <Text style={styles.btnText}>Ingresar</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Separador */}
            <View style={styles.divider}>
              <View style={styles.line} />
              <Text style={styles.dividerText}>o</Text>
              <View style={styles.line} />
            </View>

            {/* Enlace registro */}
            <TouchableOpacity onPress={() => navigation.navigate("Register")} activeOpacity={0.8}>
              <Text style={styles.link}>
                ¿No tienes cuenta? <Text style={styles.linkBold}>Regístrate aquí</Text>
              </Text>
            </TouchableOpacity>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

/* =======================
   ✅ COMPONENTE GLASS ALERT
   - Fondo más fuerte
   - Texto blanco
   - Nada encimado
======================= */
function GlassAlert({
  visible,
  title,
  message,
  onClose,
}: {
  visible: boolean;
  title: string;
  message: string;
  onClose: () => void;
}) {
  const scale = useRef(new Animated.Value(0.96)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 160, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, friction: 7, tension: 120, useNativeDriver: true }),
      ]).start();
    } else {
      scale.setValue(0.96);
      opacity.setValue(0);
    }
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={ga.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />

        <Animated.View style={[ga.wrap, { opacity, transform: [{ scale }] }]}>
          {/* ✅ Fondo fuerte (oscuro) para contraste */}
          <LinearGradient
            colors={["rgba(17,24,39,0.95)", "rgba(31,41,55,0.92)"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={ga.card}
          >
            <View style={ga.topRow}>
              <View style={ga.iconRing}>
                <LinearGradient
                  colors={["rgba(59,130,246,1)", "rgba(124,58,237,1)"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={ga.iconGrad}
                >
                  <Text style={ga.iconText}>!</Text>
                </LinearGradient>
              </View>

              <View style={{ flex: 1 }}>
                <Text style={ga.title} numberOfLines={2}>
                  {title}
                </Text>
                <Text style={ga.msg}>{message}</Text>
              </View>
            </View>

            <TouchableOpacity activeOpacity={0.92} onPress={onClose} style={ga.btn}>
              <LinearGradient
                colors={["rgba(124,58,237,1)", "rgba(59,130,246,1)"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={ga.btnGrad}
              >
                <Text style={ga.btnText}>OK</Text>
              </LinearGradient>
            </TouchableOpacity>
          </LinearGradient>
        </Animated.View>
      </View>
    </Modal>
  );
}

/* === ESTILOS GLASS ALERT === */
const ga = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.55)",
    alignItems: "center",
    justifyContent: "center",
    padding: 22,
  },
  wrap: { width: "100%", maxWidth: 420 },

  card: {
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
    shadowColor: "#000",
    shadowOpacity: 0.28,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 12 },
    elevation: 14,
  },

  topRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },

  iconRing: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "rgba(255,255,255,0.10)",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.14)",
  },
  iconGrad: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: { color: "#fff", fontWeight: "900", fontSize: 20, marginTop: -1 },

  // ✅ texto legible, sin encimarse
  title: {
    color: "#FFFFFF",
    fontWeight: "900",
    fontSize: 18,
    letterSpacing: 0.2,
  },
  msg: {
    color: "rgba(255,255,255,0.90)",
    marginTop: 6,
    fontSize: 14.5,
    lineHeight: 19,
  },

  btn: {
    marginTop: 14,
    borderRadius: 16,
    overflow: "hidden",
  },
  btnGrad: { paddingVertical: 13, alignItems: "center", justifyContent: "center" },
  btnText: { color: "#fff", fontWeight: "900", letterSpacing: 0.7, fontSize: 15 },
});

const styles = StyleSheet.create({
  bg: { flex: 1, justifyContent: "center", alignItems: "center" },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 56,
  },

  // Burbujas decorativas
  bgCircle1: {
    position: "absolute",
    top: -120,
    right: -100,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(255,255,255,0.10)",
  },
  bgCircle2: {
    position: "absolute",
    bottom: -140,
    left: -80,
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(255,255,255,0.07)",
  },
  bgCircle3: {
    position: "absolute",
    top: "40%",
    left: "50%",
    width: 420,
    height: 420,
    marginLeft: -210,
    marginTop: -210,
    borderRadius: 210,
    backgroundColor: "rgba(255,255,255,0.04)",
  },

  // Tarjeta estilo glass
  card: {
    width: "88%",
    maxWidth: 440,
    borderRadius: 28,
    padding: 28,
    backgroundColor: "#572364",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.35)",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 12 },
    elevation: 8,
    backdropFilter: "blur(8px)" as any,
  },

  icon: { fontSize: 52, textAlign: "center", marginBottom: 8 },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: COLORS.white,
    textAlign: "center",
    marginBottom: 6,
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.textGray,
    textAlign: "center",
    marginBottom: 24,
    fontWeight: "500",
  },

  // Inputs
  inputGroup: { marginBottom: 18 },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.white,
    marginBottom: 8,
    marginLeft: 4,
    letterSpacing: 0.2,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    backgroundColor: COLORS.bgLight,
    paddingHorizontal: 14,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  inputWrapperFocused: {
    borderColor: COLORS.accent,
    backgroundColor: "#FFFFFF",
  },
  inputIcon: { fontSize: 18, marginRight: 10 },
  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 16,
    color: COLORS.textDark,
  },
  eye: { fontSize: 18, paddingLeft: 8 },

  // Botón
  btnTouchable: {
    borderRadius: 16,
    overflow: "hidden",
    marginTop: 6,
  },
  btnGrad: {
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  btnDisabled: { opacity: 0.8 },
  btnContent: { flexDirection: "row", alignItems: "center", gap: 10 },
  btnText: {
    color: COLORS.white,
    fontWeight: "800",
    fontSize: 17,
    letterSpacing: 0.5,
    textTransform: "uppercase",
  },

  // Divider y enlaces
  divider: { flexDirection: "row", alignItems: "center", marginVertical: 22 },
  line: { flex: 1, height: 1, backgroundColor: "#E5E7EB" },
  dividerText: {
    marginHorizontal: 14,
    color: COLORS.textGray,
    fontWeight: "700",
    fontSize: 12,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
  link: {
    textAlign: "center",
    color: COLORS.textGray,
    fontWeight: "500",
    fontSize: 15,
  },
  linkBold: { color: COLORS.white, fontWeight: "800" },
});
