import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { useNavigate } from 'react-router-dom';

export default function Home({ userSettings }) {
  const navigate = useNavigate();
  const features = [
    {
      icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z',
      title: 'Find Your Perfect Recipe',
      description: 'Search through 500+ recipes filtered by calories, price, and your fitness goals. Get personalized recommendations for bulk or cut phases.'
    },
    {
      icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
      title: 'Track Your Progress',
      description: 'Monitor your daily calorie intake, log meals, and track your progress towards your fitness goals with detailed weekly summaries.'
    }
  ];

  

  const stats = [
    { 
      icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253',
      value: '500+ Recipes'
    },
    { 
      icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
      value: '~2 Users'
    },
    { 
      icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
      value: '<30 min',
      subtitle: 'Avg. Cook Time'
    },
    { 
      icon: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z',
      value: '★ 4.8',
      subtitle: 'Rating'
    }
  ];

  const showGoalReminder = userSettings?.notifications?.goal;

  const apiNodes = [
    { title: 'TheMealDB', desc: 'Recipes & Ingredients' },
    { title: 'CalorieNinjas', desc: 'Nutrition Data' },
    { title: 'OpenFoodFacts', desc: 'Price Data (PT)' },
    { title: 'Frankfurter', desc: 'Currency Convert' },
    { title: 'Final Output', desc: 'Recipe + Nutrition + Price' }
  ];

  return (
    <>
      <div className="hero">
        <div
          className="hero-bg"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1673877483636-57076bc2a469?w=1920&h=1080&fit=crop')"
          }}
        ></div>
        <div className="hero-overlay"></div>
        <div className="hero-content">
          <h1>Cook Smart, Eat Well</h1>
          <p>Plan your meals to match your fitness goals and budget.</p>
          <div className="hero-cta">
            <Button variant="primary" onClick={() => navigate('/recipes')}>
              <svg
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
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              Find Recipes
            </Button>

            <Button variant="secondary" onClick={() => navigate('/goal')}>
              <svg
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
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Set My Goal
            </Button>
          </div>
        </div>

        <div className="hero-scroll-arrow">
          <svg width="32" height="32" fill="none" stroke="white" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/>
          </svg>
        </div>
      </div>

      <section className="section">
        <div className="container">
          <div className="grid grid-2">
            {features.map((feature, idx) => (
              <Card key={idx} className="feature-card">
                <div className="feature-icon">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={feature.icon}/>
                  </svg>
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </Card>
            ))}
          </div>

          {showGoalReminder && (
            <div
              className="goal-reminder-banner"
              style={{
                padding: '0.75rem 1rem',
                borderRadius: 'var(--radius-md)',
                background: 'rgba(109, 220, 95, 0.08)',
                border: '1px solid rgba(109, 220, 95, 0.35)',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
                marginBottom: '1rem',
              }}
            >
              <span
                style={{
                  width: '8px',
                  height: '8px',
                  borderRadius: '999px',
                  background: 'var(--primary)',
                }}
              />
              <div>
                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                  Don&apos;t forget to log your meals today
                </div>
                <div style={{ fontSize: '0.8rem', color: '#777' }}>
                  Goal reminders are enabled in your settings.
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-4 mt-4">
            {stats.map((stat, idx) => (
              <Card key={idx} className="stat-card">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={stat.icon}/>
                </svg>
                <h4>{stat.value}</h4>
                {stat.subtitle && <p>{stat.subtitle}</p>}
              </Card>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
