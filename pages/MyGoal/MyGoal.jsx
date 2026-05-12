// MyGoal.jsx
import Button from '../../components/ui/Button';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase/firebase';
import { useAuth } from '../../src/AuthContext';
import MealLogger from '../../components/MealLogger/MealLogger';

const LS_KEYS = {
  START: 'mygoal_startWeight',
  GOAL: 'mygoal_goalWeight',
  CURRENT: 'mygoal_currentWeight',
  GOAL_TYPE: 'mygoal_goalType',
  CALORIES: 'mygoal_calculatedCalories',
  META: 'mygoal_meta',
};

export default function MyGoal({
  currentWeight,
  setCurrentWeight,
  goalWeight,
  setGoalWeight,
}) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = user?.uid;

  // --- Local input states
  const [cwLocal, setCwLocal] = useState(currentWeight ?? '');
  const [gwLocal, setGwLocal] = useState(goalWeight ?? '');
  const [startWeight, setStartWeight] = useState('');
  const [goalType, setGoalType] = useState('Cut');
  const [goalTypeUserSelected, setGoalTypeUserSelected] = useState(false);
  const [height, setHeight] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [activityLevel, setActivityLevel] = useState('Moderate Exercise');
  const [isRecalcBusy, setIsRecalcBusy] = useState(false);
  const [calculatedCalories, setCalculatedCalories] = useState(null);
  const [goalFormOpen, setGoalFormOpen] = useState(true);

  // Nutrition Summary
  const [nutritionVersion, setNutritionVersion] = useState(0);
  const [summaryDate, setSummaryDate] = useState(
    () => new Date().toISOString().slice(0, 10)
  );
  const [summaryTotals, setSummaryTotals] = useState({
    calories: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
  });
  const [animProtein, setAnimProtein] = useState(0);
  const [animCarbs, setAnimCarbs] = useState(0);
  const [animFat, setAnimFat] = useState(0);

  // --- Load localStorage
  useEffect(() => {
    try {
      const s = localStorage.getItem(LS_KEYS.START);
      const g = localStorage.getItem(LS_KEYS.GOAL);
      const c = localStorage.getItem(LS_KEYS.CURRENT);
      const gt = localStorage.getItem(LS_KEYS.GOAL_TYPE);
      const cal = localStorage.getItem(LS_KEYS.CALORIES);
      const meta = JSON.parse(localStorage.getItem(LS_KEYS.META) || '{}');

      if (s && !startWeight) setStartWeight(s);
      if (g && !gwLocal) {
        setGwLocal(g);
        if (!goalWeight) setGoalWeight(Number(g));
      }
      if (c && !cwLocal) {
        setCwLocal(c);
        if (!currentWeight) setCurrentWeight(Number(c));
      }
      if (gt && !goalType) setGoalType(gt);
      if (cal && !calculatedCalories) setCalculatedCalories(Number(cal));
      if (meta.height && !height) setHeight(String(meta.height));
      if (meta.age && !age) setAge(String(meta.age));
      if (meta.gender && !gender) setGender(meta.gender);
      if (meta.activityLevel && !activityLevel)
        setActivityLevel(meta.activityLevel);
    } catch (err) {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Sync do Firestore
  useEffect(() => {
    if (!userId) return;

    const fetchGoal = async () => {
      try {
        const docRef = doc(db, 'users', userId, 'goal', 'current');
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          if (data.startWeight && !startWeight)
            setStartWeight(String(data.startWeight));
          if (data.currentWeight && !cwLocal) {
            setCwLocal(String(data.currentWeight));
            setCurrentWeight(Number(data.currentWeight));
          }
          if (data.goalWeight && !gwLocal) {
            setGwLocal(String(data.goalWeight));
            setGoalWeight(Number(data.goalWeight));
          }
          if (data.goalType && !goalType) setGoalType(data.goalType);
          if (data.calculatedCalories && !calculatedCalories) {
            setCalculatedCalories(Number(data.calculatedCalories));
          }
          if (data.meta) {
            if (data.meta.height && !height)
              setHeight(String(data.meta.height));
            if (data.meta.age && !age) setAge(String(data.meta.age));
            if (data.meta.gender && !gender) setGender(data.meta.gender);
            if (data.meta.activityLevel && !activityLevel) {
              setActivityLevel(data.meta.activityLevel);
            }
          }
        }
      } catch (err) {
        console.error('Erro ao buscar goal do Firestore:', err);
      }
    };

    fetchGoal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const toNum = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : NaN;
  };

  const cw = toNum(cwLocal);
  const gw = toNum(gwLocal);
  const sw = toNum(startWeight);

  // --- Auto detect CUT/BULK
  useEffect(() => {
    if (goalTypeUserSelected) return;
    if (!Number.isFinite(sw) || !Number.isFinite(gw)) return;

    if (gw < sw && goalType !== 'Cut') setGoalType('Cut');
    else if (gw > sw && goalType !== 'Bulk') setGoalType('Bulk');
  }, [gwLocal, startWeight, goalTypeUserSelected, goalType, sw, gw]);

  const resolvedGoalType = goalType;

  // --- Recalculate calories
  const activityMultipliers = {
    Sedentary: 1.2,
    'Light Exercise': 1.375,
    'Moderate Exercise': 1.55,
    'Very Active': 1.725,
  };

  const recalculateCalories = () => {
    const h = toNum(height);
    const a = toNum(age);
    const wForCalc = Number.isFinite(cw) ? cw : Number.isFinite(sw) ? sw : NaN;

    if (!Number.isFinite(wForCalc) || !Number.isFinite(h) || !Number.isFinite(a)) {
      alert(
        'Por favor insere Current Weight (ou Start Weight), Height e Age para recalcular as calorias.'
      );
      return;
    }

    setIsRecalcBusy(true);
    setTimeout(() => {
      let bmr =
        gender === 'Male'
          ? 10 * wForCalc + 6.25 * h - 5 * a + 5
          : 10 * wForCalc + 6.25 * h - 5 * a - 161;

      const mult = activityMultipliers[activityLevel] || 1.55;
      let tdee = bmr * mult;
      if (resolvedGoalType === 'Cut') tdee = Math.round(tdee * 0.8);
      else if (resolvedGoalType === 'Bulk') tdee = Math.round(tdee * 1.15);
      else tdee = Math.round(tdee);

      setCalculatedCalories(tdee);

      try {
        localStorage.setItem(LS_KEYS.CALORIES, String(tdee));
      } catch (err) {}

      setIsRecalcBusy(false);
    }, 300);
  };

  // --- Save goal
  const handleSaveGoal = async () => {
    const meta = {
      height: height || null,
      age: age || null,
      gender,
      activityLevel,
    };

    const cwNum = toNum(cwLocal);
    const gwNum = toNum(gwLocal);
    const swNum = toNum(startWeight);

    const goalData = {
      startWeight: Number.isFinite(swNum) ? swNum : null,
      currentWeight: Number.isFinite(cwNum) ? cwNum : null,
      goalWeight: Number.isFinite(gwNum) ? gwNum : null,
      goalType: resolvedGoalType,
      calculatedCalories,
      meta,
    };

    if (Number.isFinite(cwNum)) setCurrentWeight(cwNum);
    if (Number.isFinite(gwNum)) setGoalWeight(gwNum);

    try {
      Object.entries({
        [LS_KEYS.START]: goalData.startWeight,
        [LS_KEYS.CURRENT]: goalData.currentWeight,
        [LS_KEYS.GOAL]: goalData.goalWeight,
        [LS_KEYS.GOAL_TYPE]: resolvedGoalType,
        [LS_KEYS.CALORIES]: calculatedCalories,
        [LS_KEYS.META]: JSON.stringify(meta),
      }).forEach(([k, v]) => {
        if (v != null) localStorage.setItem(k, String(v));
      });
    } catch (err) {
      console.error('Erro localStorage', err);
    }

    if (!userId) {
      alert('Necessário estar logado para guardar na Firestore.');
      return;
    }

    try {
      await setDoc(doc(db, 'users', userId, 'goal', 'current'), goalData);
      alert('Goal guardado na Firestore com sucesso!');
    } catch (err) {
      console.error('Erro Firestore', err);
      alert('Erro ao guardar goal na Firestore.');
    }
  };

  // --- Reset goal
  const handleReset = async () => {
    if (!window.confirm('Resetar goal e apagar dados locais e na Firestore?'))
      return;

    try {
      Object.values(LS_KEYS).forEach((k) => localStorage.removeItem(k));
    } catch (err) {
      console.error('Erro ao limpar localStorage:', err);
    }

    setCwLocal('');
    setGwLocal('');
    setStartWeight('');
    setGoalType('Cut');
    setGoalTypeUserSelected(false);
    setHeight('');
    setAge('');
    setGender('Male');
    setActivityLevel('Moderate Exercise');
    setCalculatedCalories(null);
    setCurrentWeight('');
    setGoalWeight('');

    if (!userId) return;

    try {
      await setDoc(doc(db, 'users', userId, 'goal', 'current'), {
        startWeight: null,
        currentWeight: null,
        goalWeight: null,
        goalType: 'Cut',
        calculatedCalories: null,
        meta: {
          height: null,
          age: null,
          gender: 'Male',
          activityLevel: 'Moderate Exercise',
        },
      });
      alert('Goal resetado com sucesso na Firestore!');
    } catch (err) {
      console.error('Erro ao resetar Firestore:', err);
      alert('Erro ao resetar goal na Firestore.');
    }
  };

  // --- Capture current weight as start weight
  const captureStartWeight = () => {
    if (cwLocal === '' || Number.isNaN(cw)) {
      alert('Insere um Current Weight válido para capturar como Start Weight.');
      return;
    }
    setStartWeight(cwLocal);
    try {
      localStorage.setItem(LS_KEYS.START, String(cwLocal));
    } catch (err) {}
  };

  // --- Progress calculation
  let progress = 0;
  let kgRemainingText = '';
  if (!Number.isNaN(sw) && !Number.isNaN(gw) && !Number.isNaN(cw)) {
    if (resolvedGoalType === 'Cut') {
      const totalToLose = sw - gw;
      const alreadyLost = sw - cw;
      if (totalToLose > 0) progress = (alreadyLost / totalToLose) * 100;
      kgRemainingText = `${Math.max((cw - gw).toFixed(1), 0)} kg até ao objetivo`;
    } else {
      const totalToGain = gw - sw;
      const alreadyGained = cw - sw;
      if (totalToGain > 0) progress = (alreadyGained / totalToGain) * 100;
      kgRemainingText = `${Math.max((gw - cw).toFixed(1), 0)} kg até ao objetivo`;
    }
  }
  if (!isFinite(progress) || progress < 0) progress = 0;
  if (progress > 100) progress = 100;

  const displayCurrent = cwLocal || '—';
  const displayGoal = gwLocal || '—';
  const displayStart = startWeight || '—';
  const displayCalories = calculatedCalories
    ? `${calculatedCalories} kcal`
    : '—';

  // --- Nutrition Summary: carregar totals do dia atual
  useEffect(() => {
    if (!userId || !summaryDate) return;

    const loadSummary = async () => {
      try {
        const dayRef = doc(db, 'users', userId, 'mealDays', summaryDate);
        const snap = await getDoc(dayRef);
        if (!snap.exists()) {
          setSummaryTotals({ calories: 0, protein: 0, carbs: 0, fat: 0 });
          return;
        }
        const data = snap.data();
        const meals = data.meals || [];
        const totals = meals.reduce(
          (acc, meal) => ({
            calories: acc.calories + (meal.totals?.calories || 0),
            protein: acc.protein + (meal.totals?.protein || 0),
            carbs: acc.carbs + (meal.totals?.carbs || 0),
            fat: acc.fat + (meal.totals?.fat || 0),
          }),
          { calories: 0, protein: 0, carbs: 0, fat: 0 }
        );
        setSummaryTotals(totals);
      } catch (err) {
        console.error('Erro a carregar Nutrition Summary:', err);
      }
    };

    loadSummary();
  }, [userId, summaryDate, nutritionVersion]);

  const totalMacros =
    summaryTotals.protein + summaryTotals.carbs + summaryTotals.fat;
  const pctProtein = totalMacros
    ? Math.round((summaryTotals.protein / totalMacros) * 100)
    : 0;
  const pctCarbs = totalMacros
    ? Math.round((summaryTotals.carbs / totalMacros) * 100)
    : 0;
  const pctFat = totalMacros
    ? Math.round((summaryTotals.fat / totalMacros) * 100)
    : 0;

  const circumference = 502;
  const strokeProtein = (circumference * animProtein) / 100;
  const strokeCarbs = (circumference * animCarbs) / 100;
  const strokeFat = (circumference * animFat) / 100;

  // animação suave do donut
  useEffect(() => {
    let frame;
    let start;

    const from = { p: animProtein, c: animCarbs, f: animFat };
    const to = { p: pctProtein, c: pctCarbs, f: pctFat };
    const duration = 400;

    const step = (ts) => {
      if (!start) start = ts;
      const t = Math.min((ts - start) / duration, 1);
      const ease = t * (2 - t); // ease-out

      setAnimProtein(from.p + (to.p - from.p) * ease);
      setAnimCarbs(from.c + (to.c - from.c) * ease);
      setAnimFat(from.f + (to.f - from.f) * ease);

      if (t < 1) frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [pctProtein, pctCarbs, pctFat]);

  // --- Goal Timeline estimate
  let kgRemaining = null;
  if (!Number.isNaN(sw) && !Number.isNaN(gw) && !Number.isNaN(cw)) {
    kgRemaining =
      resolvedGoalType === 'Cut'
        ? Math.max(sw - gw, 0)
        : Math.max(gw - sw, 0);
  }

  let weeksEstimate = null;
  let estimatedEndDate = null;
  if (kgRemaining && kgRemaining > 0) {
    // ritmo razoável ~0.5–0.75 kg/semana cut, ~0.5 bulk [web:713][web:651]
    const paceKgPerWeek =
      resolvedGoalType === 'Cut'
        ? 0.75
        : resolvedGoalType === 'Bulk'
        ? 0.5
        : 0.5;
    weeksEstimate = Math.ceil(kgRemaining / paceKgPerWeek);

    const now = new Date();
    const end = new Date(now);
    end.setDate(now.getDate() + weeksEstimate * 7);
    estimatedEndDate = end.toLocaleDateString();
  }

  // --- JSX
  return (
    <>
      <div className="goal-header">
        <div className="goal-stats">
          <h2>Current Goal</h2>

          <div className="stat-grid">
            <div className="stat-box">
              <div className="stat-label">Current Weight</div>
              <div className="stat-value">{displayCurrent} kg</div>
            </div>

            <div className="stat-box">
              <div className="stat-label">Start Weight</div>
              <div className="stat-value">{displayStart} kg</div>
            </div>

            <div className="stat-box">
              <div className="stat-label">Goal Weight</div>
              <div className="stat-value">{displayGoal} kg</div>
            </div>

            <div className="stat-box">
              <div className="stat-label">Goal Type</div>
              <div className="stat-value">{resolvedGoalType}</div>
            </div>

            <div className="stat-box">
              <div className="stat-label">Daily Calories</div>
              <div className="stat-value">{displayCalories}</div>
            </div>
          </div>

          {/* PROGRESS */}
          <div className="progress-section">
            <div className="progress-label">
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>

            <div className="progress-bar" aria-label="progress">
              <div
                className="progress-fill"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div style={{ marginTop: '0.5rem', color: '#999' }}>
              {kgRemainingText ||
                (startWeight
                  ? 'Captura o peso inicial para ver o progresso.'
                  : 'Captura o peso inicial para iniciar o tracking.')}
            </div>
          </div>
        </div>

        {/* body diagram */}
        <div className="body-svg">
          <svg
            className="body-diagram"
            viewBox="0 0 200 400"
            onClick={() => navigate('/workouts')}
          >
            <circle
              className="body-part"
              cx="100"
              cy="30"
              r="20"
              fill="rgba(255,255,255,0.2)"
              stroke="white"
              strokeWidth="1"
            />
            <rect
              className="body-part"
              x="70"
              y="55"
              width="60"
              height="80"
              rx="10"
              fill="rgba(255,255,255,0.2)"
              stroke="white"
              strokeWidth="1"
            />
            <rect
              className="body-part"
              x="40"
              y="60"
              width="25"
              height="70"
              rx="12"
              fill="rgba(255,255,255,0.2)"
              stroke="white"
              strokeWidth="1"
            />
            <rect
              className="body-part"
              x="135"
              y="60"
              width="25"
              height="70"
              rx="12"
              fill="rgba(255,255,255,0.2)"
              stroke="white"
              strokeWidth="1"
            />
            <rect
              className="body-part"
              x="75"
              y="140"
              width="20"
              height="100"
              rx="10"
              fill="rgba(255,255,255,0.2)"
              stroke="white"
              strokeWidth="1"
            />
            <rect
              className="body-part"
              x="105"
              y="140"
              width="20"
              height="100"
              rx="10"
              fill="rgba(255,255,255,0.2)"
              stroke="white"
              strokeWidth="1"
            />
            <text
              x="100"
              y="270"
              fill="white"
              fontSize="12"
              textAnchor="middle"
              opacity="0.8"
            >
              Click to view workouts
            </text>
          </svg>
        </div>
      </div>

      {/* FORM + MEAL LOGGER + RIGHT PANELS */}
      <div className="goal-content">
        {/* LEFT FORM + MEAL LOGGER */}
        <div>
          {/* GOAL FORM PANEL */}
          <div className="panel">
            <button
              type="button"
              className="panel-header clickable"
              onClick={() => setGoalFormOpen((prev) => !prev)}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                width: '100%',
                background: 'transparent',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                marginBottom: '0.5rem',
              }}
            >
              <h3 className="panel-title">Goal Form</h3>
              <span style={{ fontSize: '0.9rem', opacity: 0.7 }}>
                {goalFormOpen ? 'Hide' : 'Show'}
              </span>
            </button>

            <div className={`panel-body ${goalFormOpen ? 'open' : ''}`}>
              <div className="form-grid">
                <div className="form-group">
                  <label>Current Weight (kg)</label>
                  <input
                    type="text"
                    value={cwLocal}
                    onChange={(e) => setCwLocal(e.target.value)}
                    placeholder="ex: 85"
                  />
                </div>

                <div className="form-group">
                  <label>Goal Weight (kg)</label>
                  <input
                    type="text"
                    value={gwLocal}
                    onChange={(e) => setGwLocal(e.target.value)}
                    placeholder="ex: 75"
                  />
                </div>

                <div className="form-group">
                  <label>Start Weight (kg)</label>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <input
                      type="number"
                      value={startWeight}
                      onChange={(e) => setStartWeight(e.target.value)}
                      placeholder="captura ou insere o peso inicial"
                    />
                    <Button variant="outline" onClick={captureStartWeight}>
                      Capturar atual
                    </Button>
                  </div>
                </div>

                <div className="form-group">
                  <label>Goal Type</label>
                  <input
                    type="text"
                    value={goalType}
                    readOnly
                    style={{
                      background: '#f2f2f2',
                      opacity: 0.8,
                      cursor: 'not-allowed',
                    }}
                  />
                </div>

                <div className="form-group">
                  <label>Height (cm)</label>
                  <input
                    type="number"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    placeholder="175"
                  />
                </div>

                <div className="form-group">
                  <label>Age</label>
                  <input
                    type="number"
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="30"
                  />
                </div>

                <div className="form-group">
                  <label>Gender</label>
                  <select
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                  >
                    <option>Male</option>
                    <option>Female</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Activity Level</label>
                  <select
                    value={activityLevel}
                    onChange={(e) => setActivityLevel(e.target.value)}
                  >
                    <option>Sedentary</option>
                    <option>Light Exercise</option>
                    <option>Moderate Exercise</option>
                    <option>Very Active</option>
                  </select>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: '0.5rem',
                  marginTop: '0.75rem',
                }}
              >
                <Button
                  variant="primary"
                  onClick={(e) => {
                    e.preventDefault();
                    recalculateCalories();
                  }}
                  disabled={isRecalcBusy}
                  style={{ flex: 1 }}
                >
                  {isRecalcBusy ? 'A calcular...' : 'Recalculate Calories'}
                </Button>

                <Button
                  variant="outline"
                  onClick={handleSaveGoal}
                  style={{ flex: 1 }}
                >
                  Save Goal
                </Button>

                <Button
                  variant="ghost"
                  onClick={handleReset}
                  style={{ flex: 1 }}
                >
                  Reset Goal
                </Button>
              </div>

              {calculatedCalories && (
                <div
                  className="mt-2"
                  style={{
                    padding: '1rem',
                    background: 'rgba(109,220,95,0.12)',
                    borderRadius: '8px',
                    textAlign: 'center',
                  }}
                >
                  <p
                    style={{
                      color: '#666',
                      marginBottom: '.25rem',
                    }}
                  >
                    Recommended Daily Calories
                  </p>
                  <p
                    style={{
                      fontSize: '1.6rem',
                      fontWeight: 700,
                    }}
                  >
                    {calculatedCalories} kcal
                  </p>
                  <p
                    style={{
                      fontSize: '.85rem',
                      color: '#666',
                      marginTop: '.25rem',
                    }}
                  >
                    {resolvedGoalType === 'Cut'
                      ? 'Défice de aproximadamente 20%'
                      : 'Surplus de aproximadamente 15%'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* MEAL LOGGER COMPONENT */}
          <MealLogger onMealsChanged={() => setNutritionVersion((v) => v + 1)} />
        </div>

        {/* RIGHT PANELS */}
        <div>
          {/* NUTRITION SUMMARY */}
          <div className="panel">
            <h3 className="panel-title">Nutrition Summary</h3>

            <input
              type="date"
              value={summaryDate}
              onChange={(e) => setSummaryDate(e.target.value)}
              style={{ marginBottom: '0.5rem' }}
            />

            <svg className="donut-chart" viewBox="0 0 200 200">
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="rgba(109, 220, 95, 0.15)"
                strokeWidth="40"
              />

              {/* Protein */}
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="#6DDC5F"
                strokeWidth="40"
                strokeDasharray={`${strokeProtein} ${
                  circumference - strokeProtein
                }`}
                transform="rotate(-90 100 100)"
              />
              {/* Carbs */}
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="#FF914D"
                strokeWidth="40"
                strokeDasharray={`${strokeCarbs} ${
                  circumference - strokeCarbs
                }`}
                strokeDashoffset={-strokeProtein}
                transform="rotate(-90 100 100)"
              />
              {/* Fat */}
              <circle
                cx="100"
                cy="100"
                r="80"
                fill="none"
                stroke="#FFD93D"
                strokeWidth="40"
                strokeDasharray={`${strokeFat} ${circumference - strokeFat}`}
                strokeDashoffset={-(strokeProtein + strokeCarbs)}
                transform="rotate(-90 100 100)"
              />

              <text
                x="100"
                y="95"
                textAnchor="middle"
                fontSize="18"
                fontWeight="700"
                fill="var(--text)"
              >
                {summaryTotals.calories || 0} kcal
              </text>
              <text
                x="100"
                y="115"
                textAnchor="middle"
                fontSize="11"
                fill="#888"
              >
                {summaryDate}
              </text>
            </svg>

            <div className="mt-2">
              <div
                style={{
                  display: 'flex',
                  gap: '.5rem',
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    width: '12px',
                    height: '12px',
                    background: '#6DDC5F',
                    borderRadius: 3,
                  }}
                />{' '}
                Protein {pctProtein || 0}% ({summaryTotals.protein || 0} g)
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: '.5rem',
                  alignItems: 'center',
                  marginTop: '.5rem',
                }}
              >
                <div
                  style={{
                    width: '12px',
                    height: '12px',
                    background: '#FF914D',
                    borderRadius: 3,
                  }}
                />{' '}
                Carbs {pctCarbs || 0}% ({summaryTotals.carbs || 0} g)
              </div>

              <div
                style={{
                  display: 'flex',
                  gap: '.5rem',
                  alignItems: 'center',
                  marginTop: '.5rem',
                }}
              >
                <div
                  style={{
                    width: '12px',
                    height: '12px',
                    background: '#FFD93D',
                    borderRadius: 3,
                  }}
                />{' '}
                Fats {pctFat || 0}% ({summaryTotals.fat || 0} g)
              </div>
            </div>
          </div>

          {/* GOAL TIMELINE */}
          <div className="panel">
            <h3 className="panel-title">Goal Timeline</h3>

            <div style={{ padding: '1rem' }}>
              <div
                style={{
                  borderLeft: '3px solid var(--primary)',
                  paddingLeft: '1rem',
                }}
              >
                <div style={{ marginBottom: '1.5rem' }}>
                  <div
                    style={{
                      width: '12px',
                      height: '12px',
                      background: 'var(--primary)',
                      borderRadius: '50%',
                      marginLeft: '-1.44rem',
                      marginBottom: '.5rem',
                    }}
                  />
                  <p style={{ fontWeight: '600' }}>Started</p>
                  <p style={{ fontSize: '.875rem', color: '#999' }}>
                    {displayStart !== '—'
                      ? `Start: ${displayStart} kg`
                      : 'Capture the start weight to begin tracking.'}
                  </p>
                </div>

                <div style={{ marginBottom: '1.5rem' }}>
                  <div
                    style={{
                      width: '12px',
                      height: '12px',
                      background: 'var(--primary)',
                      borderRadius: '50%',
                      marginLeft: '-1.44rem',
                      marginBottom: '.5rem',
                    }}
                  />
                  <p style={{ fontWeight: '600' }}>Current Progress</p>
                  <p style={{ fontSize: '.875rem', color: '#999' }}>
                    {displayStart} kg → {displayCurrent} kg → {displayGoal} kg
                  </p>
                </div>

                <div>
                  <div
                    style={{
                      width: '12px',
                      height: '12px',
                      background: 'var(--border)',
                      borderRadius: '50%',
                      marginLeft: '-1.44rem',
                      marginBottom: '.5rem',
                    }}
                  />
                  <p style={{ fontWeight: '600' }}>Goal Completion</p>
                  <p style={{ fontSize: '.875rem', color: '#999' }}>
                    {estimatedEndDate && weeksEstimate
                      ? `Achieve ${displayGoal} kg in ~${weeksEstimate} weeks (${estimatedEndDate})`
                      : `Achieve ${displayGoal} kg`}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
