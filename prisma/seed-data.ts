import { ChallengeCategory, ChallengeDifficulty } from '@prisma/client'

export interface TaskQuestionSeed {
  order: number
  prompt: string
  answer?: string
  placeholder?: string
  answerFormatHint?: string
  caseSensitive?: boolean
  isReadOnly?: boolean
  points: number
  xpReward: number
}

export interface RoomTaskSeed {
  order: number
  title: string
  theoryMarkdown: string
  hint?: string
  hintCreditCost?: number
  questions: TaskQuestionSeed[]
}

export interface ChallengeRoomSeed {
  slug: string
  name: string
  tagline: string
  description: string
  story: string
  category: ChallengeCategory
  difficulty: ChallengeDifficulty
  points: number
  xpReward: number
  timeLimitMin: number
  dockerImage: string
  internalPort: number
  skillTags: string[]
  objectives: Array<{
    order: number
    title: string
    description: string
    points: number
    flagValue: string
  }>
  hints: Array<{
    order: number
    text: string
    creditCost: number
  }>
  tasks: RoomTaskSeed[]
}

export interface LearningPathSeed {
  slug: string
  title: string
  tagline: string
  description: string
  difficulty: ChallengeDifficulty
  category: ChallengeCategory
  estimatedHours: number
  badgeIcon: string
  accentColor: string
  rooms: Array<{
    challengeSlug: string
    order: number
    note: string
  }>
}

