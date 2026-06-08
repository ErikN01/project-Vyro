import { APP_STORE_URL, PLAY_STORE_URL } from '../config/appLinks';
import './AppStoreButtons.css';

type AppStoreButtonsProps = {
  size?: 'md' | 'lg';
  className?: string;
};

const AppStoreButtons = ({ size = 'md', className = '' }: AppStoreButtonsProps) => {
  const appStoreHref = APP_STORE_URL || '/register';
  const playStoreHref = PLAY_STORE_URL || '/register';

  return (
    <div className={`app-store-buttons app-store-buttons--${size} ${className}`.trim()}>
      <a
        href={appStoreHref}
        className="store-badge store-badge--apple"
        target={APP_STORE_URL ? '_blank' : undefined}
        rel={APP_STORE_URL ? 'noopener noreferrer' : undefined}
        aria-label="Download on the App Store"
      >
        <svg className="store-badge-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.8-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M13 3.5c.73-.83 1.94-1.46 2.94-1.5.13 1.17-.34 2.35-1.04 3.19-.69.85-1.83 1.51-2.95 1.42-.15-1.15.41-2.35 1.05-3.11z"
          />
        </svg>
        <span className="store-badge-text">
          <span className="store-badge-line">Download on the</span>
          <span className="store-badge-name">App Store</span>
        </span>
      </a>

      <a
        href={playStoreHref}
        className="store-badge store-badge--google"
        target={PLAY_STORE_URL ? '_blank' : undefined}
        rel={PLAY_STORE_URL ? 'noopener noreferrer' : undefined}
        aria-label="Get it on Google Play"
      >
        <svg className="store-badge-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="currentColor"
            d="M3.6 1.8c-.3.2-.6.6-.6 1.1v18.2c0 .5.3.9.6 1.1l.1.1 10.2-10.2v-.2L3.7 1.7l-.1.1zm11.4 7.5-2.5-2.5 7.8-4.5c.4-.2.8 0 .9.4l-6.2 6.6zm-2.5 2.5 2.5 2.5-6.2 6.6c-.2.4-.6.6-.9.4l7.8-4.5-2.5-2.5zm.7 3.2 2.5 2.5-10.2 5.9c-.5.3-1 .1-1.2-.4l8.9-8zm9.1-7.1-2.8 1.6-3.1-3.1 3.1-3.1 2.8 1.6c.7.4.7 1.6 0 2z"
          />
        </svg>
        <span className="store-badge-text">
          <span className="store-badge-line">Get it on</span>
          <span className="store-badge-name">Google Play</span>
        </span>
      </a>
    </div>
  );
};

export default AppStoreButtons;
