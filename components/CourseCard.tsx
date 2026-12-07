import { StyleSheet, Text, View } from "react-native";
import { colors } from "../constants/colors";
import { Course } from "../models/course";

type CourseCardProps = {
  course: Course;
  isLast?: boolean;
};

export function CourseCard({ course, isLast = false }: CourseCardProps) {
  return (
    <View style={[styles.card, !isLast && styles.separator]}>
      <View style={styles.productIcon}>
        <Text style={styles.iconText}>🛒</Text>
      </View>

      <View style={styles.details}>
        <Text style={styles.name}>{course.nom}</Text>
        {course.commentaire ? (
          <Text style={styles.comment}>{course.commentaire}</Text>
        ) : null}
      </View>

      <View style={styles.quantity}>
        <Text style={styles.quantityNumber}>{course.quantite}</Text>
        <Text style={styles.quantityLabel}>
          {course.quantite === 1 ? "unité" : "unités"}
        </Text>
      </View>

      <Text style={styles.price}>
        {course.prix.toFixed(2).replace(".", ",")} €
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 88,
    paddingHorizontal: 16,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.surface,
  },
  separator: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  productIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.soft,
    alignItems: "center",
    justifyContent: "center",
  },
  iconText: {
    fontSize: 19,
  },
  details: {
    flex: 1,
    gap: 5,
  },
  name: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  comment: {
    color: colors.muted,
    fontSize: 12,
  },
  quantity: {
    minWidth: 52,
    alignItems: "flex-end",
  },
  quantityNumber: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
  quantityLabel: {
    marginTop: 3,
    color: colors.muted,
    fontSize: 11,
  },
  price: {
    width: 74,
    textAlign: "right",
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
});
