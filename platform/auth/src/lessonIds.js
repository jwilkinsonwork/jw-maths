// A lesson's id, and the name people see (J, 27 Dec 2026). Ids have one form for every subject: MA-Y8-U5-L1, SCI-Y7-U6-L1. Only
// the form is checked: an id is just a name, and nothing is read out of one. The unit, year and subject are looked up
// (lesson_info in the database), because a lesson can move to another year and keep its id.
export const UNIT = /^[A-Z]{2,8}-Y[1-9]\d?-U[1-9]\d?$/, LESSON = /^[A-Z]{2,8}-Y[1-9]\d?-U[1-9]\d?-L[1-9]\d?$/, TOPIC = /^[A-Z]{2,8}-Y[1-9]\d?-U[1-9]\d?-L[1-9]\d?#[1-9]\d?$/;

// What students and teachers see, never the id: "Unit 5, Lesson 1: Rounding". A lesson that isn't from the class's own year
// says so: "Year 7, Unit 6, Lesson 1: Angles". place: { unitPlace, place, year }, or null when the lesson isn't known: then
// it's only the title. classYear: null if the class has none
export function lessonName(place, classYear, title) {
  const name = place && `${place.year === classYear ? "" : `Year ${place.year}, `}Unit ${place.unitPlace}, Lesson ${place.place}`;
  return [name, title].filter(Boolean).join(": ");
}
