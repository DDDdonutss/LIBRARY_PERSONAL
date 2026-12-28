import { randomUUID } from 'node:crypto';
import { JwtService } from '@nestjs/jwt';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { ThrottlerGuard } from '@nestjs/throttler';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/app.setup.js';
import { getJwtExpiresIn } from '../src/auth/jwt.config.js';
import { getAuthRateLimitPerMinute } from '../src/auth/rate-limit.config.js';
import { MAX_BOOK_IDS } from '../src/books/dto/book-ids.dto.js';
import { MAX_PAGE } from '../src/books/dto/query-books.dto.js';
import { CategoriesService } from '../src/categories/categories.service.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

const API = '/api/v1';
const PASSWORD = 'password123';
const NIL_UUID = '00000000-0000-4000-8000-000000000000';

interface TestUser {
  id: string;
  email: string;
  token: string;
}

function uniqueEmail(label: string): string {
  const suffix = Math.random().toString(36).slice(2, 8);
  return `e2e.${label}.${Date.now()}.${suffix}@example.com`;
}

function decodeJwtPayload(token: string): { iat: number; exp: number } {
  const [, payload] = token.split('.');
  return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
}

describe('Personal Library API (e2e)', () => {
  let app: NestExpressApplication;
  let prisma: PrismaService;
  const createdUserIds: string[] = [];

  let userA: TestUser;
  let userB: TestUser;
  let scienceCategoryId: string;

  const api = () => request(app.getHttpServer());
  const bearer = (user: TestUser) => `Bearer ${user.token}`;

  async function registerUser(label: string): Promise<TestUser> {
    const email = uniqueEmail(label);
    const res = await api()
      .post(`${API}/auth/register`)
      .send({ name: `E2E ${label}`, email, password: PASSWORD })
      .expect(201);

    createdUserIds.push(res.body.user.id);
    return { id: res.body.user.id, email, token: res.body.accessToken };
  }

  async function addBooks(user: TestUser, books: object[]): Promise<string[]> {
    const ids: string[] = [];
    for (const book of books) {
      const res = await api()
        .post(`${API}/books`)
        .set('Authorization', bearer(user))
        .send(book)
        .expect(201);
      ids.push(res.body.id);
    }
    return ids;
  }

  async function listTitles(
    user: TestUser,
    query: Record<string, string>,
  ): Promise<string[]> {
    const res = await api()
      .get(`${API}/books`)
      .query(query)
      .set('Authorization', bearer(user))
      .expect(200);
    return res.body.data.map((book: { title: string }) => book.title);
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideGuard(ThrottlerGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleRef.createNestApplication<NestExpressApplication>();
    configureApp(app);
    await app.init();

    prisma = app.get(PrismaService);
    userA = await registerUser('a');
    userB = await registerUser('b');
  });

  afterAll(async () => {
    if (prisma && createdUserIds.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
    }
    await app?.close();
  });

  describe('App', () => {
    it('tidak menyediakan endpoint root (Hello World sudah dihapus)', () =>
      api().get(API).expect(404));

    it('tidak membocorkan framework lewat header X-Powered-By', async () => {
      const res = await api().get(`${API}/categories`).expect(401);

      expect(res.headers).not.toHaveProperty('x-powered-by');
    });
  });

  describe('Auth', () => {
    it('login → 200 dengan user tanpa passwordHash dan accessToken', async () => {
      const res = await api()
        .post(`${API}/auth/login`)
        .send({ email: userA.email, password: PASSWORD })
        .expect(200);

      expect(Object.keys(res.body.user).sort()).toEqual(
        ['createdAt', 'email', 'id', 'name'].sort(),
      );
      expect(res.body.accessToken).toEqual(expect.any(String));
    });

    it('register dengan email yang sudah ada (beda huruf besar) → 409', () =>
      api()
        .post(`${API}/auth/register`)
        .send({
          name: 'Duplikat',
          email: userA.email.toUpperCase(),
          password: PASSWORD,
        })
        .expect(409));

    it('register dengan input invalid → 400', () =>
      api()
        .post(`${API}/auth/register`)
        .send({ name: '', email: 'bukan-email', password: '123' })
        .expect(400));

    it('register dengan name hanya spasi → 400', async () => {
      const res = await api()
        .post(`${API}/auth/register`)
        .send({ name: '   ', email: uniqueEmail('ws'), password: PASSWORD });

      if (res.body?.user?.id) createdUserIds.push(res.body.user.id);

      expect(res.status).toBe(400);
      expect(res.body.message.join(' ')).toContain('name');
    });

    it('register dengan name berspasi di awal/akhir → 201 dan name di-trim', async () => {
      const res = await api()
        .post(`${API}/auth/register`)
        .send({
          name: '  Panji  ',
          email: uniqueEmail('trim'),
          password: PASSWORD,
        })
        .expect(201);

      createdUserIds.push(res.body.user.id);
      expect(res.body.user.name).toBe('Panji');
    });

    it('register dengan field tidak dikenal → 400', () =>
      api()
        .post(`${API}/auth/register`)
        .send({
          name: 'X',
          email: uniqueEmail('x'),
          password: PASSWORD,
          userId: NIL_UUID,
        })
        .expect(400));

    it('login dengan password salah → 401 pesan generik', async () => {
      const res = await api()
        .post(`${API}/auth/login`)
        .send({ email: userA.email, password: 'password-salah' })
        .expect(401);

      expect(res.body.message).toBe('Email atau password salah');
    });

    it('GET /auth/me dengan token → 200 user yang login', async () => {
      const res = await api()
        .get(`${API}/auth/me`)
        .set('Authorization', bearer(userA))
        .expect(200);

      expect(res.body.id).toBe(userA.id);
      expect(res.body).not.toHaveProperty('passwordHash');
    });

    it('GET /auth/me tanpa token → 401', () =>
      api().get(`${API}/auth/me`).expect(401));

    it('GET /auth/me dengan token rusak → 401', () =>
      api()
        .get(`${API}/auth/me`)
        .set('Authorization', 'Bearer bukan.token.valid')
        .expect(401));

    it('masa berlaku token = JWT_EXPIRES_IN dalam detik (issue #22)', () => {
      const { iat, exp } = decodeJwtPayload(userA.token);

      expect(exp - iat).toBe(getJwtExpiresIn());
      expect(exp - iat).toBeGreaterThan(0);
    });

    it('register dan login dengan email berspasi di awal/akhir → di-trim (issue #22)', async () => {
      const email = uniqueEmail('spaced');

      const registered = await api()
        .post(`${API}/auth/register`)
        .send({
          name: 'Spasi',
          email: `  ${email.toUpperCase()}  `,
          password: PASSWORD,
        })
        .expect(201);
      createdUserIds.push(registered.body.user.id);
      expect(registered.body.user.email).toBe(email);

      const loggedIn = await api()
        .post(`${API}/auth/login`)
        .send({ email: `  ${email}  `, password: PASSWORD })
        .expect(200);
      expect(loggedIn.body.user.id).toBe(registered.body.user.id);
    });
  });

  describe('Kelola akun', () => {
    const NEW_PASSWORD = 'password-baru-456';

    const login = (email: string, password: string) =>
      api().post(`${API}/auth/login`).send({ email, password });

    const getMe = (token: string) =>
      api().get(`${API}/auth/me`).set('Authorization', `Bearer ${token}`);

    const updateProfile = (user: TestUser, body: object) =>
      api()
        .patch(`${API}/auth/me`)
        .set('Authorization', bearer(user))
        .send(body);

    const changePassword = (user: TestUser, body: object) =>
      api()
        .post(`${API}/auth/change-password`)
        .set('Authorization', bearer(user))
        .send(body);

    const deleteAccount = (user: TestUser, body: object) =>
      api()
        .post(`${API}/auth/delete-account`)
        .set('Authorization', bearer(user))
        .send(body);

    const createBook = (user: TestUser, title: string) =>
      api()
        .post(`${API}/books`)
        .set('Authorization', bearer(user))
        .send({ title, author: 'Penulis' })
        .expect(201);

    it('PATCH /auth/me → 200 dengan nama baru yang di-trim, hanya untuk user itu', async () => {
      const user = await registerUser('rename');

      const updated = await updateProfile(user, { name: '  Nama Baru  ' });

      expect(updated.status).toBe(200);
      expect(Object.keys(updated.body).sort()).toEqual(
        ['createdAt', 'email', 'id', 'name'].sort(),
      );
      expect(updated.body).toMatchObject({
        id: user.id,
        name: 'Nama Baru',
        email: user.email,
      });
      expect((await getMe(user.token)).body).toEqual(updated.body);
      expect((await getMe(userA.token)).body.name).toBe('E2E a');
    });

    it.each([
      ['kosong', {}],
      ['nama hanya spasi', { name: '   ' }],
      ['nama null', { name: null }],
      ['nama 101 karakter', { name: 'x'.repeat(101) }],
      ['email ikut dikirim', { name: 'X', email: 'baru@example.com' }],
      ['tokenVersion ikut dikirim', { name: 'X', tokenVersion: 0 }],
    ])('PATCH /auth/me dengan body %s → 400', async (_label, body) => {
      await updateProfile(userA, body).expect(400);
    });

    it('mengganti password mengakhiri semua sesi lama dan hanya password baru yang berlaku', async () => {
      const user = await registerUser('password');
      const otherDevice = await login(user.email, PASSWORD).expect(200);
      const tokenFromBeforeVersioning = await app
        .get(JwtService)
        .signAsync({ sub: user.id, email: user.email });
      const oldTokens = [
        user.token,
        otherDevice.body.accessToken,
        tokenFromBeforeVersioning,
      ];
      for (const token of oldTokens) await getMe(token).expect(200);

      const changed = await changePassword(user, {
        currentPassword: PASSWORD,
        newPassword: NEW_PASSWORD,
      }).expect(200);

      expect(changed.body).toEqual({ message: 'Password berhasil diganti' });
      for (const token of oldTokens) await getMe(token).expect(401);
      await login(user.email, PASSWORD).expect(401);
      const loggedIn = await login(user.email, NEW_PASSWORD).expect(200);
      expect(loggedIn.body.user).not.toHaveProperty('tokenVersion');
      await getMe(loggedIn.body.accessToken).expect(200);
      await getMe(userA.token).expect(200);
    });

    it('password saat ini salah → 400 (bukan 401) dan tidak ada yang berubah', async () => {
      const user = await registerUser('wrong-password');

      for (const res of [
        await changePassword(user, {
          currentPassword: 'password-salah',
          newPassword: NEW_PASSWORD,
        }),
        await deleteAccount(user, { currentPassword: 'password-salah' }),
      ]) {
        expect(res.status).toBe(400);
        expect(res.body.message).toBe('Password saat ini salah');
      }
      await getMe(user.token).expect(200);
      await login(user.email, PASSWORD).expect(200);
    });

    it.each([
      ['7 karakter', 'x'.repeat(7)],
      ['73 karakter', 'x'.repeat(73)],
      ['lebih dari 72 byte', 'é'.repeat(37)],
      ['sama dengan password saat ini', PASSWORD],
      ['bukan teks', 12345678],
    ])('password baru %s → 400', async (_label, newPassword) => {
      await changePassword(userA, {
        currentPassword: PASSWORD,
        newPassword,
      }).expect(400);
    });

    it('menghapus akun ikut menghapus bukunya saja, dan email bisa didaftarkan lagi', async () => {
      const user = await registerUser('delete-account');
      const bystander = await registerUser('bystander');
      await createBook(user, 'Milik akun yang dihapus');
      await createBook(bystander, 'Milik akun lain');
      const categoriesBefore = await prisma.category.count();

      const deleted = await deleteAccount(user, { currentPassword: PASSWORD });

      expect(deleted.status).toBe(200);
      expect(deleted.body).toEqual({ message: 'Akun berhasil dihapus' });
      await getMe(user.token).expect(401);
      await login(user.email, PASSWORD).expect(401);
      expect(await prisma.book.count({ where: { userId: user.id } })).toBe(0);
      expect(await prisma.book.count({ where: { userId: bystander.id } })).toBe(
        1,
      );
      expect(await prisma.category.count()).toBe(categoriesBefore);

      const again = await api()
        .post(`${API}/auth/register`)
        .send({ name: 'Lagi', email: user.email, password: PASSWORD })
        .expect(201);
      createdUserIds.push(again.body.user.id);
      expect(again.body.user.id).not.toBe(user.id);
      await getMe(user.token).expect(401);
    });

    it('tanpa token → 401', async () => {
      await api().patch(`${API}/auth/me`).send({ name: 'X' }).expect(401);
      await api().post(`${API}/auth/change-password`).send({}).expect(401);
      await api().post(`${API}/auth/delete-account`).send({}).expect(401);
    });
  });

  describe('Categories', () => {
    it('GET /categories → 200 berisi kategori hasil seed', async () => {
      const res = await api()
        .get(`${API}/categories`)
        .set('Authorization', bearer(userA))
        .expect(200);

      const science = res.body.find(
        (category: { name: string }) => category.name === 'Science',
      );
      expect(
        science,
        'Kategori belum di-seed: jalankan npm run db:seed',
      ).toBeDefined();
      scienceCategoryId = science.id;
    });

    it('GET /categories → tepat 6 kategori final (issue #11), urut A–Z, hanya id dan name', async () => {
      const res = await api()
        .get(`${API}/categories`)
        .set('Authorization', bearer(userA))
        .expect(200);

      expect(res.body.map((c: { name: string }) => c.name)).toEqual([
        'Education',
        'Fiction',
        'History',
        'Other',
        'Science',
        'Technology',
      ]);
      for (const category of res.body) {
        expect(Object.keys(category).sort()).toEqual(['id', 'name']);
      }
    });

    it('GET /categories tanpa token → 401 (tetap dilindungi JWT, issue #11)', () =>
      api().get(`${API}/categories`).expect(401));

    it('GET /categories dengan token rusak → 401', () =>
      api()
        .get(`${API}/categories`)
        .set('Authorization', 'Bearer bukan.token.valid')
        .expect(401));
  });

  describe('Books', () => {
    let bookId: string;

    it('POST /books → 201 dengan default status dan judul di-trim', async () => {
      const res = await api()
        .post(`${API}/books`)
        .set('Authorization', bearer(userA))
        .send({
          title: '  Clean Code  ',
          author: 'Robert C. Martin',
          categoryId: scienceCategoryId,
        })
        .expect(201);

      bookId = res.body.id;
      expect(res.body).toMatchObject({
        title: 'Clean Code',
        status: 'WANT_TO_READ',
        category: { id: scienceCategoryId, name: 'Science' },
      });
      expect(res.body).not.toHaveProperty('userId');
    });

    it('POST /books dengan input invalid → 400', () =>
      api()
        .post(`${API}/books`)
        .set('Authorization', bearer(userA))
        .send({ title: '   ', author: 'X', status: 'DIBACA' })
        .expect(400));

    it('POST /books dengan kategori yang tidak ada → 400', () =>
      api()
        .post(`${API}/books`)
        .set('Authorization', bearer(userA))
        .send({ title: 'Buku', author: 'X', categoryId: NIL_UUID })
        .expect(400));

    it('POST /books dengan status null → 400, bukan 500', async () => {
      const res = await api()
        .post(`${API}/books`)
        .set('Authorization', bearer(userA))
        .send({ title: 'Buku', author: 'X', status: null })
        .expect(400);

      expect(res.body.message.join(' ')).toContain('status');
    });

    it('GET /books mendukung search, filter, dan pagination', async () => {
      await api()
        .post(`${API}/books`)
        .set('Authorization', bearer(userA))
        .send({ title: 'Dune', author: 'Frank Herbert', status: 'COMPLETED' })
        .expect(201);

      const all = await api()
        .get(`${API}/books?limit=1&page=2`)
        .set('Authorization', bearer(userA))
        .expect(200);
      expect(all.body.data).toHaveLength(1);
      expect(all.body.meta).toEqual({
        page: 2,
        limit: 1,
        total: 2,
        totalPages: 2,
      });

      const searched = await api()
        .get(`${API}/books?search=CLEAN`)
        .set('Authorization', bearer(userA))
        .expect(200);
      expect(searched.body.data.map((b: { id: string }) => b.id)).toEqual([
        bookId,
      ]);

      const filtered = await api()
        .get(`${API}/books?status=COMPLETED`)
        .set('Authorization', bearer(userA))
        .expect(200);
      expect(filtered.body.meta.total).toBe(1);
      expect(filtered.body.data[0].title).toBe('Dune');
    });

    it('GET /books dengan limit > 100 → 400', () =>
      api()
        .get(`${API}/books?limit=101`)
        .set('Authorization', bearer(userA))
        .expect(400));

    it('GET /books/:id dengan ID bukan UUID → 400', () =>
      api()
        .get(`${API}/books/bukan-uuid`)
        .set('Authorization', bearer(userA))
        .expect(400));

    it('PATCH /books/:id mengubah sebagian field dan bisa menghapus kategori', async () => {
      const res = await api()
        .patch(`${API}/books/${bookId}`)
        .set('Authorization', bearer(userA))
        .send({ status: 'READING', categoryId: null })
        .expect(200);

      expect(res.body).toMatchObject({
        title: 'Clean Code',
        status: 'READING',
        categoryId: null,
        category: null,
      });
    });

    it('PATCH /books/:id dengan title null → 400', () =>
      api()
        .patch(`${API}/books/${bookId}`)
        .set('Authorization', bearer(userA))
        .send({ title: null })
        .expect(400));

    describe('Ownership: user B terhadap buku user A', () => {
      it('tidak muncul di daftar buku user B', async () => {
        const res = await api()
          .get(`${API}/books?search=clean`)
          .set('Authorization', bearer(userB))
          .expect(200);
        expect(res.body.meta.total).toBe(0);
      });

      it('statistik user B tidak memuat buku user A', async () => {
        const res = await api()
          .get(`${API}/books/stats`)
          .set('Authorization', bearer(userB))
          .expect(200);

        expect(res.body).toEqual({
          total: 0,
          byStatus: { WANT_TO_READ: 0, READING: 0, COMPLETED: 0 },
          byCategory: [],
          finishedByYear: [],
        });
      });

      it('GET → 404', () =>
        api()
          .get(`${API}/books/${bookId}`)
          .set('Authorization', bearer(userB))
          .expect(404));

      it('PATCH → 404', () =>
        api()
          .patch(`${API}/books/${bookId}`)
          .set('Authorization', bearer(userB))
          .send({ title: 'Diubah oleh B' })
          .expect(404));

      it('DELETE → 404', () =>
        api()
          .delete(`${API}/books/${bookId}`)
          .set('Authorization', bearer(userB))
          .expect(404));

      it('buku user A tetap utuh', async () => {
        const res = await api()
          .get(`${API}/books/${bookId}`)
          .set('Authorization', bearer(userA))
          .expect(200);
        expect(res.body.title).toBe('Clean Code');
      });
    });

    it('DELETE /books/:id → 200, lalu buku tidak ditemukan', async () => {
      const res = await api()
        .delete(`${API}/books/${bookId}`)
        .set('Authorization', bearer(userA))
        .expect(200);
      expect(res.body).toEqual({
        message: 'Buku berhasil dihapus',
        id: bookId,
      });

      await api()
        .get(`${API}/books/${bookId}`)
        .set('Authorization', bearer(userA))
        .expect(404);
    });

    it('endpoint buku tanpa token → 401', () =>
      api().get(`${API}/books`).expect(401));
  });

  describe('Stats', () => {
    it('GET /books/stats → 200 ringkasan konsisten per status dan kategori', async () => {
      const user = await registerUser('stats');

      const categories = await api()
        .get(`${API}/categories`)
        .set('Authorization', bearer(user))
        .expect(200);
      const idOf = (name: string): string =>
        categories.body.find((c: { name: string }) => c.name === name).id;
      const science = idOf('Science');
      const history = idOf('History');
      const fiction = idOf('Fiction');

      const books = [
        { title: 'S1', author: 'A', categoryId: science },
        { title: 'S2', author: 'A', categoryId: science, status: 'COMPLETED' },
        { title: 'H1', author: 'A', categoryId: history, status: 'READING' },
        { title: 'F1', author: 'A', categoryId: fiction, status: 'READING' },
        { title: 'N1', author: 'A' },
      ];
      for (const book of books) {
        await api()
          .post(`${API}/books`)
          .set('Authorization', bearer(user))
          .send(book)
          .expect(201);
      }

      const res = await api()
        .get(`${API}/books/stats`)
        .set('Authorization', bearer(user))
        .expect(200);

      expect(res.body).toEqual({
        total: 5,
        byStatus: { WANT_TO_READ: 2, READING: 2, COMPLETED: 1 },
        byCategory: [
          { categoryId: science, name: 'Science', count: 2 },
          { categoryId: fiction, name: 'Fiction', count: 1 },
          { categoryId: history, name: 'History', count: 1 },
          { categoryId: null, name: null, count: 1 },
        ],
        finishedByYear: [],
      });
    });

    it('GET /books/stats tanpa token → 401', () =>
      api().get(`${API}/books/stats`).expect(401));
  });

  describe('Hardening input dan error database (issue #22)', () => {
    it.each(['1e20', String(MAX_PAGE + 1)])(
      'GET /books?page=%s → 400 (dulu 500 karena offset melewati batas int64)',
      async (page) => {
        await api()
          .get(`${API}/books`)
          .query({ page })
          .set('Authorization', bearer(userA))
          .expect(400);
      },
    );

    it('GET /books dengan page = MAX_PAGE dan limit 100 → 200 data kosong', async () => {
      const res = await api()
        .get(`${API}/books`)
        .query({ page: String(MAX_PAGE), limit: '100' })
        .set('Authorization', bearer(userA))
        .expect(200);

      expect(res.body.data).toEqual([]);
      expect(res.body.meta.page).toBe(MAX_PAGE);
    });

    it('search memperlakukan %, _, dan \\ sebagai karakter biasa', async () => {
      const user = await registerUser('search');
      const titles = ['100% Organic', 'snake_case Guide', 'AC\\DC', 'Plain'];
      await addBooks(
        user,
        titles.map((title) => ({ title, author: 'A' })),
      );

      const titlesFor = (search: string) => listTitles(user, { search });

      expect(await titlesFor('%')).toEqual(['100% Organic']);
      expect(await titlesFor('_')).toEqual(['snake_case Guide']);
      expect(await titlesFor('\\')).toEqual(['AC\\DC']);
      expect(await titlesFor('100%')).toEqual(['100% Organic']);
    });

    it('karakter NUL, yang ditolak PostgreSQL, dibuang dari semua teks (dulu 500)', async () => {
      const user = await registerUser('nul');
      const books = () =>
        api().get(`${API}/books`).set('Authorization', bearer(user));

      await api()
        .post(`${API}/books`)
        .set('Authorization', bearer(user))
        .send({ title: 'Du\0ne', author: 'Frank\0 Herbert', notes: '\0Bab 1' })
        .expect(201);
      await api()
        .post(`${API}/books/import`)
        .set('Authorization', bearer(user))
        .send({ csv: 'Judul,Penulis,Catatan\r\nEm\0ma,Jane Austen,\0' })
        .expect(200);

      const saved = await books().query({ sort: 'title' }).expect(200);
      expect(saved.body.data).toMatchObject([
        { title: 'Dune', author: 'Frank Herbert', notes: 'Bab 1' },
        { title: 'Emma', author: 'Jane Austen', notes: null },
      ]);
      const found = await books().query({ search: 'du\0ne' }).expect(200);
      expect(found.body.data).toMatchObject([{ title: 'Dune' }]);
    });

    it('error foreign key (P2003) → 400 lewat filter global: kategori terhapus di antara pengecekan dan penyimpanan', async () => {
      const category = await prisma.category.create({
        data: { name: `E2E Race ${Date.now()}` },
        select: { id: true },
      });
      const ensureExists = vi
        .spyOn(app.get(CategoriesService), 'ensureExists')
        .mockImplementationOnce(async (id: string) => {
          await prisma.category.delete({ where: { id } });
        });

      try {
        const res = await api()
          .post(`${API}/books`)
          .set('Authorization', bearer(userA))
          .send({ title: 'Race', author: 'A', categoryId: category.id })
          .expect(400);

        expect(res.body.message).toBe('Data terkait tidak ditemukan');
        expect(ensureExists).toHaveBeenCalledOnce();
      } finally {
        ensureExists.mockRestore();
        await prisma.category.deleteMany({ where: { id: category.id } });
      }
    });
  });

  describe('Urutan dan pencarian penulis', () => {
    let reader: TestUser;

    const titlesFor = (query: Record<string, string>) =>
      listTitles(reader, query);

    beforeAll(async () => {
      reader = await registerUser('sort');
      await addBooks(reader, [
        { title: 'Cosmos', author: 'carl Sagan' },
        { title: 'Dune', author: 'Frank Herbert', status: 'COMPLETED' },
        { title: 'atomic Habits', author: 'James Clear' },
        { title: 'Bumi Manusia', author: 'Pramoedya Ananta Toer' },
        { title: 'Children of Dune', author: 'Frank Herbert' },
      ]);
    });

    it('sort=title → judul A–Z tanpa membedakan huruf besar/kecil', async () => {
      expect(await titlesFor({ sort: 'title' })).toEqual([
        'atomic Habits',
        'Bumi Manusia',
        'Children of Dune',
        'Cosmos',
        'Dune',
      ]);
    });

    it('sort=author → penulis A–Z, lalu judul A–Z untuk penulis yang sama', async () => {
      expect(await titlesFor({ sort: 'author' })).toEqual([
        'Cosmos',
        'Children of Dune',
        'Dune',
        'atomic Habits',
        'Bumi Manusia',
      ]);
    });

    it('sort=newest sama dengan urutan tanpa sort', async () => {
      expect(await titlesFor({ sort: 'newest' })).toEqual(await titlesFor({}));
    });

    it('search juga mencocokkan penulis, tanpa membedakan huruf besar/kecil', async () => {
      expect(await titlesFor({ search: 'SAGAN' })).toEqual(['Cosmos']);
      expect(await titlesFor({ search: 'herbert', sort: 'title' })).toEqual([
        'Children of Dune',
        'Dune',
      ]);
    });

    it('search penulis tetap digabung dengan filter status', async () => {
      expect(
        await titlesFor({ search: 'herbert', status: 'COMPLETED' }),
      ).toEqual(['Dune']);
    });

    it.each(['', 'judul', 'TITLE'])('sort=%j → 400', async (sort) => {
      const res = await api()
        .get(`${API}/books`)
        .query({ sort })
        .set('Authorization', bearer(reader))
        .expect(400);

      expect(res.body.message).toContain(
        'sort must be one of the following values: newest, title, author, finished, rating',
      );
    });
  });

  describe('Buku tanpa kategori dan buku yang sama', () => {
    let reader: TestUser;

    const titlesFor = (query: Record<string, string>) =>
      listTitles(reader, { sort: 'title', ...query });

    const getBooks = (query: Record<string, string>) =>
      api()
        .get(`${API}/books`)
        .query(query)
        .set('Authorization', bearer(reader));

    beforeAll(async () => {
      reader = await registerUser('same');
      const [category] = await app.get(CategoriesService).findAll();
      await addBooks(reader, [
        { title: 'Dune', author: 'Frank Herbert', categoryId: category.id },
        { title: 'Children of Dune', author: 'Frank Herbert' },
        { title: 'Dune', author: 'Brian Herbert', status: 'READING' },
        { title: '100% Wolf', author: 'Jayne Lyons' },
        { title: '100 Hari di Wolf', author: 'Jayne Lyons' },
      ]);
    });

    it('categoryId=none → hanya buku tanpa kategori, jumlahnya sama dengan statistik', async () => {
      const res = await getBooks({ categoryId: 'none', limit: '1' }).expect(
        200,
      );
      const stats = await api()
        .get(`${API}/books/stats`)
        .set('Authorization', bearer(reader))
        .expect(200);

      expect(res.body.data[0].category).toBeNull();
      expect(res.body.meta.total).toBe(4);
      expect(stats.body.byCategory).toContainEqual({
        categoryId: null,
        name: null,
        count: 4,
      });
    });

    it('categoryId=none digabung dengan pencarian dan status', async () => {
      expect(await titlesFor({ categoryId: 'none', search: 'dune' })).toEqual([
        'Children of Dune',
        'Dune',
      ]);
      expect(
        await titlesFor({ categoryId: 'none', status: 'READING' }),
      ).toEqual(['Dune']);
    });

    it.each(['', 'NONE', 'bukan-uuid'])(
      'categoryId=%j → 400',
      async (categoryId) => {
        const res = await getBooks({ categoryId }).expect(400);

        expect(res.body.message).toEqual(['categoryId must be a UUID']);
      },
    );

    it('title dan author → buku yang sama, huruf besar/kecil dan spasi di tepi diabaikan', async () => {
      const res = await getBooks({
        title: ' dune ',
        author: 'FRANK HERBERT',
      }).expect(200);

      expect(res.body.meta.total).toBe(1);
      expect(res.body.data[0]).toMatchObject({
        title: 'Dune',
        author: 'Frank Herbert',
      });
    });

    it('sebagian judul atau penulis tidak dianggap buku yang sama', async () => {
      expect(
        await titlesFor({ title: 'Dun', author: 'Frank Herbert' }),
      ).toEqual([]);
      expect(await titlesFor({ title: 'Dune', author: 'Herbert' })).toEqual([]);
    });

    it.each([
      ['100% Wolf', ['100% Wolf']],
      ['100_ Wolf', []],
    ])(
      'title=%s dicocokkan sebagai teks biasa, bukan pola',
      async (title, titles) => {
        expect(await titlesFor({ title, author: 'Jayne Lyons' })).toEqual(
          titles,
        );
      },
    );

    it('buku milik user lain tidak dianggap buku yang sama', async () => {
      expect(
        await listTitles(userB, { title: 'Dune', author: 'Frank Herbert' }),
      ).toEqual([]);
    });

    it('title kosong → 400, bukan seluruh koleksi', async () => {
      const res = await getBooks({
        title: '  ',
        author: 'Frank Herbert',
      }).expect(400);

      expect(res.body.message).toEqual(['title should not be empty']);
    });
  });

  describe('Tanggal baca', () => {
    let reader: TestUser;

    const createBook = (book: object) =>
      api()
        .post(`${API}/books`)
        .set('Authorization', bearer(reader))
        .send({ author: 'Penulis', ...book });

    const updateBook = (id: string, changes: object) =>
      api()
        .patch(`${API}/books/${id}`)
        .set('Authorization', bearer(reader))
        .send(changes);

    const readBook = async (id: string) => {
      const res = await api()
        .get(`${API}/books/${id}`)
        .set('Authorization', bearer(reader))
        .expect(200);
      return res.body;
    };

    const createFinishedBook = async (title: string) => {
      const res = await createBook({
        title,
        status: 'COMPLETED',
        startedOn: '2026-01-03',
        finishedOn: '2026-01-17',
      }).expect(201);
      return res.body.id as string;
    };

    beforeAll(async () => {
      reader = await registerUser('dates');
    });

    it('POST /books menyimpan kedua tanggal dan mengembalikannya tanpa jam di semua endpoint', async () => {
      const id = await createFinishedBook('Laskar Pelangi');
      const dates = { startedOn: '2026-01-03', finishedOn: '2026-01-17' };

      expect(await readBook(id)).toMatchObject(dates);
      const list = await api()
        .get(`${API}/books?search=laskar`)
        .set('Authorization', bearer(reader))
        .expect(200);
      expect(list.body.data).toMatchObject([{ id, ...dates }]);
    });

    it('POST /books tanpa tanggal → null, tidak diisi otomatis walau statusnya selesai', async () => {
      const res = await createBook({
        title: 'Buku lama',
        status: 'COMPLETED',
      }).expect(201);

      expect(res.body).toMatchObject({ startedOn: null, finishedOn: null });
    });

    it('PATCH ke selesai dibaca mempertahankan tanggal mulai', async () => {
      const created = await createBook({
        title: 'Bumi Manusia',
        status: 'READING',
        startedOn: '2026-03-02',
      }).expect(201);

      const res = await updateBook(created.body.id, {
        status: 'COMPLETED',
        finishedOn: '2026-03-29',
      }).expect(200);

      expect(res.body).toMatchObject({
        status: 'COMPLETED',
        startedOn: '2026-03-02',
        finishedOn: '2026-03-29',
      });
    });

    it.each([
      ['READING', { startedOn: '2026-01-03', finishedOn: null }],
      ['WANT_TO_READ', { startedOn: null, finishedOn: null }],
    ])(
      'PATCH buku selesai kembali ke %s menyisakan %j',
      async (status, dates) => {
        const id = await createFinishedBook(`Kembali ke ${status}`);

        const res = await updateBook(id, { status }).expect(200);

        expect(res.body).toMatchObject({ status, ...dates });
      },
    );

    it('PATCH satu tanggal tidak mengubah tanggal lainnya, null menghapusnya', async () => {
      const id = await createFinishedBook('Koreksi tanggal');

      const corrected = await updateBook(id, {
        finishedOn: '2026-01-20',
      }).expect(200);
      expect(corrected.body).toMatchObject({
        startedOn: '2026-01-03',
        finishedOn: '2026-01-20',
      });

      const cleared = await updateBook(id, { startedOn: null }).expect(200);
      expect(cleared.body).toMatchObject({
        startedOn: null,
        finishedOn: '2026-01-20',
      });
    });

    it.each([
      [
        { startedOn: '2026-01-03' },
        'Tanggal mulai hanya untuk buku yang sedang atau selesai dibaca',
      ],
      [
        { status: 'READING', finishedOn: '2026-01-17' },
        'Tanggal selesai hanya untuk buku yang selesai dibaca',
      ],
      [
        { status: 'READING', startedOn: '0000-01-01' },
        'Tanggal mulai harus antara 1 Januari 1900 dan hari ini',
      ],
      [
        {
          status: 'COMPLETED',
          startedOn: '2026-01-17',
          finishedOn: '2026-01-03',
        },
        'Tanggal selesai tidak boleh sebelum tanggal mulai',
      ],
      [
        { status: 'COMPLETED', finishedOn: '2026-02-30' },
        'finishedOn must be a valid date in YYYY-MM-DD format',
      ],
      [
        { status: 'READING', startedOn: '2026-01-03T08:00:00.000Z' },
        'startedOn must be a valid date in YYYY-MM-DD format',
      ],
    ])('POST /books %j → 400', async (dates, message) => {
      const res = await createBook({ title: 'Ditolak', ...dates }).expect(400);

      expect(res.body.message).toEqual([message]);
    });

    it('tanggal lusa → 400', async () => {
      const dayAfterTomorrow = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
        .toISOString()
        .slice(0, 10);

      const res = await createBook({
        title: 'Masa depan',
        status: 'COMPLETED',
        finishedOn: dayAfterTomorrow,
      }).expect(400);

      expect(res.body.message).toEqual([
        'Tanggal selesai harus antara 1 Januari 1900 dan hari ini',
      ]);
    });

    it('PATCH yang bertentangan dengan tanggal tersimpan → 400 dan buku tidak berubah', async () => {
      const id = await createFinishedBook('Tidak berubah');
      const before = await readBook(id);

      const res = await updateBook(id, { finishedOn: '2026-01-02' }).expect(
        400,
      );

      expect(res.body.message).toEqual([
        'Tanggal selesai tidak boleh sebelum tanggal mulai',
      ]);
      expect(await readBook(id)).toEqual(before);
    });

    it('PATCH status dan tanggal buku milik user lain → 404', async () => {
      const id = await createFinishedBook('Milik sendiri');

      const res = await api()
        .patch(`${API}/books/${id}`)
        .set('Authorization', bearer(userB))
        .send({ status: 'WANT_TO_READ' })
        .expect(404);

      expect(res.body.message).toBe('Buku tidak ditemukan');
      expect(await readBook(id)).toMatchObject({ finishedOn: '2026-01-17' });
    });
  });

  describe('Buku per tahun selesai', () => {
    let reader: TestUser;

    const get = (path: string) =>
      api().get(`${API}${path}`).set('Authorization', bearer(reader));

    const titlesFor = (query: Record<string, string>) =>
      listTitles(reader, query);

    beforeAll(async () => {
      reader = await registerUser('years');
      const books = [
        {
          title: 'Akhir 2025',
          status: 'COMPLETED',
          finishedOn: '2025-12-31',
        },
        {
          title: 'Akhir 2024',
          status: 'COMPLETED',
          finishedOn: '2024-12-31',
        },
        { title: 'Awal 2025', status: 'COMPLETED', finishedOn: '2025-01-01' },
        { title: 'Tanpa tanggal', status: 'COMPLETED' },
        {
          title: 'Belum selesai',
          status: 'READING',
          startedOn: '2025-06-01',
        },
      ];
      await addBooks(
        reader,
        books.map((book) => ({ author: 'Penulis', ...book })),
      );
    });

    it('sort=finished → terakhir selesai dulu, buku tanpa tanggal selesai paling akhir', async () => {
      expect(await titlesFor({ sort: 'finished' })).toEqual([
        'Akhir 2025',
        'Awal 2025',
        'Akhir 2024',
        'Belum selesai',
        'Tanpa tanggal',
      ]);
    });

    it('finishedYear hanya memuat buku yang selesai dari 1 Januari sampai 31 Desember tahun itu', async () => {
      expect(
        await titlesFor({ finishedYear: '2025', sort: 'finished' }),
      ).toEqual(['Akhir 2025', 'Awal 2025']);
      expect(await titlesFor({ finishedYear: '2023' })).toEqual([]);
    });

    it('finishedYear digabung dengan filter lain dan pagination', async () => {
      const res = await get(
        '/books?finishedYear=2025&search=akhir&limit=1',
      ).expect(200);

      expect(res.body.meta.total).toBe(1);
      expect(res.body.data[0].title).toBe('Akhir 2025');
    });

    it.each(['', '1899', '10000', 'abc'])(
      'finishedYear=%j → 400',
      async (year) => {
        await get(`/books?finishedYear=${year}`).expect(400);
      },
    );

    it('GET /books/stats menghitung buku selesai per tahun, tahun terbaru dulu', async () => {
      const res = await get('/books/stats').expect(200);

      expect(res.body.finishedByYear).toEqual([
        { year: 2025, count: 2 },
        { year: 2024, count: 1 },
      ]);
      expect(res.body.byStatus.COMPLETED).toBe(4);
    });
  });

  describe('Rating, catatan, dan detail buku', () => {
    let reader: TestUser;

    const DETAILS = {
      rating: 5,
      notes: 'Hadiah dari Ikal.\n\n- bab 3 paling lucu',
      publishedYear: 2005,
      pageCount: 529,
      isbn: '9789793062792',
    };
    const NO_DETAILS = {
      rating: null,
      notes: null,
      publishedYear: null,
      pageCount: null,
      isbn: null,
    };

    const createBook = (book: object) =>
      api()
        .post(`${API}/books`)
        .set('Authorization', bearer(reader))
        .send({ author: 'Andrea Hirata', ...book });

    const updateBook = (id: string, changes: object, user = reader) =>
      api()
        .patch(`${API}/books/${id}`)
        .set('Authorization', bearer(user))
        .send(changes);

    const readBook = async (id: string) => {
      const res = await api()
        .get(`${API}/books/${id}`)
        .set('Authorization', bearer(reader))
        .expect(200);
      return res.body;
    };

    const createDetailedBook = async (title: string) => {
      const res = await createBook({ title, ...DETAILS }).expect(201);
      return res.body.id as string;
    };

    beforeAll(async () => {
      reader = await registerUser('details');
    });

    it('POST /books menyimpan semuanya dan mengembalikannya di semua endpoint', async () => {
      const res = await createBook({
        title: 'Laskar Pelangi',
        ...DETAILS,
        isbn: '978-979-3062-79-2',
      }).expect(201);

      expect(res.body).toMatchObject(DETAILS);
      expect(await readBook(res.body.id)).toMatchObject(DETAILS);
      const list = await api()
        .get(`${API}/books?search=laskar`)
        .set('Authorization', bearer(reader))
        .expect(200);
      expect(list.body.data).toMatchObject([DETAILS]);
    });

    it('POST /books tanpa data tambahan → semuanya null', async () => {
      const res = await createBook({ title: 'Tanpa detail' }).expect(201);

      expect(res.body).toMatchObject(NO_DETAILS);
    });

    it('PATCH satu data tidak mengubah yang lain, null mengosongkannya', async () => {
      const id = await createDetailedBook('Koreksi detail');

      const rated = await updateBook(id, { rating: 3 }).expect(200);
      expect(rated.body).toMatchObject({ ...DETAILS, rating: 3 });

      const cleared = await updateBook(id, NO_DETAILS).expect(200);
      expect(cleared.body).toMatchObject(NO_DETAILS);
    });

    it('mengembalikan status tidak menghapus rating dan catatan', async () => {
      const id = await createDetailedBook('Baca ulang');
      await updateBook(id, { status: 'COMPLETED' }).expect(200);

      const res = await updateBook(id, { status: 'WANT_TO_READ' }).expect(200);

      expect(res.body).toMatchObject(DETAILS);
    });

    it.each([
      [{ rating: 6 }, 'rating must not be greater than 5'],
      [{ notes: ' ' }, 'notes should not be empty'],
      [
        { publishedYear: 999 },
        'publishedYear must be a year from 1000 to next year',
      ],
      [{ pageCount: 0 }, 'pageCount must not be less than 1'],
      [
        { isbn: '978-979-3062-79-3' },
        'isbn must be a valid ISBN-10 or ISBN-13',
      ],
    ])('%j → 400 di POST dan PATCH', async (fields, message) => {
      const id = await createDetailedBook('Tidak berubah');

      const created = await createBook({ title: 'Ditolak', ...fields });
      const updated = await updateBook(id, fields);

      expect(created.status).toBe(400);
      expect(created.body.message).toEqual([message]);
      expect(updated.status).toBe(400);
      expect(updated.body.message).toEqual([message]);
      expect(await readBook(id)).toMatchObject(DETAILS);
    });

    it('PATCH rating buku milik user lain → 404', async () => {
      const id = await createDetailedBook('Milik sendiri');

      await updateBook(id, { rating: 1 }, userB).expect(404);

      expect(await readBook(id)).toMatchObject(DETAILS);
    });

    it('sort=rating → tertinggi dulu, nilai yang sama terbaru dulu, buku tanpa rating paling akhir', async () => {
      const user = await registerUser('ratings');
      const ratings = { Lama: 4, Terbaik: 5, Kosong: null, Baru: 4, Buruk: 1 };
      await addBooks(
        user,
        Object.entries(ratings).map(([title, rating]) => ({
          title,
          author: 'Penulis',
          rating,
        })),
      );

      expect(await listTitles(user, { sort: 'rating' })).toEqual([
        'Terbaik',
        'Baru',
        'Lama',
        'Buruk',
        'Kosong',
      ]);
    });
  });

  describe('Ubah dan hapus banyak buku sekaligus', () => {
    const FINISHED = {
      status: 'COMPLETED',
      startedOn: '2026-01-03',
      finishedOn: '2026-01-17',
    };
    let owner: TestUser;
    let categoryId: string;
    let dune: string;
    let cosmos: string;
    let emma: string;

    const bulkUpdate = (user: TestUser, body: object) =>
      api()
        .post(`${API}/books/bulk-update`)
        .set('Authorization', bearer(user))
        .send(body);

    const bulkDelete = (user: TestUser, body: object) =>
      api()
        .post(`${API}/books/bulk-delete`)
        .set('Authorization', bearer(user))
        .send(body);

    const readBook = async (id: string) => {
      const res = await api()
        .get(`${API}/books/${id}`)
        .set('Authorization', bearer(owner))
        .expect(200);
      return res.body;
    };

    const ownTitles = () => listTitles(owner, { sort: 'title' });

    beforeEach(async () => {
      owner = await registerUser('bulk');
      [{ id: categoryId }] = await app.get(CategoriesService).findAll();
      [dune, cosmos, emma] = await addBooks(owner, [
        { title: 'Dune', author: 'Frank Herbert', rating: 5, ...FINISHED },
        { title: 'Cosmos', author: 'Carl Sagan' },
        { title: 'Emma', author: 'Jane Austen', categoryId, ...FINISHED },
      ]);
    });

    it('bulk-update mengubah status dan kategori buku yang dipilih saja', async () => {
      const res = await bulkUpdate(owner, {
        ids: [dune, cosmos],
        status: 'READING',
        categoryId,
      }).expect(200);

      expect(res.body).toEqual({ message: 'Buku berhasil diubah', updated: 2 });
      expect(await readBook(dune)).toMatchObject({
        status: 'READING',
        startedOn: '2026-01-03',
        finishedOn: null,
        rating: 5,
        categoryId,
      });
      expect(await readBook(cosmos)).toMatchObject({
        status: 'READING',
        startedOn: null,
        finishedOn: null,
        categoryId,
      });
      expect(await readBook(emma)).toMatchObject(FINISHED);
    });

    it('bulk-update ke selesai dibaca tidak mengisi tanggal selesai dan tidak menimpa yang sudah ada', async () => {
      await bulkUpdate(owner, {
        ids: [dune, cosmos],
        status: 'COMPLETED',
      }).expect(200);

      expect(await readBook(dune)).toMatchObject(FINISHED);
      expect(await readBook(cosmos)).toMatchObject({
        status: 'COMPLETED',
        startedOn: null,
        finishedOn: null,
      });
    });

    it('bulk-update ke ingin dibaca menghapus kedua tanggal', async () => {
      await bulkUpdate(owner, {
        ids: [dune, emma],
        status: 'WANT_TO_READ',
      }).expect(200);

      const cleared = {
        status: 'WANT_TO_READ',
        startedOn: null,
        finishedOn: null,
      };
      expect(await readBook(dune)).toMatchObject(cleared);
      expect(await readBook(emma)).toMatchObject(cleared);
    });

    it('bulk-update hanya kategori: status dan tanggal tetap, null mengosongkan kategori', async () => {
      await bulkUpdate(owner, {
        ids: [dune, emma],
        categoryId: null,
      }).expect(200);

      expect(await readBook(emma)).toMatchObject({
        ...FINISHED,
        categoryId: null,
        category: null,
      });
    });

    it('bulk-update memperbarui waktu "terakhir diubah", bukan waktu ditambahkan', async () => {
      const before = await readBook(cosmos);

      await bulkUpdate(owner, { ids: [cosmos], status: 'READING' }).expect(200);

      const after = await readBook(cosmos);
      expect(after.createdAt).toBe(before.createdAt);
      expect(Date.parse(after.updatedAt)).toBeGreaterThan(
        Date.parse(before.updatedAt),
      );
    });

    it('bulk-delete menghapus buku yang dipilih saja', async () => {
      const res = await bulkDelete(owner, { ids: [dune, emma] }).expect(200);

      expect(res.body).toEqual({
        message: 'Buku berhasil dihapus',
        deleted: 2,
      });
      expect(await ownTitles()).toEqual(['Cosmos']);
    });

    it('buku milik user lain tidak berubah, tidak terhapus, dan tidak dihitung', async () => {
      const [other] = await addBooks(userB, [
        { title: 'Milik B', author: 'Penulis B' },
      ]);

      const updated = await bulkUpdate(userB, {
        ids: [dune, other],
        status: 'READING',
      }).expect(200);
      const deleted = await bulkDelete(userB, { ids: [dune, other] }).expect(
        200,
      );

      expect(updated.body.updated).toBe(1);
      expect(deleted.body.deleted).toBe(1);
      expect(await readBook(dune)).toMatchObject(FINISHED);
    });

    it('buku yang sudah tidak ada dilewati, dan id yang berulang dihitung sekali', async () => {
      const ids = [dune, dune.toUpperCase(), dune, NIL_UUID];

      const updated = await bulkUpdate(owner, {
        ids,
        status: 'READING',
      }).expect(200);
      const deleted = await bulkDelete(owner, { ids }).expect(200);
      const again = await bulkDelete(owner, { ids }).expect(200);

      expect(updated.body.updated).toBe(1);
      expect(deleted.body.deleted).toBe(1);
      expect(again.body.deleted).toBe(0);
    });

    it('5.000 id diterima dalam satu permintaan', async () => {
      const ids = [
        dune,
        ...Array.from({ length: MAX_BOOK_IDS - 1 }, () => randomUUID()),
      ];

      const updated = await bulkUpdate(owner, {
        ids,
        status: 'READING',
      }).expect(200);
      const deleted = await bulkDelete(owner, { ids }).expect(200);

      expect(updated.body.updated).toBe(1);
      expect(deleted.body.deleted).toBe(1);
      expect(await ownTitles()).toEqual(['Cosmos', 'Emma']);
    });

    it.each<[string, () => object, string]>([
      ['ids tidak ada', () => ({}), 'ids should not be empty'],
      ['ids kosong', () => ({ ids: [] }), 'ids should not be empty'],
      [
        'ids bukan UUID',
        () => ({ ids: [dune, 'bukan-uuid'] }),
        'each value in ids must be a UUID',
      ],
      [
        'field tidak dikenal',
        () => ({ ids: [dune], userId: userB.id }),
        'property userId should not exist',
      ],
    ])(
      '%s → 400 di kedua endpoint, tidak ada buku yang berubah',
      async (_name, body, message) => {
        const updated = await bulkUpdate(owner, {
          status: 'READING',
          ...body(),
        }).expect(400);
        const deleted = await bulkDelete(owner, body()).expect(400);

        expect(updated.body.message).toContain(message);
        expect(deleted.body.message).toContain(message);
        expect(await readBook(dune)).toMatchObject(FINISHED);
      },
    );

    it.each([
      [{}, 'Tidak ada data yang diubah'],
      [{ status: 'READING', categoryId: NIL_UUID }, 'Kategori tidak ditemukan'],
    ])(
      'bulk-update dengan %j → 400 dan tidak ada buku yang berubah',
      async (changes, message) => {
        const res = await bulkUpdate(owner, {
          ids: [dune, cosmos],
          ...changes,
        }).expect(400);

        expect(res.body.message).toBe(message);
        expect(await readBook(dune)).toMatchObject(FINISHED);
      },
    );

    it.each(['bulk-update', 'bulk-delete'])(
      'POST /books/%s tanpa token → 401',
      async (action) => {
        await api()
          .post(`${API}/books/${action}`)
          .send({ ids: [dune] })
          .expect(401);
      },
    );
  });

  describe('Ekspor dan impor CSV', () => {
    let owner: TestUser;

    const csvOf = (...lines: string[]) => lines.join('\r\n');

    const exportCsv = (user: TestUser) =>
      api()
        .get(`${API}/books/export`)
        .set('Authorization', bearer(user))
        .responseType('blob')
        .expect(200);

    const exportedText = async (user: TestUser) =>
      ((await exportCsv(user)).body as Buffer).toString('utf8');

    const importCsv = (user: TestUser, csv: string) =>
      api()
        .post(`${API}/books/import`)
        .set('Authorization', bearer(user))
        .send({ csv });

    const bookCount = async (user: TestUser) => {
      const res = await api()
        .get(`${API}/books`)
        .query({ limit: '1' })
        .set('Authorization', bearer(user))
        .expect(200);
      return res.body.meta.total as number;
    };

    beforeAll(async () => {
      owner = await registerUser('csv');
      const books = [
        {
          title: 'Cosmos',
          author: 'Carl Sagan',
          status: 'READING',
          startedOn: '2026-02-10',
          rating: 4,
          notes: '- bab 1\n- bab 2',
          publishedYear: 1980,
          pageCount: 365,
          isbn: '0394502949',
          categoryId: scienceCategoryId,
        },
        { title: '=1+1', author: 'Penulis, Anonim' },
      ];
      for (const book of books) {
        await api()
          .post(`${API}/books`)
          .set('Authorization', bearer(owner))
          .send(book)
          .expect(201);
      }
    });

    it('GET /books/export → CSV milik sendiri, paling lama dulu, dengan BOM dan label Indonesia', async () => {
      const res = await exportCsv(owner);
      const lines = (res.body as Buffer).toString('utf8').split('\r\n');

      expect(res.headers['content-type']).toBe('text/csv; charset=utf-8');
      expect(res.headers['content-disposition']).toBe(
        'attachment; filename="koleksi-buku.csv"',
      );
      expect(lines[0]).toBe(
        '\uFEFFJudul,Penulis,Status,Kategori,Tanggal mulai,Tanggal selesai,Rating,Tahun terbit,Jumlah halaman,ISBN,Catatan,Ditambahkan,Terakhir diubah',
      );
      expect(lines[1]).toMatch(
        /^Cosmos,Carl Sagan,Sedang dibaca,Science,2026-02-10,,4,1980,365,039450294-9,"'- bab 1\n- bab 2",2/,
      );
      expect(lines[2]).toMatch(
        /^'=1\+1,"Penulis, Anonim",Ingin dibaca,,,,,,,,,2/,
      );
      expect(lines.slice(3)).toEqual(['']);
    });

    it('GET /books/export tidak memuat buku akun lain', async () => {
      const stranger = await registerUser('csv-stranger');

      expect((await exportedText(stranger)).split('\r\n')).toEqual([
        '\uFEFFJudul,Penulis,Status,Kategori,Tanggal mulai,Tanggal selesai,Rating,Tahun terbit,Jumlah halaman,ISBN,Catatan,Ditambahkan,Terakhir diubah',
        '',
      ]);
    });

    it('POST /books/import → menambah buku baru, melewati yang sudah ada dan yang berulang', async () => {
      const res = await importCsv(
        owner,
        csvOf(
          'Judul;Penulis;Status;Kategori;Tanggal mulai;Tanggal selesai',
          'cosmos;CARL SAGAN;;;;',
          'Dune;Frank Herbert;Selesai dibaca;science;03/01/2026;17/01/2026',
          'DUNE;frank herbert;;;;',
        ),
      ).expect(200);

      expect(res.body).toEqual({
        message: 'Impor selesai',
        imported: 1,
        skipped: 2,
      });
      const dune = await api()
        .get(`${API}/books`)
        .query({ search: 'dune' })
        .set('Authorization', bearer(owner))
        .expect(200);
      expect(dune.body.data).toMatchObject([
        {
          title: 'Dune',
          author: 'Frank Herbert',
          status: 'COMPLETED',
          startedOn: '2026-01-03',
          finishedOn: '2026-01-17',
          category: { name: 'Science' },
        },
      ]);
    });

    it('mengimpor ulang file ekspor sendiri tidak menggandakan koleksi', async () => {
      const res = await importCsv(owner, await exportedText(owner)).expect(200);

      expect(res.body).toEqual({
        message: 'Impor selesai',
        imported: 0,
        skipped: 3,
      });
    });

    it('file ekspor bisa diimpor ke akun lain apa adanya, termasuk judul berawalan "=", tanggal baca, detail buku, dan urutan barisnya', async () => {
      const copy = await registerUser('csv-copy');

      const res = await importCsv(copy, await exportedText(owner)).expect(200);

      expect(res.body.imported).toBe(3);
      const list = await api()
        .get(`${API}/books`)
        .set('Authorization', bearer(copy))
        .expect(200);
      expect(list.body.data).toMatchObject([
        {
          title: 'Dune',
          status: 'COMPLETED',
          startedOn: '2026-01-03',
          finishedOn: '2026-01-17',
        },
        {
          title: '=1+1',
          status: 'WANT_TO_READ',
          startedOn: null,
          finishedOn: null,
        },
        {
          title: 'Cosmos',
          status: 'READING',
          startedOn: '2026-02-10',
          finishedOn: null,
          rating: 4,
          notes: '- bab 1\n- bab 2',
          publishedYear: 1980,
          pageCount: 365,
          isbn: '0394502949',
        },
      ]);
    });

    it('baris yang tidak valid → 400 dengan nomor baris, dan tidak ada buku yang disimpan', async () => {
      const before = await bookCount(owner);

      const res = await importCsv(
        owner,
        csvOf(
          'Judul,Penulis,Kategori',
          'Buku Baru,Penulis Baru,',
          ',Tanpa Judul,Novel',
        ),
      ).expect(400);

      expect(res.body.message).toEqual([
        'Baris 3: Judul wajib diisi',
        'Baris 3: Kategori "Novel" tidak dikenal (pilih Education, Fiction, History, Other, Science, atau Technology)',
      ]);
      expect(await bookCount(owner)).toBe(before);
    });

    it('500 buku dengan judul dan penulis panjang diterima (body di atas 100 KB)', async () => {
      const user = await registerUser('csv-large');
      const rows = Array.from(
        { length: 500 },
        (_, index) => `${'J'.repeat(190)} ${index},${'P'.repeat(140)}`,
      );

      const res = await importCsv(user, csvOf('Judul,Penulis', ...rows)).expect(
        200,
      );

      expect(res.body.imported).toBe(500);
      expect(await bookCount(user)).toBe(500);
    });

    it('body di atas 2 MB tetap ditolak → 413', () =>
      importCsv(owner, 'x'.repeat(2 * 1024 * 1024)).expect(413));

    it('body tanpa csv → 400', () =>
      api()
        .post(`${API}/books/import`)
        .set('Authorization', bearer(owner))
        .send({})
        .expect(400));

    it('GET /books/export tanpa token → 401', () =>
      api().get(`${API}/books/export`).expect(401));

    it('POST /books/import tanpa token → 401', () =>
      api()
        .post(`${API}/books/import`)
        .send({ csv: 'Judul,Penulis' })
        .expect(401));
  });

  describe('Token milik user yang sudah dihapus → 401 di semua endpoint (issue #15)', () => {
    type Method = 'GET' | 'POST' | 'PATCH' | 'DELETE';
    let deleted: TestUser;

    beforeAll(async () => {
      deleted = await registerUser('deleted');
      await prisma.user.delete({ where: { id: deleted.id } });
    });

    const call = (method: Method, url: string) => {
      switch (method) {
        case 'GET':
          return api().get(url);
        case 'POST':
          return api().post(url).send({ title: 'Buku', author: 'A' });
        case 'PATCH':
          return api().patch(url).send({ title: 'Buku' });
        case 'DELETE':
          return api().delete(url);
      }
    };

    const cases: [Method, string][] = [
      ['GET', '/auth/me'],
      ['PATCH', '/auth/me'],
      ['POST', '/auth/change-password'],
      ['POST', '/auth/delete-account'],
      ['GET', '/categories'],
      ['GET', '/books'],
      ['GET', '/books/stats'],
      ['GET', '/books/export'],
      ['GET', `/books/${NIL_UUID}`],
      ['POST', '/books'],
      ['POST', '/books/import'],
      ['POST', '/books/bulk-update'],
      ['POST', '/books/bulk-delete'],
      ['PATCH', `/books/${NIL_UUID}`],
      ['DELETE', `/books/${NIL_UUID}`],
    ];

    it.each(cases)('%s %s → 401', async (method, path) => {
      await call(method, `${API}${path}`)
        .set('Authorization', bearer(deleted))
        .expect(401);
    });
  });

  describe('Skenario tambahan (issue #23)', () => {
    it('token kedaluwarsa (tanda tangan valid) → 401', async () => {
      const expired = await app
        .get(JwtService)
        .signAsync({ sub: userA.id, email: userA.email }, { expiresIn: -60 });

      for (const path of ['/auth/me', '/books']) {
        await api()
          .get(`${API}${path}`)
          .set('Authorization', `Bearer ${expired}`)
          .expect(401);
      }
    });

    it('token dengan algoritma selain HS256 → 401 walau secret-nya sama', async () => {
      const token = await app
        .get(JwtService)
        .signAsync(
          { sub: userA.id, email: userA.email },
          { algorithm: 'HS512' },
        );

      await api()
        .get(`${API}/auth/me`)
        .set('Authorization', `Bearer ${token}`)
        .expect(401);
    });

    it('register paralel dengan email yang sama → tepat satu 201, sisanya 409, tanpa 500', async () => {
      const email = uniqueEmail('parallel');
      const responses = await Promise.all(
        Array.from({ length: 5 }, () =>
          api()
            .post(`${API}/auth/register`)
            .send({ name: 'Paralel', email, password: PASSWORD }),
        ),
      );

      for (const res of responses) {
        if (res.status === 201) createdUserIds.push(res.body.user.id);
      }
      const statuses = responses.map((res) => res.status).sort((a, b) => a - b);
      expect(statuses).toEqual([201, 409, 409, 409, 409]);
      for (const res of responses.filter((res) => res.status === 409)) {
        expect(res.body.message).toBe('Email sudah terdaftar');
      }
      expect(await prisma.user.count({ where: { email } })).toBe(1);
    });
  });

  describe('Rate limiting endpoint yang menerima password (issue #14)', () => {
    let limitedApp: NestExpressApplication;
    let limit: number;
    const limitedApi = () => request(limitedApp.getHttpServer());

    beforeAll(async () => {
      limit = getAuthRateLimitPerMinute();
      const moduleRef = await Test.createTestingModule({
        imports: [AppModule],
      }).compile();

      limitedApp = moduleRef.createNestApplication<NestExpressApplication>();
      configureApp(limitedApp);
      await limitedApp.init();
    });

    afterAll(async () => {
      await limitedApp?.close();
    });

    it('POST /auth/login: percobaan melebihi batas per menit → 429 dengan Retry-After yang terbaca browser', async () => {
      const frontendOrigin = (
        process.env.CORS_ORIGIN ?? 'http://localhost:3000'
      )
        .split(',')[0]
        .trim();
      const body = {
        email: uniqueEmail('throttle'),
        password: 'password-salah',
      };
      for (let attempt = 0; attempt < limit; attempt++) {
        await limitedApi().post(`${API}/auth/login`).send(body).expect(401);
      }

      const res = await limitedApi()
        .post(`${API}/auth/login`)
        .set('Origin', frontendOrigin)
        .send(body)
        .expect(429);

      expect(res.body.message).toBe(
        'Terlalu banyak percobaan. Coba lagi nanti.',
      );
      expect(Number(res.headers['retry-after'])).toBeGreaterThan(0);
      expect(res.headers['access-control-allow-origin']).toBe(frontendOrigin);
      expect(res.headers['access-control-expose-headers']).toContain(
        'Retry-After',
      );
    });

    it('POST /auth/register dihitung terpisah dari login; melebihi batas → 429', async () => {
      const body = { name: 'X', email: 'bukan-email', password: '123' };
      for (let attempt = 0; attempt < limit; attempt++) {
        await limitedApi().post(`${API}/auth/register`).send(body).expect(400);
      }

      await limitedApi().post(`${API}/auth/register`).send(body).expect(429);
    });

    it.each(['/auth/change-password', '/auth/delete-account'])(
      'POST %s dihitung terpisah dan hanya untuk yang sudah login; melebihi batas → 429',
      async (path) => {
        const attempt = (authorization?: string) => {
          const call = limitedApi().post(`${API}${path}`).send({});
          return authorization
            ? call.set('Authorization', authorization)
            : call;
        };
        await attempt().expect(401);

        for (let count = 0; count < limit; count++) {
          await attempt(bearer(userA)).expect(400);
        }

        await attempt(bearer(userA)).expect(429);
        await attempt().expect(401);
      },
    );

    it('GET /auth/me tidak dibatasi', async () => {
      for (let attempt = 0; attempt < limit + 2; attempt++) {
        await limitedApi().get(`${API}/auth/me`).expect(401);
      }
    });
  });
});
