import { router } from "expo-router";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { CourseCard } from "../components/CourseCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { colors } from "../constants/colors";
import { useCourses } from "../context/CoursesContext";
import { Course } from "../models/course";
import { useState } from "react";

type ActionConfirmation =
  | { type: "vider" }
  | { type: "supprimer"; course: Course }
  | null;

export default function CoursesScreen() {
  const {
    courses,
    chargement,
    erreur,
    actualiserCourses,
    supprimerCourse,
    viderListe,
    changerStatutAchat,
  } = useCourses();

  const [confirmation, setConfirmation] = useState<ActionConfirmation>(null);
  const [operationEnCours, setOperationEnCours] = useState(false);
  const [messageErreur, setMessageErreur] = useState<string | null>(null);

  async function confirmerAction() {
    if (!confirmation) return;

    try {
      setOperationEnCours(true);
      setMessageErreur(null);

      if (confirmation.type === "vider") {
        await viderListe();
      } else {
        await supprimerCourse(confirmation.course.id);
      }

      setConfirmation(null);
    } catch (error) {
      setMessageErreur(
        error instanceof Error ? error.message : "Une erreur est survenue.",
      );
    } finally {
      setOperationEnCours(false);
    }
  }

  const prixRestant = courses
    .filter((course) => !course.achete)
    .reduce((somme, course) => somme + course.prix * course.quantite, 0);

  const total = courses.reduce(
    (somme, course) => somme + course.prix * course.quantite,
    0,
  );

  function formaterPrix(prix: number) {
    return `${prix.toFixed(2).replace(".", ",")} €`;
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.hero}>
        <Text style={styles.title}>Liste de course</Text>
        <Text style={styles.subtitle}>
          Tout ce qu’il nous faut, réuni au même endroit.
        </Text>

        <View style={styles.addButton}>
          <PrimaryButton
            title="Ajouter un produit"
            icon="+"
            onPress={() => router.push("/course/add")}
          />
        </View>
      </View>

      <View style={styles.listHeader}>
        <View>
          <Text style={styles.sectionTitle}>À acheter</Text>
          <Text style={styles.count}>
            {courses.length} {courses.length === 1 ? "produit" : "produits"}{" "}
            dans la liste
          </Text>
          <Pressable
            accessibilityRole="button"
            disabled={courses.length === 0}
            onPress={() => setConfirmation({ type: "vider" })}
            style={[
              styles.clearButton,
              courses.length === 0 && styles.clearButtonDisabled,
            ]}
          >
            <Text style={styles.clearButtonText}>Vider la liste</Text>
          </Pressable>
        </View>

        <View style={styles.totalContainer}>
          {Math.round(prixRestant * 100) !== Math.round(total * 100) && (
            <>
              <Text style={styles.totalCaption}>Prix restant</Text>
              <Text style={styles.total}>{formaterPrix(prixRestant)}</Text>
            </>
          )}

          <Text
            style={[
              styles.totalCaption,
              Math.round(prixRestant * 100) !== Math.round(total * 100) &&
                styles.totalCaptionSecondary,
            ]}
          >
            Prix total
          </Text>
          <Text
            style={[
              styles.total,
              Math.round(prixRestant * 100) !== Math.round(total * 100) &&
                styles.totalSecondary,
            ]}
          >
            {formaterPrix(total)}
          </Text>
        </View>
      </View>

      <View style={styles.columnLabels}>
        <Text style={[styles.columnLabel, styles.productLabel]}>PRODUIT</Text>
        <Text style={[styles.columnLabel, styles.quantityLabel]}>QUANTITÉ</Text>
        <Text style={[styles.columnLabel, styles.priceLabel]}>PRIX</Text>
      </View>

      <View style={styles.list}>
        {courses.map((course, index) => (
          <CourseCard
            key={course.id}
            course={course}
            isLast={index === courses.length - 1}
            onModifier={() =>
              router.push({
                pathname: "/course/add",
                params: { id: course.id },
              })
            }
            onToggleAchete={(achete) => {
              void changerStatutAchat(course.id, achete).catch((error) => {
                setMessageErreur(
                  error instanceof Error
                    ? error.message
                    : "Erreur de mise à jour.",
                );
              });
            }}
            onSupprimer={() => setConfirmation({ type: "supprimer", course })}
          />
        ))}
      </View>
      <Modal
        visible={confirmation !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setConfirmation(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>
              {confirmation?.type === "vider"
                ? "Vider toute la liste ?"
                : "Supprimer ce produit ?"}
            </Text>

            <Text style={styles.modalMessage}>
              {confirmation?.type === "vider"
                ? "Tous les produits seront supprimés définitivement."
                : `« ${confirmation?.course.nom ?? ""} » sera supprimé de la liste.`}
            </Text>

            {messageErreur ? (
              <Text style={styles.errorText}>{messageErreur}</Text>
            ) : null}

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => {
                  setConfirmation(null);
                  setMessageErreur(null);
                }}
                disabled={operationEnCours}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelText}>Annuler</Text>
              </Pressable>

              <Pressable
                onPress={() => void confirmerAction()}
                disabled={operationEnCours}
                style={styles.confirmButton}
              >
                <Text style={styles.confirmText}>
                  {operationEnCours ? "Suppression…" : "Supprimer"}
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  totalCaptionSecondary: {
    marginTop: 8,
  },
  totalSecondary: {
    fontSize: 15,
  },
  clearButton: {
    alignSelf: "flex-start",
    marginTop: 12,
    paddingHorizontal: 13,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: "#A33A32",
  },
  clearButtonDisabled: {
    backgroundColor: "#786765",
  },
  clearButtonText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
  modalOverlay: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(0, 0, 0, 0.38)",
  },
  modal: {
    width: "100%",
    maxWidth: 380,
    padding: 22,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  modalTitle: {
    color: colors.text,
    fontSize: 19,
    fontWeight: "700",
  },
  modalMessage: {
    marginTop: 10,
    color: colors.muted,
    fontSize: 14,
    lineHeight: 20,
  },
  modalActions: {
    marginTop: 22,
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
  },
  cancelButton: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 11,
    backgroundColor: "#F0F0EC",
  },
  cancelText: {
    color: colors.text,
    fontWeight: "600",
  },
  confirmButton: {
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 11,
    backgroundColor: "#A33A32",
  },
  confirmText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  errorText: {
    marginTop: 12,
    color: "#A33A32",
  },
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  hero: {
    alignItems: "center",
    paddingTop: 54,
    paddingBottom: 58,
  },
  title: {
    color: colors.text,
    textAlign: "center",
    fontSize: 34,
    fontWeight: "600",
    letterSpacing: -1.2,
  },
  subtitle: {
    marginTop: 9,
    color: colors.muted,
    textAlign: "center",
    fontSize: 14,
  },
  addButton: {
    width: "100%",
    maxWidth: 290,
    marginTop: 28,
  },
  listHeader: {
    marginBottom: 20,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 20,
    fontWeight: "600",
  },
  count: {
    marginTop: 6,
    color: colors.muted,
    fontSize: 13,
  },
  totalContainer: {
    alignItems: "flex-end",
  },
  totalCaption: {
    color: colors.muted,
    fontSize: 12,
  },
  total: {
    marginTop: 3,
    color: colors.text,
    fontSize: 18,
    fontWeight: "700",
  },
  columnLabels: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingBottom: 10,
  },
  columnLabel: {
    color: "#A0A19B",
    fontSize: 9,
    fontWeight: "700",
    letterSpacing: 1.2,
  },
  productLabel: {
    flex: 1,
  },
  quantityLabel: {
    width: 70,
    textAlign: "right",
  },
  priceLabel: {
    width: 74,
    textAlign: "right",
    marginLeft: 14,
  },
  list: {
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    backgroundColor: colors.surface,
  },
});
