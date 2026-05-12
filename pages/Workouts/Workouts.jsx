import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const programs = [
  {
    id: 'fullbody-3',
    level: 'Beginner',
    goal: 'General fitness',
    title: '3-Day Full Body',
    short: 'Perfect starting point if you are new to lifting.',
    split: 'Full body x3',
    daysPerWeek: 3,
    duration: '45–60 min',
    weeklyVolume: '~8–12 sets per muscle / week',
    scienceNote:
      'Training each muscle 2–3x/semana com volume moderado é ideal para iniciantes consolidarem técnica e força. 2–3 sessões semanais já dão ganhos sólidos.',
    schedule: [
      { day: 'Day 1', name: 'Full Body A', focus: 'Squat pattern, push, pull' },
      { day: 'Day 2', name: 'Full Body B', focus: 'Hinge, horizontal push, core' },
      { day: 'Day 3', name: 'Full Body C', focus: 'Single-leg, vertical pull, arms' },
    ],
    exampleDays: [
      {
        label: 'Full Body A',
        exercises: [
          { name: 'Back Squat', sets: '3 x 6–8' },
          { name: 'Bench Press', sets: '3 x 6–8' },
          { name: 'Lat Pulldown / Pull-ups', sets: '3 x 8–10' },
          { name: 'Romanian Deadlift', sets: '2 x 8–10' },
          { name: 'Plank', sets: '3 x 30–45s' },
        ],
      },
    ],
    bestFor: ['New lifters', 'People with limited time', 'Re-starting after a break'],
  },
  {
    id: 'upper-lower-4',
    level: 'Intermediate',
    goal: 'Muscle gain',
    title: '4-Day Upper / Lower',
    short: 'Classic hypertrophy template with enough volume and recovery.',
    split: 'UL UL',
    daysPerWeek: 4,
    duration: '60–75 min',
    weeklyVolume: '12–20 sets per major muscle / week',
    scienceNote:
      'Dividir em Upper/Lower 4x/semana permite 2 estímulos por grupo muscular, com volume dentro da faixa de 10–20 sets/semana recomendada para hipertrofia.[web:192][web:198]',
    schedule: [
      { day: 'Mon', name: 'Upper A', focus: 'Push + pull pesado' },
      { day: 'Tue', name: 'Lower A', focus: 'Quads + posterior chain' },
      { day: 'Thu', name: 'Upper B', focus: 'Volume / variações' },
      { day: 'Fri', name: 'Lower B', focus: 'Posterior + acessórios' },
    ],
    exampleDays: [
      {
        label: 'Upper A (Heavy)',
        exercises: [
          { name: 'Bench Press', sets: '4 x 5–6' },
          { name: 'Bent-Over Row', sets: '4 x 6–8' },
          { name: 'Overhead Press', sets: '3 x 6–8' },
          { name: 'Pull-ups / Lat Pulldown', sets: '3 x 8–10' },
          { name: 'Triceps Dips / Pushdowns', sets: '2–3 x 10–12' },
        ],
      },
      {
        label: 'Lower A (Quads focus)',
        exercises: [
          { name: 'Back Squat', sets: '4 x 6–8' },
          { name: 'Romanian Deadlift', sets: '3 x 8–10' },
          { name: 'Walking Lunges', sets: '3 x 10–12 steps/leg' },
          { name: 'Leg Curl', sets: '3 x 10–12' },
          { name: 'Standing Calf Raise', sets: '3 x 10–15' },
        ],
      },
    ],
    bestFor: ['Muscle gain', 'Recomp', 'People with 4 days / week'],
  },
  {
    id: 'ppl-6',
    level: 'Intermediate',
    goal: 'Muscle gain',
    title: '6-Day Push / Pull / Legs',
    short: 'High-frequency hypertrophy for when you can train almost every day.',
    split: 'PPL PPL',
    daysPerWeek: 5.5,
    duration: '60–75 min',
    weeklyVolume: '16–24 sets per major muscle / week',
    scienceNote:
      'Splits de 5–6 dias com PPL permitem muito volume distribuído em vários dias, mantendo a qualidade das séries. Ideal para quem já domina técnica.[web:190][web:198]',
    schedule: [
      { day: 'Mon', name: 'Push A', focus: 'Chest, shoulders, triceps' },
      { day: 'Tue', name: 'Pull A', focus: 'Back, biceps' },
      { day: 'Wed', name: 'Legs A', focus: 'Quads + posterior' },
      { day: 'Fri', name: 'Push B', focus: 'Variedade + volume' },
      { day: 'Sat', name: 'Pull B', focus: 'Volume e weak points' },
      { day: 'Sun (opt.)', name: 'Legs B', focus: 'Glutes/hamstrings + calves' },
    ],
    exampleDays: [
      {
        label: 'Push A',
        exercises: [
          { name: 'Bench Press', sets: '3–4 x 6–8' },
          { name: 'Incline DB Press', sets: '3 x 8–10' },
          { name: 'Shoulder Press', sets: '3 x 8–10' },
          { name: 'Lateral Raises', sets: '3 x 12–15' },
          { name: 'Triceps Pushdowns', sets: '3 x 10–12' },
        ],
      },
      {
        label: 'Pull A',
        exercises: [
          { name: 'Deadlift (heavy)', sets: '3 x 3–5' },
          { name: 'Pull-ups / Lat Pulldown', sets: '3 x 6–8' },
          { name: 'Chest-Supported Row', sets: '3 x 8–10' },
          { name: 'Face Pulls', sets: '3 x 12–15' },
          { name: 'Biceps Curls', sets: '3 x 10–12' },
        ],
      },
    ],
    bestFor: ['Bodybuilding style training', 'People that love the gym', 'High volume'],
  },
  {
    id: 'pplul-5',
    level: 'Advanced',
    goal: 'Muscle gain',
    title: '5-Day PPL + Upper / Lower',
    short: 'Hybrid: hypertrophy focus with strength emphasis on key lifts.',
    split: 'PPL + UL',
    daysPerWeek: 5,
    duration: '60–80 min',
    weeklyVolume: '14–22 sets per muscle / week',
    scienceNote:
      'Combinar dias de PPL com Upper/Lower permite 2–3 estímulos semanais por músculo, misturando dias de força com dias de volume.[web:186][web:189][web:191]',
    schedule: [
      { day: 'Mon', name: 'Push', focus: 'Chest/shoulders triceps (volume)' },
      { day: 'Tue', name: 'Pull', focus: 'Back/biceps (volume)' },
      { day: 'Wed', name: 'Legs', focus: 'Full lower body' },
      { day: 'Thu', name: 'Upper', focus: 'Heavy compounds upper' },
      { day: 'Fri', name: 'Lower', focus: 'Heavy squats/deads' },
    ],
    exampleDays: [
      {
        label: 'Upper (Strength bias)',
        exercises: [
          { name: 'Bench Press', sets: '5 x 3–5' },
          { name: 'Weighted Pull-ups / Row', sets: '4 x 4–6' },
          { name: 'Overhead Press', sets: '3 x 5–6' },
          { name: 'Accessory Chest/Back', sets: '2–3 x 8–10' },
        ],
      },
      {
        label: 'Legs (Strength bias)',
        exercises: [
          { name: 'Back Squat', sets: '5 x 3–5' },
          { name: 'Deadlift / RDL', sets: '3 x 4–6' },
          { name: 'Leg Press / Split Squats', sets: '3 x 8–10' },
          { name: 'Calves', sets: '3 x 10–15' },
        ],
      },
    ],
    bestFor: ['Intermediate/advanced lifters', 'Who like both strength & size', '5+ days / week'],
  },
  {
    id: 'fatloss-3',
    level: 'All levels',
    goal: 'Fat loss',
    title: '3-Day Lift + 2–3 Cardio',
    short: 'Keep muscle with focused lifting and add smart cardio on top.',
    split: 'Full body + cardio',
    daysPerWeek: 5,
    duration: '45–60 min',
    weeklyVolume: '8–12 sets per muscle + 2–3 cardio sessions',
    scienceNote:
      'Para perder gordura, o treino com pesos mantém a massa muscular; o défice calórico vem da dieta + cardio. 2–3 sessões de cardio de baixa a moderada intensidade são suficientes para a maioria.[web:154][web:195]',
    schedule: [
      { day: 'Mon', name: 'Full Body A', focus: 'Heavy compounds' },
      { day: 'Wed', name: 'Full Body B', focus: 'Moderate volume' },
      { day: 'Fri', name: 'Full Body C', focus: 'Accessories & weak points' },
      { day: 'Tue/Thu/Sat', name: 'Cardio', focus: '30–40 min LISS / intervals' },
    ],
    exampleDays: [
      {
        label: 'Full Body (Lift day)',
        exercises: [
          { name: 'Squat or Leg Press', sets: '3 x 6–8' },
          { name: 'Bench Press or DB Press', sets: '3 x 6–8' },
          { name: 'Row / Pulldown', sets: '3 x 8–10' },
          { name: 'RDL / Hip Thrust', sets: '2–3 x 8–10' },
          { name: 'Core (Plank / Cable crunch)', sets: '3 x 30–45s or 12–15' },
        ],
      },
    ],
    bestFor: ['Cutting phases', 'Busy people', 'Anyone who wants simple structure'],
  },
];

