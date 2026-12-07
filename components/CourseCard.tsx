import { Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { Course } from "../models/course";
import { colors } from "../constants/colors";

type CourseCardProps = {
  course: Course;
  isLast?: boolean;
  onToggleAchete: (achete: boolean) => void;
  onSupprimer: () => void;
  onModifier: () => void;
};

export function CourseCard({
  course,
  isLast = false,
  onToggleAchete,
  onSupprimer,
  onModifier,
}: CourseCardProps) {
  return (
    <View style={[styles.card, !isLast && styles.separator]}>
      <View style={styles.details}>
        <View style={styles.nameLine}>
          <Text style={[styles.name, course.achete && styles.achete]}>
            {course.nom}
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Modifier ${course.nom}`}
            onPress={onModifier}
            hitSlop={8}
            style={styles.editButton}
          >
            <Text style={styles.editIcon}>✎</Text>
          </Pressable>
        </View>

        {course.commentaire ? (
          <Text style={styles.commentaire}>{course.commentaire}</Text>
        ) : null}

        <View style={styles.actions}>
          <View style={styles.achat}>
            <Text style={styles.achatLabel}>
              {course.achete ? "Acheté" : "Pas encore acheté"}
            </Text>
            <Switch
              value={course.achete}
              onValueChange={onToggleAchete}
              trackColor={{ false: "#D8D8D2", true: "#A7C9AA" }}
              thumbColor={course.achete ? "#3E7545" : "#FFFFFF"}
              accessibilityLabel={`Marquer ${course.nom} comme ${
                course.achete ? "non acheté" : "acheté"
              }`}
            />
          </View>

          <Pressable
            accessibilityRole="button"
            onPress={onSupprimer}
            hitSlop={8}
          >
            <Text style={styles.supprimer}>Supprimer</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.infos}>
        <Text style={styles.quantite}>× {course.quantite}</Text>
        <Text style={styles.prix}>
          {course.prix.toLocaleString("fr-FR", {
            style: "currency",
            currency: "EUR",
          })}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  nameLine: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  name: {
    flex: 1,
    color: colors.text,
    fontSize: 15,
    fontWeight: "600",
  },
  editButton: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 9,
    backgroundColor: colors.soft,
  },
  editIcon: {
    color: colors.text,
    fontSize: 18,
  },
  card: {
    minHeight: 112,
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: colors.surface,
  },
  separator: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  details: {
    flex: 1,
    gap: 6,
  },
  achete: {
    color: colors.muted,
    textDecorationLine: "line-through",
  },
  commentaire: {
    color: colors.muted,
    fontSize: 12,
  },
  actions: {
    marginTop: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  achat: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  achatLabel: {
    color: colors.muted,
    fontSize: 11,
  },
  supprimer: {
    color: "#A33A32",
    fontSize: 12,
    fontWeight: "600",
  },
  infos: {
    alignItems: "flex-end",
    gap: 8,
  },
  quantite: {
    color: colors.muted,
    fontSize: 13,
  },
  prix: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "600",
  },
});
