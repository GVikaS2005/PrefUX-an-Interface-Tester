// users.js: 20 sample employee accounts with authentication for interface testing.
const USERS = [
  { id: 'E1001', name: 'Alex Novak', age: 32, dept: 'Software Engineering' },
  { id: 'E1002', name: 'Elena Horvath', age: 25, dept: 'Product Design' },
  { id: 'E1003', name: 'Martin Kovac', age: 56, dept: 'Operations & QA' },
  { id: 'E1004', name: 'Zuzana Toth', age: 40, dept: 'Data Analytics' },
  { id: 'E1005', name: 'Tomas Balog', age: 35, dept: 'Cloud Infrastructure' },
  { id: 'E1006', name: 'Lucia Molnar', age: 43, dept: 'Human Resources' },
  { id: 'E1007', name: 'Peter Varga', age: 51, dept: 'Finance & Systems' },
  { id: 'E1008', name: 'Simona Nagy', age: 43, dept: 'Technical Writing' },
  { id: 'E1009', name: 'Michal Szabo', age: 24, dept: 'Frontend Dev' },
  { id: 'E1010', name: 'Maria Nemeth', age: 64, dept: 'Academic Affairs' },
  { id: 'E1011', name: 'Jan Polak', age: 23, dept: 'Mobile Engineering' },
  { id: 'E1012', name: 'Katarina Urban', age: 24, dept: 'UI/UX Research' },
  { id: 'E1013', name: 'Marek Kollar', age: 25, dept: 'Backend Services' },
  { id: 'E1014', name: 'Veronika Bednar', age: 32, dept: 'Project Management' },
  { id: 'E1015', name: 'Andrej Simko', age: 42, dept: 'Database Admin' },
  { id: 'E1016', name: 'Dominika Rusnak', age: 24, dept: 'Quality Assurance' },
  { id: 'E1017', name: 'Patrik Dudas', age: 24, dept: 'Cybersecurity' },
  { id: 'E1018', name: 'Lenka Beno', age: 34, dept: 'Customer Success' },
  { id: 'E1019', name: 'Rastislav Oravec', age: 52, dept: 'Infrastructure' },
  { id: 'E1020', name: 'Kristina Fekete', age: 21, dept: 'Junior Developer' }
];

const MASTER_PASSWORD = 'PrefUX2026';

function authenticate(rawId, rawPass) {
  const id = String(rawId || '').trim().toUpperCase();
  const pass = String(rawPass || '').trim();
  const u = USERS.find(x => x.id === id);
  if (!u) return { status: 'invalid', error: 'Unknown Employee ID.' };

  const numPart = id.replace(/\D/g, '');
  const specificPass = `Pass@${numPart}`;

  if (pass === MASTER_PASSWORD || pass === specificPass || pass === 'password') {
    return {
      status: 'ok',
      user: { id: u.id, name: u.name, age: u.age, dept: u.dept }
    };
  }
  return { status: 'invalid', error: 'Incorrect password. Try Pass@' + numPart + ' or ' + MASTER_PASSWORD };
}

function listPublicUsers() {
  return USERS.map(u => ({ id: u.id, name: u.name, age: u.age, dept: u.dept }));
}

function getUser(rawId) {
  const id = String(rawId || '').trim().toUpperCase();
  return USERS.find(u => u.id === id) || null;
}

module.exports = { USERS, MASTER_PASSWORD, authenticate, listPublicUsers, getUser };
