import { useState } from "react";

const roles = [
  {
    value: "donor",
    label: "Food donor",
    detail: "Share surplus food from your home or business",
  },
  {
    value: "NGO",
    label: "NGO / nonprofit",
    detail: "Find food and get it to your community",
  },
  {
    value: "user",
    label: "Community member",
    detail: "Discover food shared near you",
  },
  {
    value: "event_organization",
    label: "Event organization",
    detail: "Pass along good food after an event",
  },
];

function Header({ user, page, setPage, onAuth, onLogout }) {
  const links = ["Home", "About", "Contact"];

  return (
    <header className="site-header">
      <a
        className="brand"
        href="#"
        onClick={(event) => {
          event.preventDefault();
          setPage("Home");
        }}
      >
        <span className="brand-mark" aria-hidden="true">
          s
        </span>
        <span>
          share<span className="brand-highlight">plate</span>
        </span>
      </a>
      <nav className="main-nav" aria-label="Main navigation">
        {links.map((link) => (
          <button
            className={page === link ? "nav-link active" : "nav-link"}
            key={link}
            onClick={() => setPage(link)}
          >
            {link}
          </button>
        ))}
        {user && (
          <button
            className={page === "Dashboard" ? "nav-link active" : "nav-link"}
            onClick={() => setPage("Dashboard")}
          >
            Dashboard
          </button>
        )}
      </nav>
      <div className="header-actions">
        {user ? (
          <>
            <span className="header-user">{user.name}</span>
            <button
              className="button button-outline button-small"
              onClick={onLogout}
            >
              Sign out
            </button>
          </>
        ) : (
          <>
            <button
              className="button button-text"
              onClick={() => onAuth("login")}
            >
              Log in
            </button>
            <button
              className="button button-dark button-small"
              onClick={() => onAuth("register")}
            >
              Join Shareplate <span aria-hidden="true">↗</span>
            </button>
          </>
        )}
      </div>
    </header>
  );
}

function Footer({ setPage }) {
  return (
    <footer className="site-footer">
      <a
        className="brand footer-brand"
        href="#"
        onClick={(event) => {
          event.preventDefault();
          setPage("Home");
        }}
      >
        <span className="brand-mark" aria-hidden="true">
          s
        </span>
        <span>
          share<span className="brand-highlight">plate</span>
        </span>
      </a>
      <p>Good food deserves another table.</p>
      <div className="footer-links">
        <button onClick={() => setPage("About")}>Our story</button>
        <button onClick={() => setPage("Contact")}>Get in touch</button>
        <p>DESIGNED AND DEVELOPED BY <strong>MOHIT PRATAP SINGH</strong> </p>
      </div>
      <span className="copyright">© {new Date().getFullYear()} Shareplate</span>
    </footer>
  );
}

function Home({ onAuth, setPage }) {
  return (
    <>
      <main>
        <section className="hero-section">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="eyebrow-dot" /> GOOD FOOD. GOOD NEIGHBOURS.
            </span>
            <h1>
              Make a little extra
              <br />
              go <span>much further.</span>
            </h1>
            <p className="hero-description">
              Shareplate brings people with good food together with the people
              who need it. A simpler way to make sure nothing good goes to
              waste.
            </p>
            <div className="hero-actions">
              <button
                className="button button-green"
                onClick={() => onAuth("register")}
              >
                Find your way in <span aria-hidden="true">↗</span>
              </button>
              <button
                className="button button-text hero-secondary"
                onClick={() => setPage("About")}
              >
                How it works <span aria-hidden="true">→</span>
              </button>
            </div>
            <div className="hero-proof">
              <div className="proof-avatars" aria-hidden="true">
                <span>J</span>
                <span>M</span>
                <span>A</span>
                <b>+</b>
              </div>
              <p>
                <strong>A table with room for everyone.</strong>
                <br />
                Join your local food-sharing community.
              </p>
            </div>
          </div>
          <div
            className="hero-art"
            role="img"
            aria-label="Fresh food ready to be shared"
          >
            <div className="art-note">
              <span className="note-icon">✳</span>
              <span>
                Made to be
                <br />
                <strong>shared.</strong>
              </span>
            </div>
            <div className="hero-photo">
              <div className="photo-fallback">
                <span className="fallback-leaf">✿</span>
                <span className="fallback-produce">
                  🥬 🍊
                  <br />
                  🍅 🥖
                </span>
              </div>
            </div>
            <div className="art-caption">
              <span className="caption-line" /> A better kind of leftover.
            </div>
            <div className="art-stamp" aria-hidden="true">
              PASS IT
              <br />
              ON <span>↘</span>
            </div>
          </div>
        </section>

        <section className="impact-strip" aria-label="Our impact">
          <div>
            <strong>01</strong>
            <span>Post what you have</span>
          </div>
          <div>
            <strong>02</strong>
            <span>Connect with your community</span>
          </div>
          <div>
            <strong>03</strong>
            <span>Get good food to good use</span>
          </div>
          <span className="impact-spark" aria-hidden="true">
            ✳
          </span>
        </section>

        <section className="home-intro">
          <div className="section-kicker">A SMALL CHANGE, SHARED</div>
          <div className="intro-content">
            <h2>
              There’s enough
              <br />
              to go around.
            </h2>
            <div>
              <p>
                Restaurants, neighbours, event teams and local organizations can
                all make a difference. Shareplate makes it easy to offer extra
                food and find it before it’s gone.
              </p>
              <button className="text-arrow" onClick={() => setPage("About")}>
                Get to know us <span>↗</span>
              </button>
            </div>
          </div>
        </section>

        <section className="join-banner">
          <div>
            <span className="eyebrow">YOUR COMMUNITY IS ALREADY HERE</span>
            <h2>
              There’s a place
              <br />
              for you at this table.
            </h2>
          </div>
          <button
            className="button button-cream"
            onClick={() => onAuth("register")}
          >
            Create an account <span aria-hidden="true">↗</span>
          </button>
        </section>
      </main>
    </>
  );
}

