const PIECES = [
  ["Password hashing", "bcrypt salts and hashes every password before it's stored"],
  ["Signed tokens", "The server issues a JWT when you sign in"],
  ["Protected API", "Middleware verifies the token on every request"],
  ["Client guard", "Expired or missing tokens send you back to sign in"],
];

export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <main className="shell">
      <aside className="shell-side">
        <p className="brand">Walking Skeleton</p>
        <div>
          <h2>A secure backend, wired to a React front end.</h2>
          <ol className="spine">
            {PIECES.map(([name, text]) => (
              <li key={name}>
                <strong>{name}</strong>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </div>
      </aside>

      <section className="shell-main">
        <div className="panel">
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
          {children}
          <p className="switch">{footer}</p>
        </div>
      </section>
    </main>
  );
}
