import { StudentGrade } from './interfaces';

export const formatGrade = (grade: StudentGrade): string => {
  if (grade === StudentGrade.Kindergarten) {
    return 'Kindergarten';
  }
  if (grade === StudentGrade.Yeshiva) {
    return 'Yeshiva';
  }
  return `Grade ${grade}`;
};