function About() {
  return (
    <main className="inner-page">
      <span className="eyebrow">
        <span className="eyebrow-dot" /> WHY SHAREPLATE
      </span>
      <h1>
        Good food is better
        <br />
        <span>when it’s shared.</span>
      </h1>
      <div className="inner-copy">
        <p>
          Every day, perfectly good food is left without a next stop. Shareplate
          gives neighbours, food businesses, nonprofits and event teams a
          practical way to find one another and pass that food along.
        </p>
        <p>
          Post what you have, include the details that matter, and connect with
          someone nearby who can use it. No complicated process—just people
          looking out for each other.
        </p>
        <div className="values-grid">
          <article>
            <span>01</span>
            <h2>Make it easy</h2>
            <p>
              Clear listings, useful pickup details, and a simple way to
              connect.
            </p>
          </article>
          <article>
            <span>02</span>
            <h2>Keep it local</h2>
            <p>
              Good food stays close to home and reaches the people around us.
            </p>
          </article>
          <article>
            <span>03</span>
            <h2>Waste less</h2>
            <p>
              Share surplus while it’s fresh and give it a chance at another
              table.
            </p>
          </article>
        </div>
      </div>
    </main>
  );
}

function Contact() {
  return (
    <main className="inner-page contact-page">
      <span className="eyebrow">
        <span className="eyebrow-dot" /> SAY HELLO
      </span>
      <h1>
        We’re all <span>ears.</span>
      </h1>
      <div className="inner-copy">
        <p>
          Have a question, an idea, or want to bring Shareplate to your
          neighbourhood? We’d love to hear from you.
        </p>
        <a className="contact-card" href="mailto:mohitpratap5712@gmail.com">
          <span>✳</span>
          <span>
            <small>DROP US A NOTE</small>
            <strong>mohitpratap5712@gmail.com</strong>
          </span>
          <b>↗</b>
        </a>
      </div>
    </main>
  );
}

function AuthPage({ mode, onModeChange, onSubmit, busy, error }) {
  const [values, setValues] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    organizationName: "",
    role: "donor",
  });
  const update = (key) => (event) =>
    setValues({ ...values, [key]: event.target.value });

  return (
    <main className="auth-page">
      <div className="auth-aside">
        <span className="eyebrow">
          <span className="eyebrow-dot" /> GOOD THINGS START HERE
        </span>
        <h1>
          {mode === "register" ? (
            <>
              Come on in.
              <br />
              <span>There’s room.</span>
            </>
          ) : (
            <>
              Good to
              <br />
              <span>see you.</span>
            </>
          )}
        </h1>
        <p>
          {mode === "register"
            ? "A community that believes every good meal deserves a next stop."
            : "Pick up where you left off and see what’s being shared nearby."}
        </p>
        <div className="auth-quote">“A little extra can mean a lot.”</div>
      </div>
      <form
        className="auth-form"
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(values);
        }}
      >
        <div className="form-heading">
          <span className="section-kicker">
            {mode === "register" ? "CREATE YOUR ACCOUNT" : "WELCOME BACK"}
          </span>
          <h2>{mode === "register" ? "Join Shareplate" : "Log in"}</h2>
        </div>
        {mode === "register" && (
          <>
            <label>
              Your name
              <input
                autoComplete="name"
                required
                value={values.name}
                onChange={update("name")}
                placeholder="How should we call you?"
              />
            </label>
            <label className="optional-label">
              Organization name <span>optional</span>
              <input
                value={values.organizationName}
                onChange={update("organizationName")}
                placeholder="Your group or business"
              />
            </label>
            <label className="optional-label">
              Phone number <span>optional</span>
              <input
                autoComplete="tel"
                value={values.phone}
                onChange={update("phone")}
                placeholder="For pickup coordination"
              />
            </label>
            <label>
              How will you use Shareplate?
              <select value={values.role} onChange={update("role")}>
                {roles.map((role) => (
                  <option value={role.value} key={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
            </label>
            <p className="role-hint">
              {roles.find((role) => role.value === values.role)?.detail}
            </p>
          </>
        )}
        <label>
          Email address
          <input
            autoComplete="email"
            type="email"
            required
            value={values.email}
            onChange={update("email")}
            placeholder="you@example.com"
          />
        </label>
        <label>
          Password
          <input
            autoComplete={
              mode === "register" ? "new-password" : "current-password"
            }
            type="password"
            minLength="8"
            required
            value={values.password}
            onChange={update("password")}
            placeholder="At least 8 characters"
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button
          className="button button-green submit-button"
          type="submit"
          disabled={busy}
        >
          {busy
            ? "One moment…"
            : mode === "register"
              ? "Create my account"
              : "Log in"}{" "}
          <span aria-hidden="true">↗</span>
        </button>
        <p className="auth-switch">
          {mode === "register"
            ? "Already part of the table?"
            : "New around here?"}{" "}
          <button
            type="button"
            onClick={() =>
              onModeChange(mode === "register" ? "login" : "register")
            }
          >
            {mode === "register" ? "Log in" : "Create an account"}
          </button>
        </p>
      </form>
    </main>
  );
}

export { Header, Footer, Home, About, Contact, AuthPage };
