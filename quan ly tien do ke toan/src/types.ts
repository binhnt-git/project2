/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  email: string;
  name: string;
  role: 'LEADER' | 'ACCOUNTANT';
  password?: string; // Stored in state/localStorage for this simple app
  createdAt?: string;
}

export type TaskType = 'THUONG_XUYEN' | 'DOT_XUAT';

export interface Task {
  id: string; // unique ID
  seq: number; // số thứ tự công việc
  description: string; // nội dung công việc
  type: TaskType;
  assignedDate: string; // thời gian giao việc (YYYY-MM-DD)
  completedDate: string; // thời gian hoàn thành (YYYY-MM-DD or empty if not done)
  volume: number; // 0 - 100
  completion: number; // 0 - 100
  accountantEmail: string; // Owner of the task
}

export interface MonthReport {
  month: string; // YYYY-MM
  totalTasks: number;
  completedTasks: number;
  failedTasks: number; // completion 0-70
  passedTasks: number; // completion 71-90
  excellentTasks: number; // completion 91-100
  regularTasksCount: number;
  adHocTasksCount: number;
}
