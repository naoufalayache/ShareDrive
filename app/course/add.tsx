import { router, useLocalSearchParams } from "expo-router";
import { useState, useEffect } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { PrimaryButton } from "../../components/PrimaryButton";
import { colors } from "../../constants/colors";
import { useCourses } from "../../context/CoursesContext";

export default function AddCourseScreen() {
  const params = useLocalSearchParams<{ id?: string | string[] }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const { courses, ajouterCourse, modifierCourse } = useCourses();
  const courseAModifier = id
    ? courses.find((course) => course.id === id)
    : undefined;

  const [nom, setNom] = useState("");
  const [prix, setPrix] = useState("");
  const [quantite, setQuantite] = useState("1");
  const [commentaire, setCommentaire] = useState("");
  const [enregistrement, setEnregistrement] = useState(false);

  useEffect(() => {
    if (!courseAModifier) return;

    setNom(courseAModifier.nom);
    setPrix(String(courseAModifier.prix).replace(".", ","));
    setQuantite(String(courseAModifier.quantite));
    setCommentaire(courseAModifier.commentaire ?? "");
  }, [courseAModifier]);

  async function enregistrerCourse() {
    const nomNettoye = nom.trim();
    const prixNumerique = Number(prix.replace(",", "."));
    const quantiteNumerique = Number(quantite);

    if (!nomNettoye) {
      Alert.alert("Nom manquant", "Saisis le nom du produit.");
      return;
    }

    if (!Number.isFinite(prixNumerique) || prixNumerique < 0) {
      Alert.alert("Prix invalide", "Saisis un prix valide.");
      return;
    }

    if (!Number.isInteger(quantiteNumerique) || quantiteNumerique < 1) {
      Alert.alert(
        "Quantité invalide",
        "La quantité doit être au moins égale à 1.",
      );
      return;
    }

    const donneesCourse = {
      nom: nomNettoye,
      prix: prixNumerique,
      quantite: quantiteNumerique,
      commentaire: commentaire.trim() || undefined,
    };

    if (id) {
      await modifierCourse(id, donneesCourse);
    } else {
      await ajouterCourse(donneesCourse);
    }

    router.back();
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Fermer"
            onPress={() => router.back()}
            style={styles.closeButton}
          >
            <Text style={styles.closeText}>×</Text>
          </Pressable>
        </View>

        <Text style={styles.title}>
          {id ? "Modifier le produit" : "Ajouter un produit"}
        </Text>
        <Text style={styles.subtitle}>
          Ajoute un article à la liste de courses partagée.
        </Text>

        <View style={styles.form}>
          <View style={styles.field}>
            <Text style={styles.label}>Nom du produit</Text>
            <TextInput
              value={nom}
              onChangeText={setNom}
              placeholder="Ex. Tomates cerises"
              placeholderTextColor="#A0A19B"
              style={styles.input}
              returnKeyType="next"
              autoCapitalize="sentences"
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.field, styles.halfField]}>
              <Text style={styles.label}>Prix (€)</Text>
              <TextInput
                value={prix}
                onChangeText={setPrix}
                placeholder="0,00"
                placeholderTextColor="#A0A19B"
                style={styles.input}
                keyboardType="decimal-pad"
              />
            </View>

            <View style={[styles.field, styles.halfField]}>
              <Text style={styles.label}>Quantité</Text>
              <TextInput
                value={quantite}
                onChangeText={setQuantite}
                placeholder="1"
                placeholderTextColor="#A0A19B"
                style={styles.input}
                keyboardType="number-pad"
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Commentaire (facultatif)</Text>
            <TextInput
              value={commentaire}
              onChangeText={setCommentaire}
              placeholder="Une précision pour la personne qui fera les courses"
              placeholderTextColor="#A0A19B"
              style={[styles.input, styles.commentInput]}
              multiline
              textAlignVertical="top"
              maxLength={250}
            />
            <Text style={styles.characterCount}>{commentaire.length}/250</Text>
          </View>

          <View style={styles.submitButton}>
            <PrimaryButton
              title={
                id ? "Enregistrer les modifications" : "Ajouter à la liste"
              }
              onPress={() => void enregistrerCourse()}
              loading={enregistrement}
              disabled={enregistrement}
            />
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 22,
    paddingBottom: 32,
  },
  topBar: {
    height: 62,
    justifyContent: "center",
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: colors.soft,
    alignItems: "center",
    justifyContent: "center",
  },
  closeText: {
    marginTop: -3,
    color: colors.text,
    fontSize: 28,
    fontWeight: "400",
  },
  title: {
    marginTop: 12,
    color: colors.text,
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: -0.7,
  },
  subtitle: {
    marginTop: 8,
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
  },
  form: {
    gap: 22,
    marginTop: 32,
  },
  field: {
    gap: 9,
  },
  row: {
    flexDirection: "row",
    gap: 14,
  },
  halfField: {
    flex: 1,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  input: {
    minHeight: 52,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.surface,
    color: colors.text,
    fontSize: 15,
  },
  commentInput: {
    minHeight: 112,
    paddingTop: 14,
  },
  characterCount: {
    alignSelf: "flex-end",
    marginTop: -3,
    color: colors.muted,
    fontSize: 11,
  },
  submitButton: {
    marginTop: 6,
  },
});