const glossarySections = [
  {
    id: 'hypertrophy-basics',
    title: 'Hypertrophy: how muscle actually grows',
    items: [
      {
        term: 'Muscular hypertrophy',
        def: 'É o aumento do tamanho do músculo, porque as fibras aumentam de tamanho (mais proteínas contráteis e mais “material” dentro da célula). Não acontece de um dia para o outro.[web:212][web:215]',
      },
      {
        term: 'Mechanical tension',
        def: 'É o “peso” efetivo que o músculo sente ao mover cargas desafiantes. É considerado o principal motor da hipertrofia, mais importante do que só “sentir pump”.[web:209][web:218]',
      },
      {
        term: 'Metabolic stress & pump',
        def: 'Aquela sensação de queima e pump vem de acumulação de metabolitos. Ajuda, mas sem cargas minimamente pesadas e séries duras, não constrói músculo sozinha.[web:209][web:218]',
      },
      {
        term: 'Progressive overload',
        def: 'Gradualmente fazer mais: mais peso, mais reps, mais sets semanais ou melhor técnica. Sem overload ao longo das semanas, o corpo adapta-se e deixa de crescer.[web:206][web:217]',
      },
      {
        term: '“Vou ficar demasiado grande?”',
        def: 'Ganhar músculo é lento. Mesmo com treino perfeito, o crescimento é em gramas por semana, não em quilos. Não vais acordar “gigante” por acidente.[web:215]',
      },
    ],
  },
  {
    id: 'failure-fatigue',
    title: 'Failure, effort and recovery',
    items: [
      {
        term: 'Training to failure',
        def: 'Treinar até falha = ponto em que já não consegues mais uma repetição com boa forma. O mais produtivo é 0–3 reps da falha, não rebentar sempre.[web:208][web:165][web:217]',
      },
      {
        term: 'Technical vs muscular failure',
        def: 'Falha técnica: paras quando a técnica quebra. Falha muscular: falhas a rep mesmo com forma aceitável. Falha absoluta (reps tortas) raramente é necessária.[web:208]',
      },
      {
        term: 'Junk volume',
        def: 'Séries demasiado leves ou fáceis para contar como estímulo. Só acumulam fadiga e tempo perdido. Melhor menos sets duros do que muito “meio gás”.[web:157]',
      },
      {
        term: 'Deload',
        def: 'Semana (ou alguns dias) com menos carga/volume para recuperar. Ajuda a sair de platôs e evitar acumular fadiga crónica.[web:165]',
      },
      {
        term: 'Overreaching vs overtraining',
        def: 'Overreaching: fase curta de treino pesado, seguida de recuperação e supercompensação. Overtraining de verdade é fadiga crónica, sono mau e regressão, e é raro.[web:165][web:221]',
      },
    ],
  },
  {
    id: 'splits-lingo',
    title: 'Gym splits & lingo',
    items: [
      {
        term: 'Full Body',
        def: 'Treinos onde trabalhas o corpo todo numa sessão, 2–4x/semana. Ótimo para iniciantes e fases ocupadas.[web:197][web:205]',
      },
      {
        term: 'Upper / Lower',
        def: 'Dias de parte superior (peito, costas, ombros, braços) e parte inferior (pernas, glúteos). 3–4 dias disto é ouro para a maioria.[web:191][web:202]',
      },
      {
        term: 'Push / Pull / Legs (PPL)',
        def: 'Push: peito/ombros/tríceps. Pull: costas/bíceps. Legs: pernas/glúteos. Muito usado para 5–6 dias e alto volume.[web:190][web:200]',
      },
      {
        term: 'PPLUL (Push/Pull/Legs + Upper/Lower)',
        def: 'Híbrido em 5 dias: primeiros dias foco em volume, últimos dias mais força pesada.[web:186][web:189]',
      },
      {
        term: 'Powerlifting',
        def: 'Desporto focado em squat, bench e deadlift. O objetivo é o maior 1RM possível nestes três, não estética.[web:193][web:205]',
      },
    ],
  },
  {
    id: 'standards',
    title: 'Strength standards (sem bullshit)',
    items: [
      {
        term: 'Regra 300 / 400 / 500',
        def: 'Para homens naturais: ~140 kg bench, ~180 kg squat, ~225 kg deadlift são níveis de força muito respeitáveis, mas não obrigatórios.[web:210]',
      },
      {
        term: 'Bodyweight benchmarks',
        def: 'Guias gerais (homens, lean): squat 1.5x peso corporal, bench ~1.2x, deadlift ~2x, OHP ~0.8x, 8+ pull-ups limpos já são muito bons.[web:216]',
      },
      {
        term: '“Sou fraco?”',
        def: 'Se estás mais forte do que há 6–12 meses, estás a ir bem. Comparar-te a strangers no Instagram raramente é justo ou útil.',
      },
    ],
  },
  {
    id: 'random-terms',
    title: 'Outros termos que aparecem muito',
    items: [
      {
        term: 'DOMS',
        def: 'Delayed Onset Muscle Soreness. Dor 24–72h depois do treino. Indica estímulo novo, mas não é obrigatório para crescer.[web:214][web:215]',
      },
      {
        term: 'AMRAP',
        def: '“As Many Reps As Possible”: fazer o máximo de reps num set com boa técnica, normalmente para testar progresso.[web:214][web:223]',
      },
      {
        term: 'RIR / RPE',
        def: 'RIR (Reps In Reserve): reps que sobrariam até à falha. RPE: quão difícil foi a série. 1–3 RIR (RPE 7–9) é onde a maior parte do progresso acontece.[web:217]',
      },
      {
        term: 'Mind-muscle connection',
        def: 'Focar no músculo alvo durante o movimento. Ajuda técnica e recrutamento, mas não substitui carga e volume.[web:214][web:208]',
      },
      {
        term: 'Plateau',
        def: 'Estagnação de progresso mesmo com consistência. Normalmente resolve-se com mais overload, ajuste de volume ou dormir/comer melhor.[web:206]',
      },
    ],
  },
];

