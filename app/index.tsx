import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { CourseCard } from "../components/CourseCard";
import { PrimaryButton } from "../components/PrimaryButton";
import { colors } from "../constants/colors";
import { useCourses } from "../context/CoursesContext";

export default function CoursesScreen() {
  const { courses } = useCourses();

  const total = courses.reduce((somme, course) => somme + course.prix, 0);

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
        </View>

        <View style={styles.totalContainer}>
          <Text style={styles.totalCaption}>Total estimé</Text>
          <Text style={styles.total}>
            {total.toFixed(2).replace(".", ",")} €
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
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
