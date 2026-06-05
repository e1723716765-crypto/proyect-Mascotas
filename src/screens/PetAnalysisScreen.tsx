import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  ActivityIndicator,
  Alert,
  Dimensions,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { analyzePetPhoto, PetAnalysisResult } from "../services/petAnalysisService";

const { width } = Dimensions.get("window");

// ─── Íconos simples con texto ───────────────────────────────────────────────
const condicionColor: Record<string, string> = {
  Excelente: "#22c55e",
  Buena: "#84cc16",
  Regular: "#f59e0b",
  "Necesita atención": "#ef4444",
};

const nivelActividad: Record<string, string> = {
  Bajo: "🐾",
  Moderado: "🐾🐾",
  Alto: "🐾🐾🐾",
  "Muy Alto": "🐾🐾🐾🐾",
};

export default function PetAnalysisScreen() {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<PetAnalysisResult | null>(null);

  // ── Seleccionar imagen de la galería ───────────────────────────────────────
  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permiso denegado", "Necesitamos acceso a tu galería para analizar la foto.");
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.8,
    });
    if (!res.canceled && res.assets[0]) {
      setImageUri(res.assets[0].uri);
      setResult(null);
    }
  };

  // ── Tomar foto con la cámara ───────────────────────────────────────────────
  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permiso denegado", "Necesitamos acceso a tu cámara.");
      return;
    }
    const res = await ImagePicker.launchCameraAsync({ quality: 0.8 });
    if (!res.canceled && res.assets[0]) {
      setImageUri(res.assets[0].uri);
      setResult(null);
    }
  };

  // ── Analizar con IA ────────────────────────────────────────────────────────
  const handleAnalyze = async () => {
    if (!imageUri) return;
    setLoading(true);
    setResult(null);
    const analysis = await analyzePetPhoto(imageUri);
    setResult(analysis);
    setLoading(false);
  };

  const resetAll = () => {
    setImageUri(null);
    setResult(null);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerEmoji}>🔍</Text>
        <Text style={styles.headerTitle}>Análisis IA de Mascota</Text>
        <Text style={styles.headerSubtitle}>
          Detecta la raza y evalúa el estado de salud con inteligencia artificial
        </Text>
      </View>

      {/* Botones de selección de imagen */}
      {!imageUri && (
        <View style={styles.pickersRow}>
          <TouchableOpacity style={styles.pickerBtn} onPress={takePhoto}>
            <Text style={styles.pickerBtnIcon}>📷</Text>
            <Text style={styles.pickerBtnLabel}>Tomar foto</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.pickerBtn, styles.pickerBtnSecondary]} onPress={pickFromGallery}>
            <Text style={styles.pickerBtnIcon}>🖼️</Text>
            <Text style={styles.pickerBtnLabel}>Galería</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Imagen seleccionada */}
      {imageUri && (
        <View style={styles.imageWrapper}>
          <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />
          <TouchableOpacity style={styles.changePhotoBtn} onPress={resetAll}>
            <Text style={styles.changePhotoBtnText}>✕ Cambiar foto</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Botón analizar */}
      {imageUri && !result && !loading && (
        <TouchableOpacity style={styles.analyzeBtn} onPress={handleAnalyze}>
          <Text style={styles.analyzeBtnText}>✨ Analizar con IA</Text>
        </TouchableOpacity>
      )}

      {/* Loading */}
      {loading && (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#7C3AED" />
          <Text style={styles.loadingText}>Analizando tu mascota…</Text>
          <Text style={styles.loadingSubText}>Gemini Vision está trabajando 🤖</Text>
        </View>
      )}

      {/* Error */}
      {result?.error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorIcon}>⚠️</Text>
          <Text style={styles.errorText}>{result.error}</Text>
          <TouchableOpacity style={styles.retryBtn} onPress={resetAll}>
            <Text style={styles.retryBtnText}>Intentar de nuevo</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Resultados */}
      {result && !result.error && (
        <View style={styles.resultsContainer}>
          {/* Raza */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>🐶 Raza detectada</Text>
            <Text style={styles.razaText}>{result.raza}</Text>
            <View style={styles.badgeRow}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Confianza: {result.confianzaRaza}</Text>
              </View>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>Edad: {result.edad_estimada}</Text>
              </View>
            </View>
          </View>

          {/* Condición general */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>❤️ Condición general</Text>
            <View style={[styles.condicionPill, { backgroundColor: condicionColor[result.condicion_general] || "#64748b" }]}>
              <Text style={styles.condicionText}>{result.condicion_general}</Text>
            </View>
            <View style={styles.nivelRow}>
              <Text style={styles.nivelLabel}>Nivel de actividad:</Text>
              <Text style={styles.nivelValue}>
                {nivelActividad[result.nivel_actividad] || "🐾"} {result.nivel_actividad}
              </Text>
            </View>
          </View>

          {/* Personalidad */}
          <View style={styles.card}>
            <Text style={styles.cardTitle}>🧠 Personalidad probable</Text>
            <Text style={styles.bodyText}>{result.personalidad_probable}</Text>
          </View>

          {/* Observaciones de salud */}
          {result.observaciones_salud.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.cardTitle}>🩺 Observaciones de salud</Text>
              {result.observaciones_salud.map((obs, i) => (
                <View key={i} style={styles.listItem}>
                  <Text style={styles.bullet}>•</Text>
                  <Text style={styles.listText}>{obs}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Cuidados recomendados */}
          {result.cuidados_recomendados.length > 0 && (
            <View style={[styles.card, styles.cardGreen]}>
              <Text style={styles.cardTitle}>💊 Cuidados recomendados</Text>
              {result.cuidados_recomendados.map((c, i) => (
                <View key={i} style={styles.listItem}>
                  <Text style={styles.bulletGreen}>✓</Text>
                  <Text style={styles.listText}>{c}</Text>
                </View>
              ))}
            </View>
          )}

          {/* Nueva foto */}
          <TouchableOpacity style={styles.newAnalysisBtn} onPress={resetAll}>
            <Text style={styles.newAnalysisBtnText}>Analizar otra mascota</Text>
          </TouchableOpacity>

          <Text style={styles.disclaimer}>
            * Este análisis es orientativo. Para diagnósticos médicos consulta a un veterinario.
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F7FF" },
  content: { padding: 20, paddingBottom: 40 },

  // Header
  header: { alignItems: "center", marginBottom: 28, marginTop: 8 },
  headerEmoji: { fontSize: 40, marginBottom: 8 },
  headerTitle: { fontSize: 24, fontWeight: "800", color: "#1e1b4b", letterSpacing: -0.5 },
  headerSubtitle: { fontSize: 14, color: "#6b7280", textAlign: "center", marginTop: 6, lineHeight: 20 },

  // Pickers
  pickersRow: { flexDirection: "row", gap: 12, marginBottom: 20 },
  pickerBtn: {
    flex: 1, alignItems: "center", justifyContent: "center",
    backgroundColor: "#7C3AED", borderRadius: 16,
    paddingVertical: 24, gap: 8,
    shadowColor: "#7C3AED", shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 5,
  },
  pickerBtnSecondary: { backgroundColor: "#4F46E5" },
  pickerBtnIcon: { fontSize: 28 },
  pickerBtnLabel: { color: "#fff", fontWeight: "700", fontSize: 15 },

  // Image
  imageWrapper: { borderRadius: 20, overflow: "hidden", marginBottom: 16 },
  image: { width: "100%", height: 260 },
  changePhotoBtn: {
    position: "absolute", top: 12, right: 12,
    backgroundColor: "rgba(0,0,0,0.55)", paddingHorizontal: 12,
    paddingVertical: 6, borderRadius: 20,
  },
  changePhotoBtnText: { color: "#fff", fontSize: 13, fontWeight: "600" },

  // Analyze
  analyzeBtn: {
    backgroundColor: "#7C3AED", borderRadius: 16, paddingVertical: 16,
    alignItems: "center", marginBottom: 20,
    shadowColor: "#7C3AED", shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35, shadowRadius: 10, elevation: 6,
  },
  analyzeBtnText: { color: "#fff", fontSize: 17, fontWeight: "800", letterSpacing: 0.3 },

  // Loading
  loadingBox: { alignItems: "center", paddingVertical: 36 },
  loadingText: { marginTop: 16, fontSize: 16, fontWeight: "700", color: "#1e1b4b" },
  loadingSubText: { marginTop: 4, fontSize: 13, color: "#9ca3af" },

  // Error
  errorBox: {
    backgroundColor: "#fef2f2", borderRadius: 16, padding: 20,
    alignItems: "center", borderWidth: 1, borderColor: "#fecaca",
  },
  errorIcon: { fontSize: 36, marginBottom: 8 },
  errorText: { color: "#dc2626", textAlign: "center", fontSize: 14, lineHeight: 20 },
  retryBtn: { marginTop: 16, backgroundColor: "#dc2626", borderRadius: 12, paddingHorizontal: 24, paddingVertical: 10 },
  retryBtnText: { color: "#fff", fontWeight: "700" },

  // Results
  resultsContainer: { gap: 14 },
  card: {
    backgroundColor: "#fff", borderRadius: 18, padding: 18,
    shadowColor: "#000", shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07, shadowRadius: 8, elevation: 3,
  },
  cardGreen: { backgroundColor: "#f0fdf4", borderWidth: 1, borderColor: "#bbf7d0" },
  cardTitle: { fontSize: 13, fontWeight: "800", color: "#7C3AED", textTransform: "uppercase", letterSpacing: 0.8, marginBottom: 10 },

  razaText: { fontSize: 22, fontWeight: "800", color: "#1e1b4b", marginBottom: 10 },
  badgeRow: { flexDirection: "row", gap: 8, flexWrap: "wrap" },
  badge: { backgroundColor: "#EDE9FE", paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 },
  badgeText: { color: "#5B21B6", fontSize: 12, fontWeight: "700" },

  condicionPill: { alignSelf: "flex-start", paddingHorizontal: 16, paddingVertical: 8, borderRadius: 30, marginBottom: 12 },
  condicionText: { color: "#fff", fontWeight: "800", fontSize: 15 },
  nivelRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  nivelLabel: { color: "#6b7280", fontSize: 13 },
  nivelValue: { fontSize: 14, fontWeight: "700", color: "#1e1b4b" },

  bodyText: { color: "#374151", fontSize: 14, lineHeight: 22 },

  listItem: { flexDirection: "row", gap: 8, marginBottom: 6, alignItems: "flex-start" },
  bullet: { color: "#7C3AED", fontSize: 16, lineHeight: 22, fontWeight: "800" },
  bulletGreen: { color: "#16a34a", fontSize: 14, lineHeight: 22, fontWeight: "800" },
  listText: { flex: 1, color: "#374151", fontSize: 14, lineHeight: 22 },

  newAnalysisBtn: {
    borderWidth: 2, borderColor: "#7C3AED", borderRadius: 16,
    paddingVertical: 14, alignItems: "center", marginTop: 4,
  },
  newAnalysisBtnText: { color: "#7C3AED", fontWeight: "800", fontSize: 15 },

  disclaimer: { color: "#9ca3af", fontSize: 11, textAlign: "center", lineHeight: 16, marginTop: 4 },
});
