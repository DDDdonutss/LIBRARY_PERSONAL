import { useEffect, useState } from 'react';
import { getStats } from './api';
import { finishedYearOptions } from './bookListQuery';
import { localToday } from './date';

export function useFinishedYears(selectedYear: string, reloadCount: number): string[] {
  const [today] = useState(localToday);
  const [recordedYears, setRecordedYears] = useState<number[]>([]);

  useEffect(() => {
    let active = true;
    getStats()
      .then(({ finishedByYear }) => {
        if (active) setRecordedYears(finishedByYear.map(({ year }) => year));
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [reloadCount]);

  return finishedYearOptions(recordedYears, selectedYear, today);
}