export default function Workouts() {
  const navigate = useNavigate();
  const [selectedLevel, setSelectedLevel] = useState('Intermediate');
  const [selectedGoal, setSelectedGoal] = useState('Muscle gain');
  const [openProgramId, setOpenProgramId] = useState('upper-lower-4');
    const [glossaryOpen, setGlossaryOpen] = useState(true); // ⬅️ novo


  const filteredPrograms = programs.filter(
    (p) =>
      (selectedLevel === 'All' || p.level === selectedLevel || p.level === 'All levels') &&
      (selectedGoal === 'All' || p.goal === selectedGoal || p.goal === 'General fitness')
  );

  const handleToggleProgram = (id) => {
    setOpenProgramId((prev) => (prev === id ? null : id));
  };

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '980px' }}>
        <button className="back-btn" onClick={() => navigate('/goal')}>
          <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
          </svg>
          Back to My Goal
        </button>

        <div className="workouts-header">
          <div>
            <h2 className="section-title">Evidence-based Workout Library</h2>
            <p className="section-subtitle">
              Choose a program that matches your schedule, experience and goal — no guesswork, just
              clear structure.
            </p>
          </div>
          <div className="workouts-header-meta">
            <div className="workouts-badge">
              <span className="dot" />
              <span>2–3x/week per muscle • 10–20 hard sets • Long-term progress</span>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="workouts-filters">
          <div className="filter-group">
            <span className="filter-label">Experience</span>
            <div className="filter-pills">
              <button
                className={`filter-pill ${selectedLevel === 'Beginner' ? 'active' : ''}`}
                onClick={() => setSelectedLevel('Beginner')}
              >
                Beginner
              </button>
              <button
                className={`filter-pill ${selectedLevel === 'Intermediate' ? 'active' : ''}`}
                onClick={() => setSelectedLevel('Intermediate')}
              >
                Intermediate
              </button>
              <button
                className={`filter-pill ${selectedLevel === 'Advanced' ? 'active' : ''}`}
                onClick={() => setSelectedLevel('Advanced')}
              >
                Advanced
              </button>
              <button
                className={`filter-pill ${selectedLevel === 'All' ? 'active' : ''}`}
                onClick={() => setSelectedLevel('All')}
              >
                All
              </button>
            </div>
          </div>

          <div className="filter-group">
            <span className="filter-label">Goal</span>
            <div className="filter-pills">
              <button
                className={`filter-pill ${selectedGoal === 'Muscle gain' ? 'active' : ''}`}
                onClick={() => setSelectedGoal('Muscle gain')}
              >
                Muscle gain
              </button>
              <button
                className={`filter-pill ${selectedGoal === 'Fat loss' ? 'active' : ''}`}
                onClick={() => setSelectedGoal('Fat loss')}
              >
                Fat loss
              </button>
              <button
                className={`filter-pill ${selectedGoal === 'Strength' ? 'active' : ''}`}
                onClick={() => setSelectedGoal('Strength')}
              >
                Strength
              </button>
              <button
                className={`filter-pill ${
                  selectedGoal === 'General fitness' ? 'active' : ''
                }`}
                onClick={() => setSelectedGoal('General fitness')}
              >
                General
              </button>
              <button
                className={`filter-pill ${selectedGoal === 'All' ? 'active' : ''}`}
                onClick={() => setSelectedGoal('All')}
              >
                All
              </button>
            </div>
          </div>
        </div>

        {/* Programs list */}
        <div className="workouts-programs">
          {filteredPrograms.map((program) => {
            const isOpen = openProgramId === program.id;
            return (
              <div
                key={program.id}
                className={`program-card ${isOpen ? 'program-card-open' : ''}`}
              >
                <button
                  className="program-header"
                  onClick={() => handleToggleProgram(program.id)}
                >
                  <div className="program-header-main">
                    <div className="program-title-row">
                      <h3 className="program-title">{program.title}</h3>
                      <span className="program-pill">{program.split}</span>
                    </div>
                    <p className="program-short">{program.short}</p>
                    <div className="program-meta-row">
                      <span className="program-meta-pill">{program.level}</span>
                      <span className="program-meta-pill">{program.goal}</span>
                      <span className="program-meta-pill">
                        {program.daysPerWeek} days / week • {program.duration}
                      </span>
                    </div>
                  </div>
                  <svg
                    className={`program-chevron ${isOpen ? 'open' : ''}`}
                    width="20"
                    height="20"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                <div className={`program-body-wrapper ${isOpen ? 'open' : ''}`}>
                  <div className="program-body">
                    <div className="program-columns">
                      <div className="program-column">
                        <h4>Weekly structure</h4>
                        <ul className="program-schedule">
                          {program.schedule.map((d) => (
                            <li key={d.day}>
                              <span className="program-schedule-day">{d.day}</span>
                              <span className="program-schedule-name">{d.name}</span>
                              <span className="program-schedule-focus">{d.focus}</span>
                            </li>
                          ))}
                        </ul>

                        <div className="program-science">
                          <span className="program-science-label">Why this works</span>
                          <p>{program.scienceNote}</p>
                          <span className="program-volume">
                            {program.weeklyVolume}
                          </span>
                        </div>
                      </div>

                      <div className="program-column">
                        <h4>Example training days</h4>
                        {program.exampleDays.map((day) => (
                          <div key={day.label} className="program-example-day">
                            <div className="program-example-label">{day.label}</div>
                            <ul className="program-exercise-list">
                              {day.exercises.map((ex) => (
                                <li key={ex.name}>
                                  <span className="program-exercise-name">{ex.name}</span>
                                  <span className="program-exercise-sets">{ex.sets}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}

                        <div className="program-bestfor">
                          <span className="program-science-label">Best for</span>
                          <div className="program-bestfor-tags">
                            {program.bestFor.map((tag) => (
                              <span key={tag} className="program-meta-pill">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="program-footer">
                      <span className="program-footer-note">
                        Tip: run this program for at least 8–12 weeks and track your lifts to see
                        real progress.
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* GYM LINGO & CONCEPTS */}
        <div className="workouts-glossary">
          <button
            className="glossary-header-btn"
            onClick={() => setGlossaryOpen((prev) => !prev)}
          >
            <div>
              <h3>Gym Lingo & Concepts</h3>
              <p>
                Learn the language so you can ignore myths and focus on what actually makes you better.
              </p>
            </div>
            <svg
              className={`glossary-chevron ${glossaryOpen ? 'open' : ''}`}
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>

          <div className={`glossary-body-wrapper ${glossaryOpen ? 'open' : ''}`}>
            <div className="workouts-glossary-grid">
              {glossarySections.map((section) => (
                <div key={section.id} className="glossary-card">
                  <h4>{section.title}</h4>
                  <ul>
                    {section.items.map((item) => (
                      <li key={item.term}>
                        <span className="glossary-term">{item.term}</span>
                        <span className="glossary-def">{item.def}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
