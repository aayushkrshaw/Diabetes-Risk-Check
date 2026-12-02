// Every field maps to a feature the model was trained on.
// `name` matches the JSON keys the Flask API expects.

const YES_NO = [
  { value: "1", label: "Yes" },
  { value: "0", label: "No" },
];

export const AGE_OPTIONS = [
  ["1", "18 to 24"], ["2", "25 to 29"], ["3", "30 to 34"], ["4", "35 to 39"],
  ["5", "40 to 44"], ["6", "45 to 49"], ["7", "50 to 54"], ["8", "55 to 59"],
  ["9", "60 to 64"], ["10", "65 to 69"], ["11", "70 to 74"], ["12", "75 to 79"],
  ["13", "80 or older"],
].map(([value, label]) => ({ value, label }));

export const STEPS = [
  {
    id: "basics",
    title: "About you",
    blurb: "Two details the model weighs heavily: age and body mass index.",
    fields: [
      {
        name: "sex",
        type: "choice",
        label: "Sex",
        help: "As recorded in the survey the model learned from.",
        options: [
          { value: "0", label: "Female" },
          { value: "1", label: "Male" },
        ],
      },
      {
        name: "age",
        type: "select",
        label: "Age group",
        options: AGE_OPTIONS,
      },
      {
        name: "bmi",
        type: "bmi",
        label: "Body mass index (BMI)",
        help: "Not sure? Use your height and weight below. Some guidelines use lower cut-offs for people of Asian descent.",
      },
    ],
  },
  {
    id: "history",
    title: "Health history",
    blurb: "Conditions a doctor has told you about, and how you rate your health.",
    fields: [
      { name: "highBP", type: "choice", label: "Told you have high blood pressure?", options: YES_NO },
      { name: "highChol", type: "choice", label: "Told you have high cholesterol?", options: YES_NO },
      {
        name: "cholCheck",
        type: "choice",
        label: "Cholesterol checked in the last 5 years?",
        options: YES_NO,
      },
      { name: "stroke", type: "choice", label: "Ever told you had a stroke?", options: YES_NO },
      {
        name: "heartDiseaseorAttack",
        type: "choice",
        label: "Coronary heart disease or heart attack?",
        help: "Ever diagnosed by a health professional.",
        options: YES_NO,
      },
      {
        name: "diffWalk",
        type: "choice",
        label: "Serious difficulty walking or climbing stairs?",
        options: YES_NO,
      },
      {
        name: "genHlth",
        type: "scale",
        label: "How would you rate your health in general?",
        options: [
          { value: "1", label: "Excellent" },
          { value: "2", label: "Very good" },
          { value: "3", label: "Good" },
          { value: "4", label: "Fair" },
          { value: "5", label: "Poor" },
        ],
      },
    ],
  },
  {
    id: "lifestyle",
    title: "Lifestyle",
    blurb: "Everyday habits. Answer for how you live now.",
    fields: [
      {
        name: "smoker",
        type: "choice",
        label: "Smoked at least 100 cigarettes in your life?",
        help: "About 5 packs. Counts even if you quit.",
        options: YES_NO,
      },
      {
        name: "physActivity",
        type: "choice",
        label: "Any physical activity in the past 30 days?",
        help: "Exercise outside of your regular job.",
        options: YES_NO,
      },
      { name: "fruits", type: "choice", label: "Eat fruit at least once a day?", options: YES_NO },
      { name: "veggies", type: "choice", label: "Eat vegetables at least once a day?", options: YES_NO },
      {
        name: "hvyAlcoholConsump",
        type: "choice",
        label: "Heavy drinker?",
        help: "More than 14 drinks a week for men, or more than 7 for women.",
        options: YES_NO,
      },
    ],
  },
  {
    id: "context",
    title: "Wellbeing and access",
    blurb: "Last step. These shape how risk shows up across a population.",
    fields: [
      {
        name: "mentHlth",
        type: "days",
        label: "Days in the past 30 when your mental health was not good",
        help: "Stress, depression and problems with emotions count.",
      },
      {
        name: "physHlth",
        type: "days",
        label: "Days in the past 30 when your physical health was not good",
        help: "Physical illness and injury count.",
      },
      { name: "anyHealthcare", type: "choice", label: "Have any kind of health coverage?", options: YES_NO },
      {
        name: "noDocbcCost",
        type: "choice",
        label: "Skipped seeing a doctor because of cost in the past year?",
        options: YES_NO,
      },
      {
        name: "education",
        type: "select",
        label: "Highest level of education",
        options: [
          { value: "1", label: "Never attended school, or kindergarten only" },
          { value: "2", label: "Grades 1 to 8" },
          { value: "3", label: "Grades 9 to 11" },
          { value: "4", label: "High school graduate or equivalent" },
          { value: "5", label: "Some college or technical school" },
          { value: "6", label: "College graduate" },
        ],
      },
      {
        name: "income",
        type: "select",
        label: "Annual household income",
        help: "The model was trained on US dollar bands. Pick the closest match.",
        options: [
          { value: "1", label: "Less than $10,000" },
          { value: "2", label: "$10,000 to $15,000" },
          { value: "3", label: "$15,000 to $20,000" },
          { value: "4", label: "$20,000 to $25,000" },
          { value: "5", label: "$25,000 to $35,000" },
          { value: "6", label: "$35,000 to $50,000" },
          { value: "7", label: "$50,000 to $75,000" },
          { value: "8", label: "$75,000 or more" },
        ],
      },
    ],
  },
];

export const ALL_FIELDS = STEPS.flatMap((s) => s.fields);

export const EMPTY_FORM = Object.fromEntries(
  ALL_FIELDS.map((f) => [f.name, f.type === "days" ? "0" : ""])
);

// A realistic profile so visitors can try the tool in one click.
export const SAMPLE_FORM = {
  sex: "0", age: "10", bmi: "32",
  highBP: "1", highChol: "0", cholCheck: "1", stroke: "0",
  heartDiseaseorAttack: "0", diffWalk: "0", genHlth: "3",
  smoker: "0", physActivity: "1", fruits: "1", veggies: "1", hvyAlcoholConsump: "0",
  mentHlth: "0", physHlth: "0", anyHealthcare: "1", noDocbcCost: "0",
  education: "5", income: "7",
};

export function isAnswered(field, form) {
  const v = form[field.name];
  if (field.type === "bmi") {
    const n = Number(v);
    return v !== "" && n >= 12 && n <= 98;
  }
  return v !== "" && v !== undefined;
}
