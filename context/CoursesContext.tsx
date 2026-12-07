import { createContext, PropsWithChildren, useContext, useState } from "react";
import { Course } from "../models/course";

type NewCourse = Omit<Course, "id">;

type CoursesContextValue = {
  courses: Course[];
  ajouterCourse: (course: NewCourse) => void;
};

const CoursesContext = createContext<CoursesContextValue | undefined>(
  undefined,
);

export function CoursesProvider({ children }: PropsWithChildren) {
  const [courses, setCourses] = useState<Course[]>([]);

  function ajouterCourse(nouvelleCourse: NewCourse) {
    const course: Course = {
      ...nouvelleCourse,
      id: `${Date.now()}`,
    };

    setCourses((coursesActuelles) => [...coursesActuelles, course]);
  }

  return (
    <CoursesContext.Provider value={{ courses, ajouterCourse }}>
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