export const ROOM_SEEDS: ChallengeRoomSeed[] = [
  // ── 1. SQL Injection 101 (Migrated to 3 Tasks) ─────────────────────────────
  {
    slug: 'sql-injection-101',
    name: 'SQL Injection Fundamentals',
    tagline: 'The database has secrets. Extract them.',
    description:
      'A financial application is running on the target server with a classic SQL injection vulnerability in its login form. Learn query anatomy, bypass authentication, enumerate the database, and extract administrator credentials.',
    story: `MISSION BRIEFING

CLASSIFICATION: SECRET
TARGET: FinanceCorp Internal Portal (DVWA)
VECTOR: Web Application / SQLi
THREAT LEVEL: MODERATE

Intelligence reports indicate FinanceCorp's internal portal uses unparameterized PHP/MySQL queries. Your objective is to fingerprint the target, bypass authentication, dump the users table, and crack the admin password hash.`,
    category: 'WEB',
    difficulty: 'EASY',
    points: 300,
    xpReward: 150,
    timeLimitMin: 30,
    dockerImage: 'vulnerables/web-dvwa:latest',
    internalPort: 80,
    skillTags: ['SQL Injection', 'Authentication Bypass', 'Database Enumeration', 'Web Recon'],
    objectives: [
      { order: 1, title: 'Gain Target Access', description: 'Confirm the login form is online.', points: 50, flagValue: 'CBG{DVWA_TARGET_ONLINE_RECON}' },
      { order: 2, title: 'Bypass Authentication', description: 'Bypass login using SQL injection.', points: 100, flagValue: 'CBG{AUTH_BYPASS_SQL_UNION}' },
      { order: 3, title: 'Extract Password Hash', description: 'Dump the admin MD5 hash.', points: 100, flagValue: 'CBG{5f4dcc3b5aa765d61d8327deb882cf99}' },
      { order: 4, title: 'Crack & Login as Admin', description: 'Crack the admin MD5 hash.', points: 50, flagValue: 'CBG{ADMIN_DASHBOARD_COMPROMISED}' },
    ],
    hints: [
      { order: 1, text: "Close the string early with a single quote (').", creditCost: 25 },
      { order: 2, text: "Try `' OR '1'='1' --` in the vulnerable input.", creditCost: 50 },
      { order: 3, text: "Try `' UNION SELECT user, password FROM users --`.", creditCost: 75 },
    ],
    tasks: [
      {
        order: 1,
        title: 'Target Reconnaissance & Attack Surface',
        theoryMarkdown: `### Understanding the Target
Before firing payloads, every operator maps the target service.

FinanceCorp's portal runs **DVWA (Damn Vulnerable Web Application)** inside an isolated Apache/PHP container backed by MySQL. When your lab container starts, the web server listens on standard HTTP port **80** inside the container and is mapped to a dedicated host port on your target URL.

### What to inspect
1. Open the Target URL in a new browser tab or inspect headers with \`curl -I <target_url>\`.
2. Notice the HTTP endpoints: \`/login.php\` handles authentication, and \`/vulnerabilities/sqli/\` accepts a GET parameter named \`id\`.
3. DVWA ships with a default administrator account (\`admin\`) and session cookie \`PHPSESSID\`.`,
        hint: 'Standard unencrypted HTTP runs on port 80, and DVWA tracks PHP sessions with the PHPSESSID cookie.',
        hintCreditCost: 0,
        questions: [
          {
            order: 1,
            prompt: 'What internal TCP port does the Apache HTTP server listen on inside the DVWA container?',
            placeholder: '80',
            answerFormatHint: 'Format: port number',
            answer: '80',
            points: 40,
            xpReward: 30,
          },
          {
            order: 2,
            prompt: 'What is the name of the GET query parameter tested on DVWA\'s SQL Injection endpoint (/vulnerabilities/sqli/)?',
            placeholder: 'id',
            answerFormatHint: 'Format: lowercase parameter name',
            answer: 'id',
            points: 40,
            xpReward: 30,
          },
        ],
      },
      {
        order: 2,
        title: 'Query Anatomy & Authentication Bypass',
        theoryMarkdown: `### How Unparameterized SQL Breaks
Consider a backend query built by string concatenation:

\`\`\`php
$query = "SELECT first_name, last_name FROM users WHERE user_id = '$id';";
\`\`\`

Because user input is concatenated directly into SQL syntax, entering a single quote \`'\` breaks out of the data context into SQL command context.

### Tautology & UNION Payloads
- **Boolean Bypass**: \`' OR '1'='1\` forces the \`WHERE\` clause to always evaluate to \`TRUE\`, returning every row.
- **Commenting**: Appending \`#\` or \`-- \` ignores the remainder of the developer's query.
- **UNION Enumeration**: \`' UNION SELECT user, password FROM users -- \` appends rows from the \`users\` table whenever the injected \`SELECT\` matches the original column count (**2** columns).`,
        hint: 'Count the columns in `SELECT first_name, last_name FROM users` — you need the exact same number of columns in your UNION SELECT.',
        hintCreditCost: 25,
        questions: [
          {
            order: 1,
            prompt: 'Which SQL keyword combines results from the original query with an injected SELECT from another table?',
            placeholder: 'UNION',
            answerFormatHint: 'Format: SQL keyword',
            answer: 'UNION',
            points: 60,
            xpReward: 40,
          },
          {
            order: 2,
            prompt: 'In the payload `\' UNION SELECT user, password FROM users #`, how many columns are being queried to match the original statement?',
            placeholder: '2',
            answerFormatHint: 'Format: single digit',
            answer: '2',
            points: 60,
            xpReward: 40,
          },
        ],
      },
      {
        order: 3,
        title: 'Database Extraction & Hash Cracking',
        theoryMarkdown: `### Dumping the \`users\` Table
Once you inject \`' UNION SELECT user, password FROM users #\` into DVWA's SQLi module (with Security Level set to **Low**), MySQL returns every username paired with its stored MD5 digest.

### Inspecting the Admin Digest
Look at the dumped row for \`admin\`:
- **MD5 Hash**: \`5f4dcc3b5aa765d61d8327deb882cf99\`
- Why is raw MD5 dangerous? It has **no salt** and takes microseconds to look up in a rainbow table or crack with \`hashcat -m 0\`.

### Remediation Takeaway
Always use **prepared statements (parameterized queries)** via PDO or MySQLi, and hash credentials with **Argon2id** or **bcrypt** instead of MD5.`,
        hint: 'Crack `5f4dcc3b5aa765d61d8327deb882cf99` — it is one of the most common 8-letter English words in password lists.',
        hintCreditCost: 25,
        questions: [
          {
            order: 1,
            prompt: 'What 32-character MD5 hash belongs to the `admin` user in DVWA?',
            placeholder: '5f4dcc3b...',
            answerFormatHint: 'Format: 32-char lowercase hex',
            answer: '5f4dcc3b5aa765d61d8327deb882cf99',
            points: 50,
            xpReward: 40,
          },
          {
            order: 2,
            prompt: 'What is the cracked plaintext password for that admin MD5 hash?',
            placeholder: '********',
            answerFormatHint: 'Format: 8-letter lowercase word',
            answer: 'password',
            points: 50,
            xpReward: 40,
          },
        ],
      },
    ],
  },

  // ── 2. Broken Authentication (Migrated to 3 Tasks) ─────────────────────────
  {
    slug: 'broken-authentication',
    name: 'Broken Authentication',
    tagline: 'Trust is a vulnerability. Exploit it.',
    description:
      'ShopSecure (OWASP Juice Shop) deployed their e-commerce platform with weak session handling, predictable admin emails, and an injectable login API. Enumerate accounts and take over the admin session.',
    story: `MISSION BRIEFING

CLASSIFICATION: CONFIDENTIAL
TARGET: ShopSecure E-Commerce (OWASP Juice Shop)
VECTOR: Authentication & Session Management
THREAT LEVEL: ELEVATED

ShopSecure shipped MVP authentication anti-patterns directly to production: verbose login responses, SQL injection in the REST login endpoint, and weak default credentials.`,
    category: 'WEB',
    difficulty: 'EASY',
    points: 350,
    xpReward: 175,
    timeLimitMin: 45,
    dockerImage: 'bkimminich/juice-shop:latest',
    internalPort: 3000,
    skillTags: ['Broken Authentication', 'User Enumeration', 'Session Hijacking', 'OWASP Top 10'],
    objectives: [
      { order: 1, title: 'Enumerate Target', description: 'Map the Juice Shop login API.', points: 50, flagValue: 'CBG{JUICE_SHOP_TARGET_ONLINE}' },
      { order: 2, title: 'Find Admin Account', description: 'Discover the admin email.', points: 100, flagValue: 'CBG{admin@juice-sh.op}' },
      { order: 3, title: 'Login as Administrator', description: 'Authenticate as admin.', points: 150, flagValue: 'CBG{JUICE_SHOP_ADMIN_PWNED}' },
      { order: 4, title: 'Exfiltrate Customer Data', description: 'Inspect admin endpoints.', points: 50, flagValue: 'CBG{CUSTOMER_DATA_EXTRACTED}' },
    ],
    hints: [
      { order: 1, text: 'Juice Shop serves its Node.js/Express backend on port 3000.', creditCost: 25 },
      { order: 2, text: 'The admin email uses the domain `juice-sh.op`.', creditCost: 50 },
    ],
    tasks: [
      {
        order: 1,
        title: 'SPA Fingerprinting & REST Login Mapping',
        theoryMarkdown: `### Recon on Modern Single Page Applications
Unlike server-rendered PHP apps, **OWASP Juice Shop** is an Angular frontend talking to an Express.js REST API on internal port **3000**.

### Inspecting Network Traffic
1. Open your browser DevTools (**Network** tab) and visit \`/#/login\`.
2. Submit a dummy email/password and observe the XHR request sent to the backend.
3. Notice the authentication endpoint: \`POST /rest/user/login\`.`,
        hint: 'Check the Network tab in DevTools when clicking Login — the path begins with `/rest/user/`.',
        hintCreditCost: 0,
        questions: [
          {
            order: 1,
            prompt: 'What internal port does OWASP Juice Shop listen on?',
            placeholder: '3000',
            answerFormatHint: 'Format: port number',
            answer: '3000',
            points: 50,
            xpReward: 35,
          },
          {
            order: 2,
            prompt: 'Which REST API endpoint path handles user login requests in Juice Shop?',
            placeholder: '/rest/user/login',
            answerFormatHint: 'Format: /path/to/endpoint',
            answer: '/rest/user/login',
            points: 75,
            xpReward: 40,
          },
        ],
      },
      {
        order: 2,
        title: 'User Enumeration & Login SQL Injection',
        theoryMarkdown: `### Finding Privileged Identities
Juice Shop leaks registered emails across product reviews, feedback pages, and verbose error messages. Looking at public user activity reveals the domain \`juice-sh.op\`.

### Bypassing Login via JSON SQLi
The SQLite query backing \`/rest/user/login\` evaluates:
\`\`\`sql
SELECT * FROM Users WHERE email = '...' AND password = '...' AND deletedAt IS NULL
\`\`\`
Sending \`' OR 1=1--\` as the \`email\` returns the **first row** in the \`Users\` table — which happens to be the administrator!`,
        hint: 'The first user in the Juice Shop database is `admin@juice-sh.op`.',
        hintCreditCost: 25,
        questions: [
          {
            order: 1,
            prompt: 'What is the administrator email address in OWASP Juice Shop?',
            placeholder: 'admin@...',
            answerFormatHint: 'Format: email address',
            answer: 'admin@juice-sh.op',
            points: 100,
            xpReward: 50,
          },
        ],
      },
      {
        order: 3,
        title: 'Weak Credentials & Admin Panel Access',
        theoryMarkdown: `### Credential Hygiene Failures
Even without SQL injection, Juice Shop's administrator password is a textbook weak credential (\`admin123\`), and no account lockout or MFA protects the login endpoint.

### Verifying Compromise
Once logged in as \`admin@juice-sh.op\`, inspect the \`token\` returned in the JSON response or visit \`/#/administration\` to view customer records and application telemetry.

### Remediation
Enforce parameterized ORM queries, strong password policies, rate limiting / lockout on \`/rest/user/login\`, and MFA on administrative accounts.`,
        hint: 'Try the classic default admin password: `admin123`.',
        hintCreditCost: 25,
        questions: [
          {
            order: 1,
            prompt: 'What weak plaintext password belongs to `admin@juice-sh.op`?',
            placeholder: '********',
            answerFormatHint: 'Format: password string',
            answer: 'admin123',
            points: 75,
            xpReward: 50,
          },
          {
            order: 2,
            prompt: 'What is the frontend route path for the Juice Shop administrator dashboard?',
            placeholder: '/#/administration',
            answerFormatHint: 'Format: /#/route',
            answer: '/#/administration',
            points: 50,
            xpReward: 40,
          },
        ],
      },
    ],
  },

  // ── 3. Cross-Site Scripting (XSS) Arsenal (NEW — WebGoat :8080) ───────────
  {
    slug: 'xss-dom-stored',
    name: 'Cross-Site Scripting (XSS) Arsenal',
    tagline: 'Execute JavaScript where only data was meant to live.',
    description:
      'Inside OWASP WebGoat, explore Reflected, DOM-based, and Stored Cross-Site Scripting. Steal non-HttpOnly session cookies, trigger DOM sinks, and learn how Content Security Policy stops script execution.',
    story: `MISSION BRIEFING

CLASSIFICATION: CONFIDENTIAL
TARGET: WebGoat Training Application (:8080/WebGoat)
VECTOR: Client-Side Injection / XSS
THREAT LEVEL: MODERATE

An internal portal renders user-supplied comments and search terms directly into the DOM without contextual output encoding. Prove script execution and inspect browser defenses.`,
    category: 'WEB',
    difficulty: 'EASY',
    points: 350,
    xpReward: 180,
    timeLimitMin: 40,
    dockerImage: 'webgoat/webgoat:latest',
    internalPort: 8080,
    skillTags: ['XSS', 'DOM Sinks', 'Session Theft', 'CSP', 'WebGoat'],
    objectives: [
      { order: 1, title: 'WebGoat Target Recon', description: 'Verify WebGoat service.', points: 100, flagValue: 'CBG{WEBGOAT_XSS_RECON}' },
      { order: 2, title: 'XSS Exploitation', description: 'Complete XSS checks.', points: 250, flagValue: 'CBG{WEBGOAT_XSS_MASTERED}' },
    ],
    hints: [
      { order: 1, text: 'WebGoat runs on Spring Boot port 8080 under the `/WebGoat` context path.', creditCost: 0 },
    ],
    tasks: [
      {
        order: 1,
        title: 'WebGoat Recon & Reflected XSS Mechanics',
        theoryMarkdown: `### Mapping OWASP WebGoat
**OWASP WebGoat** runs on Spring Boot inside an isolated container on internal port **8080** and serves its lessons under the \`/WebGoat\` context path (for example: \`http://localhost:<port>/WebGoat\`).

### Reflected vs Stored XSS
- **Reflected XSS**: Untrusted input in a request parameter (like a search bar or credit card field in WebGoat's *Cross Site Scripting* lesson) is immediately echoed back in the HTTP response without HTML encoding.
- **Stored XSS**: The payload is persisted in a database (comments, usernames, profiles) and executes for every victim who views that page.

Register a local WebGoat user when your container starts and navigate to **A3: Injection -> Cross Site Scripting (XSS)**.`,
        hint: 'Look at the URL path required after `localhost:<port>` to load WebGoat.',
        hintCreditCost: 0,
        questions: [
          {
            order: 1,
            prompt: 'What internal port does the WebGoat Spring Boot application listen on?',
            placeholder: '8080',
            answerFormatHint: 'Format: port number',
            answer: '8080',
            points: 50,
            xpReward: 35,
          },
          {
            order: 2,
            prompt: 'What URL context path hosts the WebGoat web interface?',
            placeholder: '/WebGoat',
            answerFormatHint: 'Format: /Path',
            answer: '/WebGoat',
            caseSensitive: true,
            points: 50,
            xpReward: 35,
          },
        ],
      },
      {
        order: 2,
        title: 'DOM-Based XSS & Cookie Exfiltration',
        theoryMarkdown: `### When the Browser Executes the Payload
In **DOM-based XSS**, the server may never even see the payload in the HTML response. Instead, client-side JavaScript reads a **Source** (like \`location.hash\` or \`window.location.search\`) and writes it unsafely to a **Sink** (like \`element.innerHTML\` or \`eval()\`).

### Reading Session State
When an attacker achieves script execution via \`<script>alert(1)</script>\` or \`<img src=x onerror=alert(1)>\`, they often test access to \`document.cookie\` to check whether session identifiers are exposed to JavaScript.

In WebGoat's XSS lesson, open two browser tabs or use the JavaScript console to verify \`document.cookie\` visibility.`,
        hint: 'JavaScript accesses browser cookies through a property on the `document` object.',
        hintCreditCost: 25,
        questions: [
          {
            order: 1,
            prompt: 'Which DOM property do attackers read via XSS to test whether session cookies are accessible to JavaScript?',
            placeholder: 'document.cookie',
            answerFormatHint: 'Format: object.property',
            answer: 'document.cookie',
            points: 100,
            xpReward: 50,
          },
        ],
      },
      {
        order: 3,
        title: 'Cookie Flags & Content Security Policy Defense',
        theoryMarkdown: `### Stopping XSS & Containing the Blast Radius
Defense-in-depth combines three layers:
1. **Context-Aware Output Encoding** (React JSX auto-escaping, HTML entity encoding \`&lt;\` / \`&gt;\`).
2. **Cookie Hardening**: Setting the \`HttpOnly\` flag prevents client-side JavaScript (\`document.cookie\`) from reading session cookies even if XSS occurs.
3. **Content Security Policy (CSP)**: An HTTP response header (\`Content-Security-Policy\`) restricting which script origins or nonces are permitted to execute.

Notice how modern frameworks and CyberBattleground itself combine \`HttpOnly\` session cookies with strict server-side sanitization.`,
        hint: 'Remember the cookie flag that blocks `document.cookie` access, and the HTTP response header that restricts script execution.',
        hintCreditCost: 25,
        questions: [
          {
            order: 1,
            prompt: 'Which `Set-Cookie` attribute prevents JavaScript (`document.cookie`) from reading a session cookie?',
            placeholder: 'HttpOnly',
            answerFormatHint: 'Format: cookie flag name',
            answer: 'HttpOnly',
            points: 75,
            xpReward: 40,
          },
          {
            order: 2,
            prompt: 'What HTTP security header restricts which scripts a browser is allowed to load and execute?',
            placeholder: 'Content-Security-Policy',
            answerFormatHint: 'Format: HTTP header name',
            answer: 'Content-Security-Policy',
            points: 75,
            xpReward: 40,
          },
        ],
      },
    ],
  },

  // ── 4. OS Command Injection (NEW — DVWA :80) ───────────────────────────────
  {
    slug: 'command-injection-dvwa',
    name: 'OS Command Injection',
    tagline: 'Turn a network ping utility into a remote shell.',
    description:
      'An internal network diagnostic tool passes user-supplied IP addresses directly to a system shell. Chain shell metacharacters, enumerate the container OS, and learn safe process execution.',
    story: `MISSION BRIEFING

CLASSIFICATION: SECRET
TARGET: NetDiag Utility (DVWA Command Execution)
VECTOR: OS Command Injection
THREAT LEVEL: HIGH

Sysadmins deployed a quick PHP ping wrapper to verify host reachability. Because it spawns \`/bin/sh -c\` with concatenated user input, any command separator turns ping into arbitrary command execution.`,
    category: 'WEB',
    difficulty: 'MEDIUM',
    points: 400,
    xpReward: 210,
    timeLimitMin: 40,
    dockerImage: 'vulnerables/web-dvwa:latest',
    internalPort: 80,
    skillTags: ['Command Injection', 'RCE', 'Shell Metacharacters', 'DVWA'],
    objectives: [
      { order: 1, title: 'Identify Shell Sink', description: 'Locate the ping input.', points: 150, flagValue: 'CBG{DVWA_CMD_RECON}' },
      { order: 2, title: 'Execute OS Commands', description: 'Achieve command execution.', points: 250, flagValue: 'CBG{DVWA_CMD_EXEC_PWNED}' },
    ],
    hints: [
      { order: 1, text: 'In PHP, `shell_exec()` passes its string straight to `/bin/sh`.', creditCost: 0 },
    ],
    tasks: [
      {
        order: 1,
        title: 'Shell Metacharacters & Dangerous Sinks',
        theoryMarkdown: `### From Ping Wrapper to Remote Code Execution
In DVWA under **Command Injection** (\`/vulnerabilities/exec/\`), the backend constructs a command like:

\`\`\`php
$cmd = shell_exec('ping -c 4 ' . $target);
\`\`\`

Because \`shell_exec()\` invokes a subshell (\`/bin/sh -c\`), shell metacharacters let an attacker terminate \`ping\` and run arbitrary commands:
- \`;\` — runs the second command unconditionally after the first exits
- \`&&\` — runs the second command **only if** the first succeeds
- \`|\` — pipes stdout of the first command into the second`,
        hint: 'Review the PHP snippet above carefully.',
        hintCreditCost: 0,
        questions: [
          {
            order: 1,
            prompt: 'Which PHP function in the snippet executes an OS command via a shell and returns the full output as a string?',
            placeholder: 'shell_exec',
            answerFormatHint: 'Format: function name',
            answer: 'shell_exec',
            points: 100,
            xpReward: 50,
          },
          {
            order: 2,
            prompt: 'Which two-character shell operator executes the second command ONLY when the first command exits with status 0?',
            placeholder: '&&',
            answerFormatHint: 'Format: operator characters',
            answer: '&&',
            points: 75,
            xpReward: 40,
          },
        ],
      },
      {
        order: 2,
        title: 'Enumerating the Compromised Container',
        theoryMarkdown: `### Executing OS Recon Inside DVWA
Navigate to \`/vulnerabilities/exec/\` in DVWA (Security Level: **Low**) and submit:

\`\`\`
127.0.0.1; id; uname -a
\`\`\`

Notice that Apache/PHP on Debian executes as the unprivileged web user **\`www-data\`**. Checking \`id\`, \`cat /etc/passwd\`, and \`env\` confirms command execution and reveals the execution context without touching the host!

*(Remember CyberBattleground's security boundary: even if you pop a shell inside your lab container, bridge isolation + resource limits + zero Docker socket access keep the platform isolated.)*`,
        hint: 'Apache on Debian/Ubuntu containers runs under a standard hyphenated service account starting with `www-`.',
        hintCreditCost: 25,
        questions: [
          {
            order: 1,
            prompt: 'What Linux user account does the Apache/PHP web process run as inside the DVWA container (`id`)?',
            placeholder: 'www-data',
            answerFormatHint: 'Format: username',
            answer: 'www-data',
            points: 125,
            xpReward: 60,
          },
        ],
      },
      {
        order: 3,
        title: 'Defense: Avoiding the Shell Completely',
        theoryMarkdown: `### Why Input Filtering Fails & How to Fix It
Blocklisting \`;\` or \`&\` often fails against \`$(...)\`, backticks, or newline injection (\`%0a\`).

### Proper Remediation
1. **Never invoke a shell**: Use argument arrays (e.g. Node \`execFile('ping', ['-c', '4', ip])\` or Python \`subprocess.run(['ping', '-c', '4', ip], shell=False)\`).
2. **Strict Allowlist Validation**: In PHP, validate IPv4 addresses with \`filter_var($ip, FILTER_VALIDATE_IP)\` and escape arguments with \`escapeshellarg()\`.`,
        hint: 'PHP has a built-in `escapeshellarg` function for quoting shell arguments safely.',
        hintCreditCost: 25,
        questions: [
          {
            order: 1,
            prompt: 'Which PHP function wraps a string in single quotes and escapes existing quotes before passing it to a shell?',
            placeholder: 'escapeshellarg',
            answerFormatHint: 'Format: function name',
            answer: 'escapeshellarg',
            points: 100,
            xpReward: 60,
          },
        ],
      },
    ],
  },

  // ── 5. IDOR: Access Control Failure (Migrated to 3 Tasks) ──────────────────
  {
    slug: 'idor-access-control',
    name: 'IDOR: Access Control Failure',
    tagline: 'Can you access what you are not supposed to?',
    description:
      'A web portal trusts user-supplied object IDs without verifying ownership on the server. Enumerate other users, discover hidden records, and understand Broken Object Level Authorization (BOLA).',
    story: `MISSION BRIEFING

CLASSIFICATION: SECRET
TARGET: MedRecord / DVWA User Store
VECTOR: Access Control / IDOR
THREAT LEVEL: ELEVATED

The application trusts numeric object identifiers directly in requests without checking whether the authenticated session owns that record.`,
    category: 'WEB',
    difficulty: 'MEDIUM',
    points: 400,
    xpReward: 200,
    timeLimitMin: 45,
    dockerImage: 'vulnerables/web-dvwa:latest',
    internalPort: 80,
    skillTags: ['IDOR', 'Access Control', 'API Abuse', 'Parameter Tampering', 'OWASP Top 10'],
    objectives: [
      { order: 1, title: 'Map Attack Surface', description: 'Identify object ID parameters.', points: 75, flagValue: 'CBG{IDOR_RECON_ATTACK_SURFACE_MAPPED}' },
      { order: 2, title: 'Exploit IDOR — User #1', description: 'Access User #1 record.', points: 125, flagValue: 'CBG{IDOR_USER_GORDONB}' },
      { order: 3, title: 'Escalate to Admin', description: 'Access admin record.', points: 150, flagValue: 'CBG{IDOR_ADMIN_PROFILE_ACCESSED}' },
      { order: 4, title: 'Horizontal PrivEsc', description: 'Confirm horizontal access.', points: 50, flagValue: 'CBG{HORIZONTAL_PRIV_ESC_COMPLETE}' },
    ],
    hints: [
      { order: 1, text: 'IDOR stands for Insecure Direct Object Reference, mapped to OWASP A01 Broken Access Control.', creditCost: 25 },
      { order: 2, text: 'Check DVWA users table: ID 1 is admin, ID 2 is gordonb.', creditCost: 50 },
    ],
    tasks: [
      {
        order: 1,
        title: 'Understanding Broken Object Level Authorization (IDOR)',
        theoryMarkdown: `### Why Authentication Alone Isn't Enough
**Authentication** answers *"Who are you?"* — **Authorization** answers *"Are you allowed to access object #42?"*

An **Insecure Direct Object Reference (IDOR)** occurs when an endpoint like \`GET /api/records?id=104\` checks that you have a valid session cookie, **but never checks** whether \`record.ownerId === session.user.id\`. It sits at **#1** on the OWASP Top 10 under **Broken Access Control**.`,
        hint: 'Check OWASP Top 10 category A01.',
        hintCreditCost: 0,
        questions: [
          {
            order: 1,
            prompt: 'Which OWASP Top 10 (#1) category encompasses IDOR and missing object ownership checks?',
            placeholder: 'Broken Access Control',
            answerFormatHint: 'Format: 3 words',
            answer: 'Broken Access Control',
            points: 100,
            xpReward: 50,
          },
        ],
      },
      {
        order: 2,
        title: 'Enumerating User Records in DVWA',
        theoryMarkdown: `### Horizontal Privilege Escalation
In DVWA's database (\`dvwa.users\`), user records are assigned sequential integer IDs starting at \`1\`.

Using DVWA's SQLi / profile lookup endpoints (\`?id=1\`, \`?id=2\`, \`?id=3\`), an attacker iterates sequentially through IDs to harvest usernames and full names across every account:
- \`user_id = 1\`: \`admin\`
- \`user_id = 2\`: \`gordonb\` (Gordon Brown)
- \`user_id = 3\`: \`1337\` (Hack Me)`,
        hint: 'Look at `user_id = 2` in the user list above.',
        hintCreditCost: 25,
        questions: [
          {
            order: 1,
            prompt: 'What is the username of `user_id = 2` in the DVWA users table?',
            placeholder: 'gordonb',
            answerFormatHint: 'Format: username',
            answer: 'gordonb',
            points: 100,
            xpReward: 50,
          },
          {
            order: 2,
            prompt: 'What is the last name of user `gordonb` in DVWA?',
            placeholder: 'Brown',
            answerFormatHint: 'Format: last name',
            answer: 'Brown',
            points: 100,
            xpReward: 50,
          },
        ],
      },
      {
        order: 3,
        title: 'Enforcing Server-Side Ownership',
        theoryMarkdown: `### How CyberBattleground Fixes IDOR
Switching sequential IDs to random UUIDs/CUIDs slows brute-force enumeration, **but does not fix IDOR** if the server still omits ownership verification!

Look at how CyberBattleground enforces authorization in \`src/lib/lab.ts\`:
\`\`\`ts
const session = await db.challengeSession.findFirst({
  where: { id: sessionId, userId: authSession.user.id },
})
\`\`\`
Binding every query to \`session.user.id\` guarantees horizontal isolation.`,
        hint: 'In Prisma, scoping `findFirst` by both the record `id` and the authenticated `userId` prevents cross-user access.',
        hintCreditCost: 25,
        questions: [
          {
            order: 1,
            prompt: 'True or False: Replacing sequential integers with UUIDs alone is sufficient to fix an IDOR vulnerability if ownership is not checked server-side.',
            placeholder: 'False',
            answerFormatHint: 'Format: True or False',
            answer: 'False',
            points: 100,
            xpReward: 50,
          },
        ],
      },
    ],
  },

  // ── 6. JWT Misconfiguration (Migrated to 3 Tasks) ──────────────────────────
  {
    slug: 'jwt-misconfiguration',
    name: 'JWT: Weak Token Signing',
    tagline: 'The token lies. Make it tell the truth.',
    description:
      'TokenAPI issues JSON Web Tokens for stateless authentication, but weak signing secrets and algorithm confusion allow attackers to forge administrator tokens.',
    story: `MISSION BRIEFING

CLASSIFICATION: TOP SECRET
TARGET: TokenAPI / OWASP Juice Shop
VECTOR: JWT Misconfiguration / Token Forgery
THREAT LEVEL: CRITICAL

Inspect JWT structure, crack weak HMAC secrets offline, and exploit algorithm confusion to elevate privileges to administrator.`,
    category: 'API',
    difficulty: 'MEDIUM',
    points: 500,
    xpReward: 250,
    timeLimitMin: 60,
    dockerImage: 'bkimminich/juice-shop:latest',
    internalPort: 3000,
    skillTags: ['JWT', 'Token Forgery', 'Algorithm Confusion', 'API Security', 'Authentication'],
    objectives: [
      { order: 1, title: 'Intercept Token', description: 'Decode JWT header & payload.', points: 100, flagValue: 'CBG{JWT_DECODED_HEADER_HS256}' },
      { order: 2, title: 'Crack Signing Secret', description: 'Crack HMAC secret.', points: 150, flagValue: 'CBG{JWT_SECRET_CRACKED_s3cr3t}' },
      { order: 3, title: 'Forge Admin Token', description: 'Forge privileged JWT.', points: 200, flagValue: 'CBG{JWT_FORGED_ADMIN_ACCESS_GRANTED}' },
      { order: 4, title: 'Exfiltrate Data', description: 'Query privileged API.', points: 50, flagValue: 'CBG{PRIVILEGED_DATA_EXFILTRATED}' },
    ],
    hints: [
      { order: 1, text: 'A compact JWS has 3 Base64URL parts separated by dots: header.payload.signature.', creditCost: 25 },
      { order: 2, text: 'The insecure algorithm value that omits signature verification is `none`.', creditCost: 50 },
    ],
    tasks: [
      {
        order: 1,
        title: 'Anatomy of a JSON Web Token (JWS)',
        theoryMarkdown: `### Decoding What Is Not Encrypted
A compact signed JWT (JWS) is **Base64URL-encoded**, NOT encrypted. Anyone who intercepts an \`Authorization: Bearer <token>\` header can read the header and claims immediately.

A standard JWS contains **3** dot-separated segments:
\`<Header>.<Payload>.<Signature>\`

Common signing algorithms in the \`alg\` header:
- **\`HS256\`**: Symmetric HMAC with SHA-256 (same secret signs and verifies)
- **\`RS256\`**: Asymmetric RSA with SHA-256 (private key signs, public key verifies)`,
        hint: 'Count the dot-separated segments: Header, Payload, Signature.',
        hintCreditCost: 0,
        questions: [
          {
            order: 1,
            prompt: 'How many dot-separated segments does a standard signed JWT (JWS) contain?',
            placeholder: '3',
            answerFormatHint: 'Format: number',
            answer: '3',
            points: 75,
            xpReward: 40,
          },
          {
            order: 2,
            prompt: 'Which JWT `alg` header specifies symmetric HMAC-SHA256 signing?',
            placeholder: 'HS256',
            answerFormatHint: 'Format: algorithm identifier',
            answer: 'HS256',
            points: 75,
            xpReward: 40,
          },
        ],
      },
      {
        order: 2,
        title: 'Cracking Weak Symmetric Secrets',
        theoryMarkdown: `### Offline Dictionary Attacks Against HS256
Unlike online login endpoints protected by rate limiters, a captured \`HS256\` JWT can be brute-forced **completely offline** at millions of guesses per second:

\`\`\`bash
hashcat -a 0 -m 16500 jwt.txt /usr/share/wordlists/rockyou.txt
\`\`\`

If developers use weak secrets like \`secret\`, \`s3cr3t\`, or \`changeme\`, an attacker recovers the signing key in seconds and can sign arbitrary payloads with \`role: "admin"\`.`,
        hint: 'Look at the Hashcat mode number in the command above.',
        hintCreditCost: 25,
        questions: [
          {
            order: 1,
            prompt: 'What Hashcat hash-mode number (`-m`) is used to crack JSON Web Tokens?',
            placeholder: '16500',
            answerFormatHint: 'Format: numeric mode ID',
            answer: '16500',
            points: 150,
            xpReward: 70,
          },
        ],
      },
      {
        order: 3,
        title: 'Algorithm Confusion & `alg: none` Attacks',
        theoryMarkdown: `### Forging Tokens Without Cracking Keys
Two classic JWT implementation bugs allow token forgery without knowing a private key:
1. **\`alg: none\` Bypass**: Early JWT libraries accepted \`"alg": "none"\` with an empty signature segment, trusting modified payloads blindly.
2. **RS256 → HS256 Key Confusion**: When a server expects \`RS256\` but calls \`jwt.verify(token, publicKey)\` without pinning \`algorithms: ['RS256']\`, an attacker can switch the header to \`HS256\` and sign the token using the server's **public** RSA key as the HMAC secret!

### Inspecting Juice Shop
In Juice Shop, log in via \`/rest/user/login\`, decode the JWT in DevTools, and observe its \`alg\` header and claims.`,
        hint: 'Both attacks stem from trusting the attacker-controlled `alg` header during verification.',
        hintCreditCost: 50,
        questions: [
          {
            order: 1,
            prompt: 'Which insecure `alg` header value instructs broken JWT verifiers to accept an unsigned token?',
            placeholder: 'none',
            answerFormatHint: 'Format: lowercase string',
            answer: 'none',
            points: 100,
            xpReward: 50,
          },
          {
            order: 2,
            prompt: 'In an RS256-to-HS256 algorithm confusion attack, which RSA key does the attacker use as the HMAC signing secret?',
            placeholder: 'public key',
            answerFormatHint: 'Format: public key or private key',
            answer: 'public key',
            points: 100,
            xpReward: 50,
          },
        ],
      },
    ],
  },

  // ── 7. XXE & Insecure Deserialization (NEW — WebGoat :8080) ───────────────
  {
    slug: 'xxe-and-deserialization',
    name: 'XXE & Insecure Deserialization',
    tagline: 'Abuse XML parsers and Java object streams.',
    description:
      'Dive into WebGoat’s XML External Entity (XXE) and Insecure Deserialization labs. Read local server files through DTD entity expansion and understand why deserializing untrusted Java byte streams leads to RCE.',
    story: `MISSION BRIEFING

CLASSIFICATION: TOP SECRET
TARGET: Enterprise XML Gateway (WebGoat :8080)
VECTOR: XXE & Deserialization
THREAT LEVEL: HIGH

Legacy B2B APIs still parse raw XML documents and serialized Java objects. Misconfigured XML parsers process external Document Type Definitions (DTDs), exposing the local filesystem.`,
    category: 'API',
    difficulty: 'MEDIUM',
    points: 450,
    xpReward: 225,
    timeLimitMin: 50,
    dockerImage: 'webgoat/webgoat:latest',
    internalPort: 8080,
    skillTags: ['XXE', 'XML Parsing', 'Deserialization', 'Java Security', 'WebGoat'],
    objectives: [
      { order: 1, title: 'Declare External Entity', description: 'Understand DTD ENTITY injection.', points: 200, flagValue: 'CBG{WEBGOAT_XXE_ENTITY}' },
      { order: 2, title: 'Neutralize Deserialization', description: 'Analyze Java deserialization.', points: 250, flagValue: 'CBG{WEBGOAT_XXE_NEUTRALIZED}' },
    ],
    hints: [
      { order: 1, text: 'XXE payloads start with `<!DOCTYPE foo [ <!ENTITY xxe SYSTEM "file:///etc/passwd"> ]>`.', creditCost: 0 },
    ],
    tasks: [
      {
        order: 1,
        title: 'XML External Entities (XXE) Primer',
        theoryMarkdown: `### How XML Parsers Leak Local Files
XML supports **Document Type Definitions (DTDs)** inside \`<!DOCTYPE ...>\` blocks. Within a DTD, an author can define custom entities using \`<!ENTITY ...>\`. When an external entity uses the \`SYSTEM\` keyword, the parser fetches that URI and substitutes its contents into the XML document!

\`\`\`xml
<?xml version="1.0"?>
<!DOCTYPE comment [
  <!ENTITY leak SYSTEM "file:///etc/passwd">
]>
<comment><text>&leak;</text></comment>
\`\`\`

In **WebGoat**, open **A8/A4 -> XXE** and test posting an entity-injected XML comment.`,
        hint: 'Look at the DTD declaration keyword right before `leak SYSTEM` and the classic Unix user list file.',
        hintCreditCost: 0,
        questions: [
          {
            order: 1,
            prompt: 'Which DTD keyword declares a custom XML entity that can reference an external URI?',
            placeholder: 'ENTITY',
            answerFormatHint: 'Format: uppercase XML keyword',
            answer: 'ENTITY',
            points: 100,
            xpReward: 50,
          },
          {
            order: 2,
            prompt: 'Which standard Linux file is read in the example payload to confirm local file disclosure?',
            placeholder: '/etc/passwd',
            answerFormatHint: 'Format: absolute file path',
            answer: '/etc/passwd',
            points: 100,
            xpReward: 50,
          },
        ],
      },
      {
        order: 2,
        title: 'Blind XXE & Protocol Handlers',
        theoryMarkdown: `### Beyond Direct Reflection
Even when the server doesn't echo the parsed XML back in the HTTP response (**Blind XXE**), an attacker can pivot via \`http://\` / \`https://\` to probe internal ports (SSRF) or exfiltrate files out-of-band using an external DTD hosted on an attacker server.

### Remediation for XML Parsers
Disable DOCTYPE declarations entirely in Java \`DocumentBuilderFactory\`:
\`\`\`java
dbf.setFeature("http://apache.org/xml/features/disallow-doctype-decl", true);
\`\`\``,
        hint: 'Look at the URI scheme inside `"file:///etc/passwd"` vs `"http://..."`.',
        hintCreditCost: 25,
        questions: [
          {
            order: 1,
            prompt: 'Which URI protocol scheme instructs an XML parser to read from the local filesystem?',
            placeholder: 'file://',
            answerFormatHint: 'Format: scheme://',
            answer: 'file://',
            points: 100,
            xpReward: 50,
          },
        ],
      },
      {
        order: 3,
        title: 'Insecure Deserialization & Gadget Chains',
        theoryMarkdown: `### Untrusted Object Streams
In **WebGoat -> Insecure Deserialization**, serialized Java objects start with the Base64 magic prefix **\`rO0AB\`** (hex \`AC ED 00 05\`). When an application calls \`ObjectInputStream.readObject()\` on untrusted input, classes on the classpath (**gadget chains**) execute code during \`readObject()\` before type casting even finishes!

### Defense
Never deserialize untrusted binary object streams. Use safe data formats like **JSON** with strict schema validation, or enforce look-ahead \`ObjectInputFilter\` allowlists.`,
        hint: 'Base64-encoded Java serialized streams always begin with the 5 characters `rO0AB`.',
        hintCreditCost: 25,
        questions: [
          {
            order: 1,
            prompt: 'What 5-character Base64 prefix identifies a serialized Java object (`AC ED 00 05`)?',
            placeholder: 'rO0AB',
            answerFormatHint: 'Format: 5 characters (case-sensitive)',
            answer: 'rO0AB',
            caseSensitive: true,
            points: 150,
            xpReward: 75,
          },
        ],
      },
    ],
  },

  // ── 8. CSRF & SSRF Exploitation (NEW — WebGoat :8080) ─────────────────────
  {
    slug: 'csrf-and-ssrf-exploitation',
    name: 'CSRF & SSRF Exploitation',
    tagline: 'Weaponize browsers and servers as confused deputies.',
    description:
      'Exploit Cross-Site Request Forgery (CSRF) and Server-Side Request Forgery (SSRF) inside WebGoat. Understand ambient cookie authority, internal metadata pivoting, and network egress isolation.',
    story: `MISSION BRIEFING

CLASSIFICATION: TOP SECRET
TARGET: Internal Proxy & State-Changing APIs (WebGoat :8080)
VECTOR: CSRF & SSRF
THREAT LEVEL: CRITICAL

A confused-deputy vulnerability lets attackers make either the victim's browser (CSRF) or the backend server itself (SSRF) issue privileged requests across trust boundaries.`,
    category: 'API',
    difficulty: 'HARD',
    points: 500,
    xpReward: 260,
    timeLimitMin: 50,
    dockerImage: 'webgoat/webgoat:latest',
    internalPort: 8080,
    skillTags: ['CSRF', 'SSRF', 'Cloud Metadata', 'SameSite', 'WebGoat'],
    objectives: [
      { order: 1, title: 'CSRF Exploitation', description: 'Trigger forged browser state change.', points: 250, flagValue: 'CBG{WEBGOAT_CSRF_EXPLOITED}' },
      { order: 2, title: 'SSRF Internal Pivot', description: 'Pivot to internal metadata.', points: 250, flagValue: 'CBG{WEBGOAT_CSRF_SSRF_COMPLETE}' },
    ],
    hints: [
      { order: 1, text: 'SameSite=Lax or Strict cookies mitigate cross-site POST form submissions.', creditCost: 0 },
    ],
    tasks: [
      {
        order: 1,
        title: 'Cross-Site Request Forgery (CSRF)',
        theoryMarkdown: `### Ambient Authority in Browsers
When a user is authenticated via cookies, the browser automatically attaches those cookies to requests targeting that origin — even if a form submission originated on \`https://evil.example\`!

In **WebGoat -> Cross-Site Request Forgeries**, an HTML form on an external page can trigger state-changing POST requests unless the endpoint verifies an unpredictable **anti-CSRF token** or sets \`SameSite\` on session cookies.`,
        hint: 'Check the `Set-Cookie` attribute that controls cross-site cookie transmission.',
        hintCreditCost: 0,
        questions: [
          {
            order: 1,
            prompt: 'Which `Set-Cookie` attribute controls whether cookies are sent on cross-site requests (`Strict` or `Lax`)?',
            placeholder: 'SameSite',
            answerFormatHint: 'Format: cookie attribute',
            answer: 'SameSite',
            points: 150,
            xpReward: 80,
          },
        ],
      },
      {
        order: 2,
        title: 'Server-Side Request Forgery (SSRF) & Cloud Metadata',
        theoryMarkdown: `### Pivoting Inside the Private Network
In **SSRF** (WebGoat -> *Server-Side Request Forgery*), the backend fetches a URL supplied by the user (e.g. a webhook tester or image fetcher). Instead of passing an external URL, an attacker supplies \`http://127.0.0.1:8080/...\` or the cloud instance metadata IP **\`169.254.169.254\`** to steal IAM credentials and internal service data!

### Why IMDSv2 Matters
Cloud providers introduced **IMDSv2**, which requires a session token obtained via an HTTP \`PUT\` request (blocking naive GET-only SSRF exploits).`,
        hint: 'Every major cloud provider (AWS, GCP, Azure) uses the same link-local IPv4 address for instance metadata.',
        hintCreditCost: 25,
        questions: [
          {
            order: 1,
            prompt: 'What link-local IPv4 address hosts the cloud Instance Metadata Service (IMDS) commonly targeted by SSRF?',
            placeholder: '169.254.169.254',
            answerFormatHint: 'Format: IPv4 address',
            answer: '169.254.169.254',
            points: 175,
            xpReward: 90,
          },
        ],
      },
      {
        order: 3,
        title: 'Defense: URL Allowlisting & Egress Isolation',
        theoryMarkdown: `### Stopping SSRF in Production
Validating URLs with naive regexes fails against DNS rebinding, IPv6-mapped IPv4 (\`[::ffff:127.0.0.1]\`), octal IPs (\`0177.0.0.1\`), and HTTP redirects.

### Robust Controls
1. Resolve DNS once, reject all private/loopback/link-local CIDR ranges (\`127.0.0.0/8\`, \`10.0.0.0/8\`, \`169.254.0.0/16\`).
2. Disable HTTP redirects on server-side fetchers.
3. Enforce network-layer egress isolation (like Docker bridge \`enable_icc=false\` and firewalls blocking metadata IPs).`,
        hint: 'What HTTP status range (e.g. `3xx`) causes fetch clients to follow a malicious `Location` header to `127.0.0.1`?',
        hintCreditCost: 50,
        questions: [
          {
            order: 1,
            prompt: 'What CIDR block represents the IPv4 loopback range (`127.0.0.1` etc.) that SSRF guards must block?',
            placeholder: '127.0.0.0/8',
            answerFormatHint: 'Format: CIDR notation',
            answer: '127.0.0.0/8',
            points: 175,
            xpReward: 90,
          },
        ],
      },
    ],
  },
]

