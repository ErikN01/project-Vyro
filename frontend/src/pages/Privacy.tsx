import './Legal.css';

export default function Privacy() {
  return (
    <div className="legal-page">
      <div className="legal-card">
        <h1>Privacy Policy</h1>
        <p className="legal-updated">Last updated: 29 June 2026</p>

        <p>
          This Privacy Policy explains how VyroExp ("Vyro," "we," "us," or "our") collects, uses,
          stores, and shares personal information when you use the Vyro mobile application, our
          websites, and related services (together, the "Services").
        </p>
        <p>
          Vyro is a gamified fitness and wellness service that lets users track activities such as
          walking, running, and cycling; complete challenges; earn in-app rewards; plan routes; and
          connect supported fitness-data services. Vyro is not a medical diagnosis, treatment, or
          emergency service.
        </p>

        <div className="legal-callout">
          <strong>Questions or concerns?</strong> If you do not agree with this Policy, do not use
          the Services. You can contact us or submit a privacy request at{' '}
          <a href="/contact" style={{ color: '#c4b5fd' }}>vyroexp.com/contact</a>.
        </div>

        <h2>Summary of key points</h2>
        <table>
          <thead>
            <tr>
              <th>Topic</th>
              <th>At a glance</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>What we collect</td>
              <td>Account identifiers, fitness and activity data, location when enabled, purchase records, communications, and device or usage data.</td>
            </tr>
            <tr>
              <td>Sensitive data</td>
              <td>Health and fitness information, precise location, and account credentials may be sensitive under applicable law.</td>
            </tr>
            <tr>
              <td>How we use it</td>
              <td>To operate Vyro, verify activity, award progress or rewards, secure accounts, support users, analyze performance, and comply with law.</td>
            </tr>
            <tr>
              <td>Health-data boundary</td>
              <td>We do not use health or fitness data for advertising, marketing, offer-wall targeting, sale, or unrelated data mining.</td>
            </tr>
            <tr>
              <td>Who receives it</td>
              <td>Contracted service providers, app-platform partners, and other recipients described in this Policy.</td>
            </tr>
            <tr>
              <td>Your controls</td>
              <td>Manage app permissions and notifications in device settings; manage your account in-app; and contact us to exercise privacy rights.</td>
            </tr>
          </tbody>
        </table>

        <h2>Table of contents</h2>
        <ol className="legal-toc">
          {[
            'Scope and who we are',
            'Information we collect',
            'How we use personal information',
            'Legal bases for processing',
            'When and with whom we share information',
            'Third-party services and integrations',
            'Cookies, analytics, and tracking controls',
            'Data retention',
            'Information security',
            'Your privacy rights',
            'International transfers and regional rights',
            'Children and age eligibility',
            'Changes to this Policy',
            'Contacting us and submitting requests',
          ].map((title, i) => (
            <li key={i}><a href={`#section-${i + 1}`}>{i + 1}. {title}</a></li>
          ))}
        </ol>

        <h2 id="section-1">1. Scope and who we are</h2>
        <p>
          VyroExp, based in Norway, is the controller responsible for the personal information
          described in this Policy. This Policy applies when you download or use Vyro, visit a Vyro
          website that links to it, contact us, participate in challenges or events, or otherwise
          interact with the Services.
        </p>
        <p>
          Some features are optional and require separate device or in-app permission. Refusing an
          optional permission does not affect unrelated features, although the feature that needs the
          data may not work. Third-party websites and services have their own privacy practices, even
          when Vyro links to or integrates with them.
        </p>

        <h2 id="section-2">2. Information we collect</h2>
        <p>
          The information we process depends on the features you use, the permissions you grant, and
          how you interact with us. We collect information directly from you, automatically from your
          device, and — when you choose to connect them — from supported platforms and services.
        </p>

        <table>
          <thead>
            <tr>
              <th>Category</th>
              <th>Examples</th>
              <th>Source and purpose</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Account and profile</td>
              <td>Email address, username, account identifier, login credentials or authentication tokens, profile preferences.</td>
              <td>You; authentication providers. To create, authenticate, secure, and manage your account.</td>
            </tr>
            <tr>
              <td>Fitness and activity</td>
              <td>Steps, distance, activity type, duration, workout records, challenge progress, and reward eligibility.</td>
              <td>You; device sensors; Apple Health/HealthKit; Health Connect. To provide activity features and verify progress.</td>
            </tr>
            <tr>
              <td>Location and route data</td>
              <td>Approximate or precise device location, route waypoints and coordinate data (Route Planner), and location derived from IP address, when enabled.</td>
              <td>Device permissions, GPS, Wi-Fi, or IP address. To record supported outdoor activity, calculate distance, and provide route-planning features.</td>
            </tr>
            <tr>
              <td>Purchases</td>
              <td>Product, transaction identifier, receipt status, purchase history, and virtual-item or reward records.</td>
              <td>App-store provider. To fulfill purchases, restore entitlements, prevent fraud, and keep accounting records.</td>
            </tr>
            <tr>
              <td>Communications</td>
              <td>Support messages, feedback, survey responses, and marketing preferences.</td>
              <td>You. To respond, provide support, improve Vyro, and manage communication preferences.</td>
            </tr>
            <tr>
              <td>Device, log, and usage</td>
              <td>IP address, device identifiers where permitted, operating system, app version, session timestamps, feature interactions, diagnostics, and security events.</td>
              <td>Automatically from the app, website, and servers. To operate, secure, debug, measure, and improve the Services.</td>
            </tr>
          </tbody>
        </table>

        <div className="legal-callout">
          <strong>Health-data commitment:</strong> Vyro uses connected health and fitness data to
          provide user-requested fitness functionality, such as activity tracking, challenge
          verification, progress, and rewards. We do not use or disclose connected health data for
          targeted advertising, marketing, offer-wall targeting, sale to data brokers, or unrelated
          profiling.
        </div>

        <p>
          Vyro does not request government identification numbers, voiceprints, fingerprints, or
          facial-recognition templates for core fitness functionality.
        </p>

        <h2 id="section-3">3. How we use personal information</h2>
        <ul>
          <li><strong>Provide and personalize the Services.</strong> Operate activity tracking, challenges, progress, rewards, route planning, and user-requested features.</li>
          <li><strong>Create and manage accounts.</strong> Register users, authenticate sessions, restore access, and maintain account settings.</li>
          <li><strong>Verify activity and rewards.</strong> Validate activity records, detect duplicate or manipulated events, calculate progress, and credit rewards.</li>
          <li><strong>Communicate.</strong> Send service messages, respond to support, request feedback, and — with permission — send marketing communications.</li>
          <li><strong>Keep Vyro safe.</strong> Detect, investigate, and prevent fraud, abuse, security incidents, and violations of our terms.</li>
          <li><strong>Analyze and improve.</strong> Understand feature performance and usage, diagnose crashes, test improvements, and measure non-health marketing effectiveness where permitted.</li>
          <li><strong>Comply with law and protect rights.</strong> Meet legal, tax, accounting, regulatory, and dispute-resolution obligations.</li>
        </ul>

        <h2 id="section-4">4. Legal bases for processing</h2>
        <p>
          If the GDPR, UK GDPR, or similar law applies, we rely on one or more of the following
          legal bases depending on the purpose and context:
        </p>
        <ul>
          <li><strong>Contract.</strong> Processing necessary to provide the Services, manage your account, track activity, fulfill purchases, and administer rewards.</li>
          <li><strong>Consent.</strong> Optional access to health, fitness, motion, precise location, notifications, and marketing. You may withdraw consent at any time.</li>
          <li><strong>Legitimate interests.</strong> Security, fraud prevention, service improvement, basic analytics, and support — where those interests are not overridden by your rights.</li>
          <li><strong>Legal obligations.</strong> Processing needed to comply with law, tax or accounting duties, and regulatory obligations.</li>
        </ul>
        <p>
          For health data or another special category, we also rely on your explicit consent or
          another condition permitted by applicable law. Withdrawing consent does not affect
          processing that was lawful before withdrawal.
        </p>

        <h2 id="section-5">5. When and with whom we share information</h2>
        <p>
          We disclose personal information only as described below, as needed to provide a feature
          you request, or with your direction or consent.
        </p>
        <table>
          <thead>
            <tr>
              <th>Recipient category</th>
              <th>Why they may receive data</th>
              <th>Data involved</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Infrastructure and operations</td>
              <td>Cloud hosting, databases, content delivery, authentication, customer support, communications, crash reporting, and fraud-prevention providers.</td>
              <td>Account, technical, and support data. Activity data only when necessary and contractually protected.</td>
            </tr>
            <tr>
              <td>Platform and integration providers</td>
              <td>Apple, Google, app stores, health-data platforms, mapping services, and push-notification services.</td>
              <td>Data needed to connect the feature, process a purchase, deliver notifications, or respond to platform requests.</td>
            </tr>
            <tr>
              <td>Analytics providers</td>
              <td>Providers such as Google Analytics, where enabled and legally permitted.</td>
              <td>Device, usage, and interaction data. Connected health data is excluded.</td>
            </tr>
            <tr>
              <td>Professional advisers and authorities</td>
              <td>Lawyers, auditors, insurers, regulators, courts, and law enforcement.</td>
              <td>Information reasonably necessary for advice, compliance, legal process, or protection of rights.</td>
            </tr>
          </tbody>
        </table>
        <p>
          We do not sell personal information for money and do not sell consumer health data.
        </p>

        <h2 id="section-6">6. Third-party services and integrations</h2>
        <p>
          <strong>Apple Health / HealthKit.</strong> If you connect Apple Health, Vyro accesses
          only authorized data types for disclosed fitness features. Purchases made through Apple are
          processed by Apple; Vyro receives transaction and entitlement information, not full card
          details.
        </p>
        <p>
          <strong>Google Fit / Health Connect.</strong> On supported Android services, our use and
          transfer of information received through Google APIs complies with the Google API Services
          User Data Policy, including applicable Limited Use requirements.
        </p>
        <p>
          <strong>Maps and route services.</strong> The Route Planner uses OpenStreetMap tiles.
          Route waypoints and coordinates you place are stored in your account and are not shared
          with advertising providers.
        </p>

        <h2 id="section-7">7. Cookies, analytics, and tracking controls</h2>
        <p>
          Vyro's website may use cookies, local storage, and similar technologies for security,
          account sessions, preferences, diagnostics, and analytics. Non-essential technologies are
          subject to consent or opt-out rights where required.
        </p>
        <p>
          Where applicable law requires recognition of an opt-out preference signal, such as Global
          Privacy Control, we will treat a valid signal as a request to opt out for the browser or
          device that sends it.
        </p>

        <h2 id="section-8">8. Data retention</h2>
        <p>
          We keep personal information only for as long as reasonably necessary for the purposes
          described in this Policy, including while your account is active, and for any additional
          period required for security, fraud prevention, disputes, legal compliance, tax,
          accounting, or enforcement. When information is no longer needed, we delete it or
          anonymize it. Deleting your account removes or deactivates information from active systems,
          but limited records may be retained where legally justified.
        </p>

        <h2 id="section-9">9. Information security</h2>
        <p>
          We use administrative, technical, and organizational measures designed to protect personal
          information. Measures may include access controls, authentication safeguards, secure
          development practices, vendor controls, monitoring, and protections for data in transit and
          storage where appropriate.
        </p>
        <p>
          No transmission or storage system is completely secure. You are responsible for protecting
          your credentials and using secure devices and networks. If a security incident triggers a
          notification duty, we will notify affected users and authorities as required by applicable
          law.
        </p>

        <h2 id="section-10">10. Your privacy rights</h2>
        <p>
          Depending on where you live and subject to legal exceptions, you may have the right to:
        </p>
        <ul>
          <li>Confirm whether we process your personal information and access a copy.</li>
          <li>Correct inaccurate or incomplete information.</li>
          <li>Delete information in qualifying circumstances.</li>
          <li>Restrict or object to certain processing.</li>
          <li>Receive information you provided in a portable format where the right applies.</li>
          <li>Withdraw consent at any time for future processing based on consent.</li>
          <li>Opt out of direct marketing, sale or sharing as defined by law, targeted advertising, or certain profiling.</li>
          <li>Complain to a supervisory or data-protection authority.</li>
        </ul>

        <p>
          <strong>EEA, United Kingdom, and Switzerland.</strong> If you are in the EEA, UK, or
          Switzerland, you may complain to your local data-protection authority. In Norway, the
          supervisory authority is{' '}
          <a
            href="https://www.datatilsynet.no"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: '#c4b5fd' }}
          >
            Datatilsynet
          </a>.
        </p>

        <p>
          You can review or change profile information in account settings. You can turn off push
          notifications and revoke health, fitness, motion, or location permissions in device or
          platform settings.
        </p>

        <h2 id="section-11">11. International transfers and regional rights</h2>
        <p>
          VyroExp is based in Norway. Service providers and recipients may process information in
          other countries. Where required, we use recognized transfer safeguards such as an
          adequacy decision, standard contractual clauses, or another lawful mechanism.
        </p>
        <p>
          Residents of Canada, Australia, New Zealand, and other regions may have additional rights
          under local law, including access, correction, deletion, consent withdrawal, or complaint
          rights. Contact us first so we can address the issue.
        </p>

        <h2 id="section-12">12. Children and age eligibility</h2>
        <p>
          The Services are not directed to children under 13, and we do not knowingly collect
          personal information from a child under 13. Where a higher minimum age or
          parental-consent requirement applies, users must meet that requirement. If you believe a
          child has provided personal information contrary to these rules, contact us so we can
          investigate and take appropriate action.
        </p>

        <h2 id="section-13">13. Changes to this Policy</h2>
        <p>
          We may update this Policy to reflect changes in the Services, technology, law, or our
          practices. The revised version will show a new "Last updated" date. If a change is
          material, we may provide additional notice in the app or on our website.
        </p>

        <h2 id="section-14">14. Contacting us and submitting requests</h2>
        <p>
          For questions, complaints, privacy requests, consent withdrawal, account deletion, or
          appeals, contact us through the{' '}
          <a href="/contact" style={{ color: '#c4b5fd' }}>Contact page</a> and state that it is a
          privacy request. We may verify your identity using information reasonably related to the
          request. We use verification information only for verification, security, fraud prevention,
          and compliance.
        </p>
        <table>
          <thead>
            <tr>
              <th>Contact</th>
              <th>Details</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Controller</td>
              <td>VyroExp</td>
            </tr>
            <tr>
              <td>Country</td>
              <td>Norway</td>
            </tr>
            <tr>
              <td>Contact form</td>
              <td><a href="/contact" style={{ color: '#c4b5fd' }}>vyroexp.com/contact</a></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
