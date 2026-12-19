import type { ChartData } from 'chart.js';

export const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];

export const revenue: ChartData = {
  labels: months,
  datasets: [
    { label: '2025', data: [12, 19, 14, 17, 22, 25] },
    { label: '2026', data: [15, 22, 18, 24, 27, 31] },
  ],
};

export const traffic: ChartData = {
  labels: ['Search', 'Direct', 'Social', 'Email'],
  datasets: [{ label: 'Visitors', data: [4200, 2800, 1900, 1100] }],
};

export const skills: ChartData = {
  labels: ['Speed', 'Reliability', 'Comfort', 'Safety', 'Cost', 'Range'],
  datasets: [
    { label: 'Model A', data: [8, 6, 7, 9, 5, 7] },
    { label: 'Model B', data: [6, 9, 8, 7, 8, 5] },
  ],
};

export const scatter: ChartData = {
  datasets: [
    {
      label: 'Samples',
      data: [
        { x: 1, y: 2 },
        { x: 2, y: 3.5 },
        { x: 3, y: 2.8 },
        { x: 4, y: 5 },
        { x: 5, y: 4.4 },
        { x: 6, y: 6.1 },
        { x: 7, y: 5.6 },
      ],
    },
  ],
};
