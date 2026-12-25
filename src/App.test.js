import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';
import { api } from './lib/api';

jest.mock('./lib/api', () => ({
  API_URL: 'http://api.test',
  api: { get: jest.fn(), post: jest.fn(), put: jest.fn(), patch: jest.fn(), delete: jest.fn() },
  tokenStore: { get: () => null, set: jest.fn(), clear: jest.fn() },
  assetUrl: (u) => u || '',
  errorMessage: (e) => e?.response?.data?.message || 'error',
  fieldErrors: (e) => e?.response?.data?.errors || {},
  fmtDate: () => '1 Jan 2026',
  uploadImage: jest.fn(),
}));

const article = (over = {}) => ({
  _id: 'a1', slug: 'hello-abc', title: 'Hello Editorial World', excerpt: 'An excerpt', readingTime: 3, views: 5, likesCount: 2, liked: false,
  publishedAt: '2026-01-01', category: { _id: 'c1', name: 'Design', slug: 'design' }, author: { _id: 'u1', name: 'Maya Linden' }, ...over,
});

const respond = (url) => {
  if (url === '/categories') return { data: { data: [{ _id: 'c1', name: 'Design', slug: 'design', articleCount: 1 }] } };
  if (url === '/articles/featured') return { data: { data: [article()] } };
  if (url === '/articles') return { data: { data: [article()], pagination: { page: 1, pages: 1, total: 1, limit: 9 } } };
  return { data: { data: [] } };
};

beforeEach(() => {
  jest.clearAllMocks();
  api.get.mockImplementation((url) => Promise.resolve(respond(url)));
});
let user;
beforeEach(() => { user = userEvent.setup(); });
const go = (path) => { window.history.pushState({}, '', path); return render(<App />); };

test('home page renders headline and featured article from the API', async () => {
  go('/');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/slowing down/i);
  expect((await screen.findAllByText('Hello Editorial World')).length).toBeGreaterThan(0);
  expect(api.get).toHaveBeenCalledWith('/articles/featured', expect.anything());
});

test('articles page shows an empty state when nothing matches', async () => {
  api.get.mockImplementation((url) => Promise.resolve(url === '/articles' ? { data: { data: [], pagination: { page: 1, pages: 1, total: 0, limit: 9 } } } : respond(url)));
  go('/articles');
  expect(await screen.findByText(/no articles found/i)).toBeInTheDocument();
});

test('articles page shows an error state with retry when the API fails', async () => {
  api.get.mockImplementation((url) => (url === '/articles' ? Promise.reject({ request: {} }) : Promise.resolve(respond(url))));
  go('/articles');
  expect(await screen.findByRole('alert')).toHaveTextContent(/cannot reach the server|error/i);
  expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
});

test('signup validates on the client and does not call the API when invalid', async () => {
  go('/signup');
  await user.click(screen.getByRole('button', { name: /create account/i }));
  expect(await screen.findByText(/enter your name/i)).toBeInTheDocument();
  expect(screen.getByText(/valid email/i)).toBeInTheDocument();
  expect(screen.getByText(/8\+ characters/i)).toBeInTheDocument();
  expect(api.post).not.toHaveBeenCalled();
});

test('login surfaces server errors', async () => {
  api.post.mockRejectedValue({ response: { status: 401, data: { message: 'Incorrect email or password' } } });
  go('/login');
  await user.type(screen.getByLabelText(/email/i), 'a@b.co');
  await user.type(screen.getByLabelText(/password/i), 'whatever1');
  await user.click(screen.getByRole('button', { name: /^sign in$/i }));
  expect(await screen.findByText('Incorrect email or password')).toBeInTheDocument();
});

test('protected dashboard redirects anonymous visitors to sign in', async () => {
  go('/dashboard');
  await waitFor(() => expect(window.location.pathname).toBe('/login'));
  expect(await screen.findByText(/welcome back/i)).toBeInTheDocument();
});

test('admin area is also protected', async () => {
  go('/admin');
  await waitFor(() => expect(window.location.pathname).toBe('/login'));
});

test('unknown routes show the 404 page', async () => {
  go('/definitely-not-here');
  expect(await screen.findByText(/wandered off/i)).toBeInTheDocument();
});

test('route changes do not crash when window.scrollTo returns a Promise (modern Chrome)', async () => {
  const orig = window.scrollTo;
  window.scrollTo = jest.fn(() => Promise.resolve());
  const errors = [];
  const onErr = (e) => { errors.push(e.message); e.preventDefault(); };
  window.addEventListener('error', onErr);
  const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
  try {
    const { unmount } = go('/');
    await screen.findAllByText('Hello Editorial World');
    await user.click(screen.getAllByRole('link', { name: /^about$/i })[0]);
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();
    unmount();
    expect(errors).toEqual([]);
    expect(spy.mock.calls.flat().join(' ')).not.toMatch(/must not return anything|is not a function/);
  } finally {
    spy.mockRestore();
    window.removeEventListener('error', onErr);
    window.scrollTo = orig;
  }
});
