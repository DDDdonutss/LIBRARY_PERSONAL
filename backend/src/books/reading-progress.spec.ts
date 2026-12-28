import {
  changeProgress,
  datesClearedBy,
  findProgressProblems,
  NOT_STARTED,
  type ReadingProgress,
} from './reading-progress.js';

const READING: ReadingProgress = {
  status: 'READING',
  startedOn: '2026-01-03',
  finishedOn: null,
};
const COMPLETED: ReadingProgress = {
  status: 'COMPLETED',
  startedOn: '2026-01-03',
  finishedOn: '2026-01-17',
};

describe('changeProgress', () => {
  it('perubahan yang tidak menyebut status dan tanggal tidak mengubah apa pun', () => {
    expect(changeProgress(COMPLETED, {})).toEqual(COMPLETED);
  });

  it('selesai dibaca mempertahankan tanggal mulai', () => {
    expect(
      changeProgress(READING, {
        status: 'COMPLETED',
        finishedOn: '2026-01-17',
      }),
    ).toEqual(COMPLETED);
  });

  it('kembali ke sedang dibaca menghapus tanggal selesai, bukan tanggal mulai', () => {
    expect(changeProgress(COMPLETED, { status: 'READING' })).toEqual(READING);
  });

  it('kembali ke ingin dibaca menghapus kedua tanggal', () => {
    expect(changeProgress(COMPLETED, { status: 'WANT_TO_READ' })).toEqual(
      NOT_STARTED,
    );
  });

  it.each(['startedOn', 'finishedOn'] as const)(
    '%s null menghapus tanggal itu saja',
    (field) => {
      expect(changeProgress(COMPLETED, { [field]: null })).toEqual({
        ...COMPLETED,
        [field]: null,
      });
    },
  );
});

describe('datesClearedBy', () => {
  it.each([
    ['WANT_TO_READ', { startedOn: null, finishedOn: null }],
    ['READING', { finishedOn: null }],
    ['COMPLETED', {}],
  ] as const)('%s → %j', (status, dates) => {
    expect(datesClearedBy(status)).toEqual(dates);
  });
});

describe('findProgressProblems', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: new Date('2026-12-23T09:00:00.000Z') });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each<[string, ReadingProgress]>([
    ['buku yang belum dibaca', NOT_STARTED],
    ['buku yang sedang dibaca', READING],
    ['buku yang selesai dibaca', COMPLETED],
    [
      'buku selesai tanpa tanggal',
      { status: 'COMPLETED', startedOn: null, finishedOn: null },
    ],
    ['buku selesai tanpa tanggal mulai', { ...COMPLETED, startedOn: null }],
    [
      'buku yang selesai di hari yang sama',
      { ...COMPLETED, finishedOn: '2026-01-03' },
    ],
    ['buku yang selesai hari ini', { ...COMPLETED, finishedOn: '2026-12-23' }],
    ['tanggal paling awal', { ...COMPLETED, startedOn: '1900-01-01' }],
  ])('menerima %s', (_name, progress) => {
    expect(findProgressProblems(progress)).toEqual([]);
  });

  it.each<[Partial<ReadingProgress>, string]>([
    [
      { status: 'WANT_TO_READ', finishedOn: null },
      'Tanggal mulai hanya untuk buku yang sedang atau selesai dibaca',
    ],
    [
      { status: 'READING' },
      'Tanggal selesai hanya untuk buku yang selesai dibaca',
    ],
    [
      { startedOn: '1899-12-31' },
      'Tanggal mulai harus antara 1 Januari 1900 dan hari ini',
    ],
    [
      { finishedOn: '2026-12-24' },
      'Tanggal selesai harus antara 1 Januari 1900 dan hari ini',
    ],
    [
      { finishedOn: '2026-01-02' },
      'Tanggal selesai tidak boleh sebelum tanggal mulai',
    ],
  ])('menolak %j', (change, problem) => {
    expect(findProgressProblems({ ...COMPLETED, ...change })).toEqual([
      problem,
    ]);
  });

  it('menyebut semua masalah sekaligus', () => {
    expect(
      findProgressProblems({ ...COMPLETED, status: 'WANT_TO_READ' }),
    ).toEqual([
      'Tanggal mulai hanya untuk buku yang sedang atau selesai dibaca',
      'Tanggal selesai hanya untuk buku yang selesai dibaca',
    ]);
  });
});
