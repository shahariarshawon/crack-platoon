# Security Credential Rotation Checklist

> [!IMPORTANT]
> **Removing a secret file from the latest Git commit does NOT invalidate or revoke previously committed credentials.** Any secret that was committed to a Git repository must be considered compromised and rotated immediately at the provider source.

---

## Action Items for Repository Admin / Operations

- [ ] **Rotate Neon Database Credentials**
  - Reset database user password in Neon console.
  - Obtain fresh connection string for `DATABASE_URL` (pooled endpoint).
  - Obtain fresh direct connection string for `DIRECT_URL` (direct endpoint).

- [ ] **Rotate JWT Authentication Secrets**
  - Generate a new secure random key for `JWT_ACCESS_SECRET` (e.g. using `openssl rand -hex 32`).
  - Generate a new secure random key for `JWT_REFRESH_SECRET` (e.g. using `openssl rand -hex 32`).

- [ ] **Rotate House QR HMAC Secret**
  - Generate a new minimum 32-character key for `HOUSE_QR_HMAC_SECRET`.

- [ ] **Rotate API Keys (if previously committed)**
  - Revoke and regenerate Gemini API Key (`GEMINI_API_KEY`) in Google AI Studio console.
  - Revoke and regenerate OpenRouteService API Key (`OPENROUTESERVICE_API_KEY`) in ORS dashboard.

- [ ] **Rotate Firebase Admin Credentials (if applicable)**
  - Revoke compromised Firebase service account private key in Firebase console.
  - Generate a new service account JSON and update environment variables (`FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`).

- [ ] **Review GitHub Secret Scanning & Clean History**
  - Check GitHub repository Security tab for active secret scanning alerts.
  - If required for public repositories, use `git-filter-repo` or BFG Repo-Cleaner to strip historic secrets from Git history.
