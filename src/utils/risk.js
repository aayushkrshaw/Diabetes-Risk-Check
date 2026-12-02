// Bands match the backend (backend/app.py). In the training data, people who
// scored in each band reported diabetes about this often.
export const LOW_BELOW = 0.1;
export const HIGH_FROM = 0.3;
export const BASELINE = 0.139;
export const GAUGE_MAX = 0.6; // gauge tops out here; anything higher pins to the end

export const BANDS = {
  low: {
    key: "low",
    label: "Lower estimated risk",
    range: "Under 10%",
    observed: "about 3 in 100",
    headline: "Your answers look similar to people who rarely report diabetes.",
  },
  moderate: {
    key: "moderate",
    label: "Moderate estimated risk",
    range: "10% to 30%",
    observed: "about 18 in 100",
    headline: "Your answers overlap with a group where diabetes is more common than average.",
  },
  high: {
    key: "high",
    label: "Higher estimated risk",
    range: "30% and above",
    observed: "about 47 in 100",
    headline: "Your answers resemble a group where nearly half reported diabetes.",
  },
};

export function bandFor(p) {
  if (p < LOW_BELOW) return BANDS.low;
  if (p < HIGH_FROM) return BANDS.moderate;
  return BANDS.high;
}

export function calcBmi(heightCm, weightKg) {
  const h = Number(heightCm) / 100;
  const w = Number(weightKg);
  if (!h || !w || h < 0.8 || h > 2.5 || w < 20 || w > 400) return null;
  return Math.round((w / (h * h)) * 10) / 10;
}

export function bmiCategory(bmi) {
  const n = Number(bmi);
  if (!n) return "";
  if (n < 18.5) return "Below the usual healthy range";
  if (n < 25) return "Within the usual healthy range";
  if (n < 30) return "Above the usual healthy range";
  return "In the obesity range";
}

// Plain-language read-out of the answers that tend to raise risk.
// This is a rule-based summary of the person's own inputs, not model attribution.
export function factorsFrom(f) {
  const out = [];
  const bmi = Number(f.bmi);
  if (bmi >= 30) out.push({ text: `BMI of ${bmi} is in the obesity range`, tip: "weight" });
  else if (bmi >= 25) out.push({ text: `BMI of ${bmi} is above the usual healthy range`, tip: "weight" });
  if (f.highBP === "1") out.push({ text: "High blood pressure", tip: "bp" });
  if (f.highChol === "1") out.push({ text: "High cholesterol", tip: "chol" });
  if (f.cholCheck === "0") out.push({ text: "No cholesterol check in the last 5 years", tip: "checkup" });
  if (f.physActivity === "0") out.push({ text: "No physical activity in the past 30 days", tip: "move" });
  if (f.smoker === "1") out.push({ text: "Smoked 100 or more cigarettes in your life", tip: "smoke" });
  if (f.hvyAlcoholConsump === "1") out.push({ text: "Heavy alcohol use", tip: "alcohol" });
  if (f.fruits === "0" && f.veggies === "0") out.push({ text: "Little fruit or vegetable intake", tip: "food" });
  if (Number(f.genHlth) >= 4) out.push({ text: "You rate your general health as fair or poor", tip: null });
  if (f.diffWalk === "1") out.push({ text: "Difficulty walking or climbing stairs", tip: "move" });
  if (f.heartDiseaseorAttack === "1") out.push({ text: "Heart disease or a past heart attack", tip: null });
  if (f.stroke === "1") out.push({ text: "A past stroke", tip: null });
  if (Number(f.age) >= 9) out.push({ text: "Age 60 or older, when risk rises for everyone", tip: null });
  if (f.noDocbcCost === "1") out.push({ text: "Cost has stopped you seeing a doctor", tip: "checkup" });
  return out;
}

export const TIPS = {
  weight: {
    title: "Weight",
    body: "Losing even 5 to 7% of body weight lowers type 2 diabetes risk in people who are above a healthy weight.",
  },
  move: {
    title: "Movement",
    body: "Aim for about 150 minutes of moderate activity a week, such as brisk walking. Short walks after meals count.",
  },
  bp: {
    title: "Blood pressure",
    body: "Take readings regularly and follow your doctor's plan. Cutting back on salt helps for most people.",
  },
  chol: {
    title: "Cholesterol",
    body: "Ask your doctor whether diet, activity or medicine makes sense for your numbers.",
  },
  food: {
    title: "Food",
    body: "Build meals around vegetables, whole grains, beans and fruit. Swap sugary drinks for water.",
  },
  smoke: {
    title: "Smoking",
    body: "Quitting lowers diabetes and heart risk. Your doctor or a quitline can set you up with a plan.",
  },
  alcohol: {
    title: "Alcohol",
    body: "Cutting back helps blood sugar, weight and blood pressure.",
  },
  checkup: {
    title: "Check-ups",
    body: "A routine blood test can catch problems early. Many clinics run low-cost or free screening days.",
  },
};
