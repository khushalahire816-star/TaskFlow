const MOCK_USERS_KEY = 'taskbauhaus_mock_users';
const MOCK_SESSION_KEY = 'taskbauhaus_mock_session';

function delay(ms = 350) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function createHttpError(status, message) {
  const error = new Error(message);
  error.response = {
    status,
    data: { message },
  };
  return error;
}

function readMockUsers() {
  try {
    const raw = sessionStorage.getItem(MOCK_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeMockUsers(users) {
  sessionStorage.setItem(MOCK_USERS_KEY, JSON.stringify(users));
}

function readMockSession() {
  try {
    const raw = sessionStorage.getItem(MOCK_SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeMockSession(user) {
  if (user) {
    sessionStorage.setItem(MOCK_SESSION_KEY, JSON.stringify(user));
  } else {
    sessionStorage.removeItem(MOCK_SESSION_KEY);
  }
}

export async function mockRegister({ name, email, password }) {
  await delay();
  const normalizedEmail = email.trim().toLowerCase();
  const users = readMockUsers();

  if (users.some((u) => u.email === normalizedEmail)) {
    throw createHttpError(409, 'An account with this email already exists.');
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    name: name.trim(),
    email: normalizedEmail,
    password,
    role: 'OPERATOR',
  };

  writeMockUsers([...users, newUser]);

  return {
    message: 'Account created successfully. Please sign in.',
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
    },
  };
}

export async function mockLogin({ email, password }) {
  await delay();
  const normalizedEmail = email.trim().toLowerCase();
  const users = readMockUsers();

  const matchedUser = users.find(
    (u) => u.email === normalizedEmail && u.password === password
  );

  if (!matchedUser) {
    throw createHttpError(401, 'Invalid email or password.');
  }

  const safeUser = {
    id: matchedUser.id,
    name: matchedUser.name,
    email: matchedUser.email,
    role: matchedUser.role,
  };

  writeMockSession(safeUser);

  return {
    user: safeUser,
    token: `mock-session-${matchedUser.id}`,
  };
}

export async function mockLogout() {
  await delay(150);
  writeMockSession(null);
  return { message: 'Logged out successfully.' };
}

export async function mockGetCurrentUser() {
  await delay(150);
  const sessionUser = readMockSession();
  if (!sessionUser) {
    throw createHttpError(401, 'Not authenticated.');
  }
  return { user: sessionUser };
}
