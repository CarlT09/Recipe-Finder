import { useState } from 'react';

export default function Settings({
  darkMode,
  toggleDarkMode,
  accordionOpen,
  toggleAccordion,
  userSettings,
  updateUserSetting,
}) {
  const notificationItems = [
    {
      id: 'email',
      title: 'Email alerts',
      desc: 'Receive recipe recommendations via email',
    },
    {
      id: 'goal',
      title: 'Goal reminders',
      desc: 'Daily reminders to log your meals',
    },
    {
      id: 'recipe',
      title: 'New recipe alerts',
      desc: 'Get notified when new recipes are added',
    },
  ];

  const handleToggleNotification = (id) => {
    const current = userSettings?.notifications?.[id] ?? false;
    updateUserSetting('notifications', id, !current);
  };

  return (
    <section className="section">
      <div className="container" style={{ maxWidth: '900px' }}>
        <h2 className="section-title">Settings</h2>
        <p className="section-subtitle">
          Manage your preferences and account settings
        </p>

        {/* Notifications */}
        <div className="accordion-item">
          <button
            className="accordion-header"
            onClick={() => toggleAccordion('notifications')}
          >
            <div>
              <div style={{ fontWeight: '600' }}>Notifications</div>
              <div
                style={{
                  fontSize: '0.875rem',
                  color: '#999',
                  fontWeight: '400',
                }}
              >
                Manage your notification preferences
              </div>
            </div>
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
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
          <div
            className={`accordion-content ${
              accordionOpen['notifications'] ? 'open' : ''
            }`}
          >
            <div className="accordion-body">
              {notificationItems.map((item) => {
                const active =
                  userSettings?.notifications?.[item.id] ?? false;

                return (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      padding: '1rem',
                      background: 'var(--secondary-bg)',
                      borderRadius: 'var(--radius-md)',
                      marginBottom: '0.75rem',
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontWeight: '600',
                          marginBottom: '0.25rem',
                        }}
                      >
                        {item.title}
                      </div>
                      <div
                        style={{ fontSize: '0.875rem', color: '#999' }}
                      >
                        {item.desc}
                      </div>
                    </div>
                    <div
                      className={`toggle-switch ${active ? 'active' : ''}`}
                      onClick={() => handleToggleNotification(item.id)}
                    >
                      <div className="toggle-thumb"></div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Preferences – Dark mode */}
        <div className="accordion-item">
          <button
            className="accordion-header"
            onClick={() => toggleAccordion('preferences')}
          >
            <div>
              <div style={{ fontWeight: '600' }}>Preferences</div>
              <div
                style={{
                  fontSize: '0.875rem',
                  color: '#999',
                  fontWeight: '400',
                }}
              >
                Customize your experience
              </div>
            </div>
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
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </button>
          <div
            className={`accordion-content ${
              accordionOpen['preferences'] ? 'open' : ''
            }`}
          >
            <div className="accordion-body">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1rem',
                  background: 'var(--secondary-bg)',
                  borderRadius: 'var(--radius-md)',
                }}
              >
                <div>
                  <div
                    style={{
                      fontWeight: '600',
                      marginBottom: '0.25rem',
                    }}
                  >
                    Dark mode
                  </div>
                  <div
                    style={{ fontSize: '0.875rem', color: '#999' }}
                  >
                    Enable dark theme
                  </div>
                </div>
                <div
                  className={`toggle-switch ${darkMode ? 'active' : ''}`}
                  onClick={toggleDarkMode}
                >
                  <div className="toggle-thumb"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
