export type Course = {
  id: string;
  nom: string;
  prix: number;
  quantite: number;
  commentaire?: string;
  achete: boolean;
};

export type NouvelleCourse = Omit<Course, "id" | "achete">;
