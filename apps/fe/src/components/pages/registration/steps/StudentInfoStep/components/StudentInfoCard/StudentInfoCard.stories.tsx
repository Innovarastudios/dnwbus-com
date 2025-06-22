import type { Meta, StoryObj } from '@storybook/react';
import { StudentGrade } from '@/lib/registration/interfaces';
import { StudentInfoCard } from './StudentInfoCard';

const meta = {
  component: StudentInfoCard,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof StudentInfoCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    name: 'Sarah Cohen',
    age: 10,
    grade: StudentGrade.Grade5,
    schoolName: 'Bais Yaakov Elementary',
  },
};

export const KindergartenStudent: Story = {
  args: {
    name: 'David Goldberg',
    age: 5,
    grade: StudentGrade.Kindergarten,
    schoolName: 'Cheder Chabad',
  },
};

export const HighSchoolStudent: Story = {
  args: {
    name: 'Rachel Stern',
    age: 16,
    grade: StudentGrade.Grade10,
    schoolName: 'Beis Rivkah High School',
  },
};

export const YeshivaStudent: Story = {
  args: {
    name: 'Moshe Rosen',
    age: 18,
    grade: StudentGrade.Yeshiva,
    schoolName: 'Yeshiva Gedolah',
  },
};

export const Grade12Student: Story = {
  args: {
    name: 'Esther Levy',
    age: 17,
    grade: StudentGrade.Grade12,
    schoolName: 'Torah Academy',
  },
};

export const YoungElementaryStudent: Story = {
  args: {
    name: 'Yosef Klein',
    age: 6,
    grade: StudentGrade.Grade1,
    schoolName: 'Talmud Torah',
  },
};

export const MiddleSchoolStudent: Story = {
  args: {
    name: 'Miriam Friedman',
    age: 13,
    grade: StudentGrade.Grade8,
    schoolName: 'Bais Yaakov Middle School',
  },
};

export const LongNames: Story = {
  args: {
    name: 'Alexander Benjamin Rosenberg-Goldstein',
    age: 12,
    grade: StudentGrade.Grade7,
    schoolName: 'Torah Institute of Greater Metropolitan Area',
  },
};

export const ShortNames: Story = {
  args: {
    name: 'Avi',
    age: 9,
    grade: StudentGrade.Grade4,
    schoolName: 'Yeshiva',
  },
};
