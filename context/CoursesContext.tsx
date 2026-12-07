import {
  createContext,
  PropsWithChildren,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Course, NouvelleCourse } from "../models/course";
import { useAuth } from "./AuthContext";
import { supabase } from "../lib/superbase";
import { router } from "expo-router";

type CoursesContextValue = {
  courses: Course[];
  chargement: boolean;
  erreur: string | null;
  actualiserCourses: () => Promise<void>;
  ajouterCourse: (course: NouvelleCourse) => Promise<void>;
  supprimerCourse: (id: string) => Promise<void>;
  viderListe: () => Promise<void>;
  changerStatutAchat: (id: string, achete: boolean) => Promise<void>;
  modifierCourse: (id: string, course: NouvelleCourse) => Promise<void>;
};

type CourseSupabase = {
  id: string;
  nom: string;
  prix: number | string;
  quantite: number | string;
  commentaire: string | null;
  achete: boolean | null;
};

const CoursesContext = createContext<CoursesContextValue | undefined>(
  undefined,
);

async function deconnecterSur403(error: unknown) {
  if (typeof error !== "object" || error === null) return;

  const erreur = error as { status?: unknown; code?: unknown };
  const est403 = erreur.status === 403 || erreur.code === "42501";

  if (!est403) return;

  const { error: erreurLogout } = await supabase.auth.signOut();

  if (erreurLogout) {
    console.error("Erreur pendant la déconnexion :", erreurLogout.message);
  }

  router.replace("/auth/login");
}

function convertirCourse(ligne: CourseSupabase): Course {
  return {
    id: ligne.id,
    nom: ligne.nom,
    prix: Number(ligne.prix),
    quantite: Number(ligne.quantite),
    commentaire: ligne.commentaire ?? undefined,
    achete: ligne.achete ?? false,
  };
}

export function CoursesProvider({ children }: PropsWithChildren) {
  const { session, chargementSession } = useAuth();

  const [courses, setCourses] = useState<Course[]>([]);
  const [chargement, setChargement] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  const actualiserCourses = useCallback(async () => {
    if (!session) {
      setCourses([]);
      setChargement(false);
      return;
    }

    setChargement(true);
    setErreur(null);

    const { data, error } = await supabase
      .from("courses")
      .select("id, nom, prix, quantite, commentaire, achete")
      .order("created_at", { ascending: true });

    if (error) {
      await deconnecterSur403(error);
      setErreur(error.message);
      setChargement(false);
      return;
    }

    const lignes = (data ?? []) as CourseSupabase[];
    setCourses(lignes.map(convertirCourse));
    setChargement(false);
  }, [session]);

  useEffect(() => {
    if (chargementSession) return;

    if (!session) {
      setCourses([]);
      setChargement(false);
      return;
    }

    void actualiserCourses();
  }, [session, chargementSession, actualiserCourses]);

  async function modifierCourse(id: string, modifications: NouvelleCourse) {
    const { data, error } = await supabase
      .from("courses")
      .update({
        nom: modifications.nom,
        prix: modifications.prix,
        quantite: modifications.quantite,
        commentaire: modifications.commentaire ?? null,
      })
      .eq("id", id)
      .select("id, nom, prix, quantite, commentaire, achete")
      .single();

    if (error) {
      await deconnecterSur403(error);
      throw error;
    }

    const courseModifiee = convertirCourse(data as CourseSupabase);

    setCourses((coursesActuelles) =>
      coursesActuelles.map((course) =>
        course.id === id ? courseModifiee : course,
      ),
    );
  }

  async function ajouterCourse(nouvelleCourse: NouvelleCourse) {
    const { data, error } = await supabase
      .from("courses")
      .insert({
        nom: nouvelleCourse.nom,
        prix: nouvelleCourse.prix,
        quantite: nouvelleCourse.quantite,
        commentaire: nouvelleCourse.commentaire ?? null,
      })
      .select("id, nom, prix, quantite, commentaire, achete")
      .single();

    if (error) {
      await deconnecterSur403(error);
      throw error;
    }

    setCourses((actuelles) => [
      ...actuelles,
      convertirCourse(data as CourseSupabase),
    ]);
  }

  async function supprimerCourse(id: string) {
    const { error } = await supabase.from("courses").delete().eq("id", id);

    if (error) throw error;

    setCourses((actuelles) => actuelles.filter((course) => course.id !== id));
  }

  async function viderListe() {
    const ids = courses.map((course) => course.id);

    if (ids.length === 0) return;

    const { error } = await supabase.from("courses").delete().in("id", ids);

    if (error) throw error;

    setCourses([]);
  }

  async function changerStatutAchat(id: string, achete: boolean) {
    const { data, error } = await supabase
      .from("courses")
      .update({ achete })
      .eq("id", id)
      .select("id, nom, prix, quantite, commentaire, achete")
      .single();

    if (error) {
      await deconnecterSur403(error);
      throw error;
    }

    const courseModifiee = convertirCourse(data as CourseSupabase);

    setCourses((actuelles) =>
      actuelles.map((course) => (course.id === id ? courseModifiee : course)),
    );
  }

  return (
    <CoursesContext.Provider
      value={{
        courses,
        chargement,
        erreur,
        actualiserCourses,
        ajouterCourse,
        modifierCourse,
        supprimerCourse,
        viderListe,
        changerStatutAchat,
      }}
    >
      {children}
    </CoursesContext.Provider>
  );
}

export function useCourses() {
  const context = useContext(CoursesContext);

  if (!context) {
    throw new Error("useCourses doit être utilisé dans CoursesProvider.");
  }

  return context;
}
