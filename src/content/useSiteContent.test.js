import { shape, FALLBACK } from "./useSiteContent";

jest.mock("axios", () => ({ get: jest.fn() }));

test("the API lists become the same shapes as site.js", () => {
  const result = shape({
    lists: {
      program: [{ name: "BSc", level: "Bachelor's" }],
      course: [
        { year: 2, semester: 3, code: "MATH 201", name: "Analysis III", credits: 6, pdf: { url: "http://pdf" } },
        { year: 1, semester: 2, code: "MATH 111", name: "Analysis II", credits: 6, pdf: {} },
        { year: 1, semester: 1, code: "MATH 101", name: "Analysis I", credits: 6 },
      ],
      calendar: [{ semester: "Spring semester", label: "Exams", dates: "June" }, { semester: "Fall semester", label: "Exams", dates: "Jan" }],
      requirement: [{ text: "A degree", appliesTo: "Master's" }], step: [], fee: [{ program: "BSc", fee: "Public" }],
    },
    settings: { phone: "+1", examRules: ["No phones"] },
  });
  expect(result.PROGRAMS[0].learn).toEqual([]);
  expect(result.COURSES.map((year) => year.year)).toEqual(["Year 1", "Year 2"]);
  expect(result.COURSES[0].semesters.map((semester) => semester.name)).toEqual(["Semester 1", "Semester 2"]);
  expect(result.COURSES[1].semesters[0].courses[0]).toEqual(["MATH 201", "Analysis III", 6, "http://pdf"]);
  expect(result.CALENDAR.semesters.map((semester) => semester.name)).toEqual(["Fall semester", "Spring semester"]);
  expect(result.CALENDAR.rules).toEqual(["No phones"]);
  expect(result.ADMISSIONS.fees).toEqual([["BSc", "Public"]]);
  expect(result.SETTINGS.phone).toBe("+1");
  expect(result.SETTINGS.email).toBe(FALLBACK.SETTINGS.email);   // missing texts fall back
});