export const LEARNING_PATH_SEEDS: LearningPathSeed[] = [
  {
    slug: 'web-exploitation-fundamentals',
    title: 'Web Exploitation Fundamentals',
    tagline: 'From recon and SQL injection to XSS, OS command injection, and IDOR.',
    description:
      'Master core offensive web security step-by-step across live DVWA, OWASP Juice Shop, and WebGoat rooms. Learn how real vulnerabilities occur in backend code and how defenders patch them.',
    difficulty: 'EASY',
    category: 'WEB',
    estimatedHours: 4,
    badgeIcon: '🌐',
    accentColor: '#00d4ff',
    rooms: [
      { challengeSlug: 'sql-injection-101', order: 1, note: 'Start here: break unparameterized SQL queries and extract admin hashes.' },
      { challengeSlug: 'broken-authentication', order: 2, note: 'Fingerprint an Express SPA and bypass weak authentication flows.' },
      { challengeSlug: 'xss-dom-stored', order: 3, note: 'Inject client-side JavaScript in WebGoat and examine HttpOnly + CSP.' },
      { challengeSlug: 'command-injection-dvwa', order: 4, note: 'Pivot from a ping form to full OS command execution inside the container.' },
      { challengeSlug: 'idor-access-control', order: 5, note: 'Tamper object identifiers to bypass horizontal and vertical access controls.' },
    ],
  },
  {
    slug: 'api-modern-app-security',
    title: 'API & Modern App Security',
    tagline: 'Token forgery, XML entity expansion, deserialization, and server pivoting.',
    description:
      'Target modern APIs and enterprise gateways. Crack HS256 JWT tokens, abuse algorithm confusion, read local files through XXE, and weaponize CSRF & SSRF across trust boundaries.',
    difficulty: 'MEDIUM',
    category: 'API',
    estimatedHours: 3,
    badgeIcon: '🔌',
    accentColor: '#0066ff',
    rooms: [
      { challengeSlug: 'jwt-misconfiguration', order: 1, note: 'Decode JWS headers, crack weak secrets, and forge admin tokens.' },
      { challengeSlug: 'xxe-and-deserialization', order: 2, note: 'Exploit DTD external entities and inspect serialized Java object streams.' },
      { challengeSlug: 'csrf-and-ssrf-exploitation', order: 3, note: 'Abuse ambient cookie authority and pivot to cloud metadata via SSRF.' },
    ],
  },
]
