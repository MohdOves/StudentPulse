/** Demo seed — shown until Supabase returns data. */
export const MOCK_STUDENT = {
  full_name: "Husain Raza",
  roll_number: "CE2023042",
  branch: "Computer Engineering",
  year: "Year 2",
};

export const MOCK_NUTRITION_TODAY = {
  total_calories: 1840,
  total_protein_g: 72,
  total_carbs_g: 210,
  total_fat_g: 48,
  daily_goal_cal: 2200,
  last_meal_at: new Date().toISOString(),
};

export const MOCK_ENV = {
  device_id: "ESP32_CAM_01",
  aqi: 87,
  temperature: 32.1,
  humidity: 68,
  aqi_status: "Moderate" as const,
};

export const MOCK_AQI_HISTORY = [62, 70, 75, 80, 85, 88, 87, 87];

export const MOCK_STRESS = {
  stress_score: 61,
  stress_level: "Medium" as const,
  subject: "Algorithms",
  marks_obtained: 54,
  total_marks: 100,
  hours_studied: 4,
  attendance_percent: 74,
  recorded_at: new Date().toISOString(),
};

export const MOCK_ACTIVITY = {
  activity_type: "running" as const,
  duration_minutes: 45,
  steps: 6200,
  calories_burned: 310,
};

export const MOCK_WELLNESS = 69;

export const MOCK_MEALS = [
  {
    id: "m1",
    meal_type: "breakfast" as const,
    image_url:
      "https://images.unsplash.com/photo-1525351484163-7529414344d8?w=400&q=80",
    food_items: [
      {
        name: "Oats & milk",
        weight_grams: 220,
        calories: 320,
        protein_g: 12,
        carbs_g: 48,
        fat_g: 8,
      },
    ],
    total_calories: 320,
    total_protein_g: 12,
    total_carbs_g: 48,
    total_fat_g: 8,
    logged_at: new Date(Date.now() - 5 * 3600000).toISOString(),
  },
  {
    id: "m2",
    meal_type: "lunch" as const,
    image_url:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&q=80",
    food_items: [
      {
        name: "Dal Rice",
        weight_grams: 280,
        calories: 420,
        protein_g: 14,
        carbs_g: 68,
        fat_g: 8,
      },
      {
        name: "Curd",
        weight_grams: 100,
        calories: 98,
        protein_g: 3.5,
        carbs_g: 11,
        fat_g: 4,
      },
    ],
    total_calories: 518,
    total_protein_g: 17.5,
    total_carbs_g: 79,
    total_fat_g: 12,
    logged_at: new Date(Date.now() - 2 * 3600000).toISOString(),
  },
];

/** Last 7 days calories / activity minutes for charts */
export const MOCK_CALORIES_7D = [1620, 1780, 1540, 1900, 1720, 1810, 1840];
export const MOCK_ACTIVITY_MIN_7D = [35, 42, 28, 50, 40, 38, 45];

export const MOCK_ACTIVITY_HISTORY = [
  {
    id: "a1",
    activity_type: "running",
    duration_minutes: 45,
    steps: 6200,
    calories_burned: 310,
    recorded_at: new Date().toISOString(),
  },
  {
    id: "a2",
    activity_type: "walking",
    duration_minutes: 25,
    steps: 3100,
    calories_burned: 120,
    recorded_at: new Date(Date.now() - 86400000).toISOString(),
  },
];

export const MOCK_AQI_24H = Array.from({ length: 24 }, (_, i) => ({
  hour: i,
  aqi: 72 + Math.round(Math.sin(i / 4) * 12) + (i % 5),
}));
